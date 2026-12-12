// Reproduce geometric contacts from retained NASA/JPL observer tables without
// calling Moon Twin's ephemeris or network services.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

const manifestURL=new URL('../data/validation/horizons-eclipse.json',import.meta.url);
const radians=Math.PI/180;
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function parseTable(raw) {
  const result=JSON.parse(raw).result;
  if(!result?.includes('$$SOE') || !result.includes('$$EOE')) throw new Error('Missing Horizons table delimiters');
  const lines=result.split('$$SOE')[1].split('$$EOE')[0].trim().split('\n');
  return lines.map(line=>{
    const row=line.split(',').map(value=>value.trim());
    const date=/^(\d{4})-([A-Z][a-z]{2})-(\d{2}) (\d{2}):(\d{2})$/.exec(row[0]);
    if(!date || !months.includes(date[2])) throw new Error('Unexpected Horizons UTC row');
    const time=Date.UTC(+date[1],months.indexOf(date[2]),+date[3],+date[4],+date[5]);
    const azimuth=Number(row[3])*radians, elevation=Number(row[4])*radians, radius=Number(row[5])*radians/7200;
    if(![azimuth,elevation,radius].every(Number.isFinite) || radius<=0) throw new Error('Invalid observer angles');
    return {time,radius,direction:[Math.cos(elevation)*Math.sin(azimuth),Math.sin(elevation),-Math.cos(elevation)*Math.cos(azimuth)]};
  });
}

function crossings(rows,key) {
  const times=[];
  for(let i=1;i<rows.length;i++) {
    const a=rows[i-1], b=rows[i];
    if(a[key]*b[key]<0) times.push(Math.round(a.time-a[key]*(b.time-a.time)/(b[key]-a[key])));
  }
  if(times.length!==2) throw new Error('Expected two '+key+' crossings');
  return times;
}

export function readEclipseReference() {
  const manifest=JSON.parse(readFileSync(manifestURL));
  const tables=manifest.sources.map(source=>{
    const raw=readFileSync(new URL('../data/validation/'+source.file,import.meta.url));
    if(createHash('sha256').update(raw).digest('hex')!==source.sha256) throw new Error('Horizons fixture hash mismatch: '+source.file);
    return parseTable(raw);
  });
  const sun=tables[manifest.sources.findIndex(s=>s.id==='horizons-eclipse-sun')];
  const earth=tables[manifest.sources.findIndex(s=>s.id==='horizons-eclipse-earth')];
  if(sun.length!==361 || earth.length!==sun.length) throw new Error('Incomplete one-minute reference coverage');
  const rows=sun.map((s,i)=>{
    const e=earth[i];
    if(s.time!==e.time || (i && s.time-sun[i-1].time!==60000)) throw new Error('Nonmatching or nonuniform reference epochs');
    const a=s.direction,b=e.direction;
    const cross=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    const separation=Math.atan2(Math.hypot(...cross),a.reduce((total,x,j)=>total+x*b[j],0));
    return {time:s.time,separation,external:separation-s.radius-e.radius,internal:separation-e.radius+s.radius};
  });
  const [start,end]=crossings(rows,'external'), [totalStart,totalEnd]=crossings(rows,'internal');
  const peak=rows.reduce((a,b)=>a.separation<b.separation?a:b).time;
  return {manifest,contacts:{start,totalStart,peak,totalEnd,end}};
}

if(process.argv[1]===fileURLToPath(import.meta.url)) {
  const {manifest,contacts}=readEclipseReference();
  const derived=Object.fromEntries(Object.entries(contacts).map(([key,time])=>[key,new Date(time).toISOString()]));
  if(process.argv.includes('--write')) {
    manifest.derived_contacts_utc=derived;
    writeFileSync(manifestURL,JSON.stringify(manifest,null,2)+'\n');
  } else if(process.argv.includes('--check')) {
    if(JSON.stringify(manifest.derived_contacts_utc)!==JSON.stringify(derived)) throw new Error('Stale derived Horizons contacts');
    console.log('Verified retained Horizons tables, hashes and derived contacts.');
  } else console.log(JSON.stringify(derived,null,2));
}
