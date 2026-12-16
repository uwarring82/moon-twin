import {createReadStream} from 'node:fs';
import {createInterface} from 'node:readline';
import {pathToFileURL} from 'node:url';
import {createForcing} from './forcing.mjs';
const DEG=180/Math.PI,wrap=x=>((x+180)%360+360)%360-180;
const fields='product jdate utc channel det clat clon cemis csunzen csunazi cloctime tb qca qge qmi'.split(' ');
function csv(line){
  const out=[];let value='',quoted=false;
  for(let i=0;i<line.length;i++){
    const c=line[i];
    if(c==='"'){if(quoted&&line[i+1]==='"'){value+='"';i++;}else quoted=!quoted;}
    else if(c===','&&!quoted){out.push(value);value='';}else value+=c;
  }
  if(quoted)throw new Error('Unclosed CSV quote');
  return [...out,value];
}
function stats(values,circular=false){
  if(!values.length)return {count:0,mean_deg:null,rms_deg:null,maxAbsolute_deg:null,constant:null};
  // Unwrap about the first value for circular distributions; retain signed mean.
  const v=circular?values.map(x=>values[0]+wrap(x-values[0])):values;
  const mean=v.reduce((s,x)=>s+x,0)/v.length,min=v.reduce((a,b)=>Math.min(a,b),Infinity),max=v.reduce((a,b)=>Math.max(a,b),-Infinity);
  const bins={};for(const x of values){const key=10*Math.floor(x/10);bins[key]=(bins[key]??0)+1;}
  return {count:v.length,mean_deg:circular?wrap(mean):mean,rms_deg:Math.sqrt(values.reduce((s,x)=>s+x*x,0)/v.length),
    maxAbsolute_deg:values.reduce((a,b)=>Math.max(a,Math.abs(b)),0),min_deg:min,max_deg:max,span_deg:max-min,
    bins10deg:bins,constant:v.length<2?null:max-min<=0.01};
}
export function compareFootprints(rows){
  const products={};
  for(const row of rows){
    const p=products[row.product]??={zenith:[],minus:[],plus:[]};
    const valid=x=>x!==''&&x!=null&&Number.isFinite(Number(x))&&![-9999,-9998].includes(Number(x));
    if(!valid(row.clat)||!valid(row.clon))continue;
    const f=createForcing({mode:'dated',latitude:Number(row.clat),longitude:Number(row.clon),slope:0})(new Date(row.utc));
    if(valid(row.csunzen))p.zenith.push(90-f.sunAltitude*DEG-Number(row.csunzen));
    if(valid(row.csunazi)){p.minus.push(wrap(f.sunAzimuth*DEG-Number(row.csunazi)));p.plus.push(wrap(f.sunAzimuth*DEG+Number(row.csunazi)));}
  }
  return {azimuth:'not comparable',azimuthDefinition:'The .fmt says zero when aligned with the solar vector, counter-clockwise looking down; it does not establish a north reference.',
    distributionConvention:'azimuth sums and differences wrapped to [-180,180); circular spans unwrapped about first sample; constant means span <= 0.01 deg with at least two samples, null means insufficient data',
    products:Object.fromEntries(Object.entries(products).map(([name,p])=>[name,{zenith:stats(p.zenith),
      compassMinusCsunazi:stats(p.minus,true),compassPlusCsunazi:stats(p.plus,true)}]))};
}
export async function readFootprints(path){
  const lines=createInterface({input:createReadStream(path),crlfDelay:Infinity}),rows=[];let header=true;
  for await(const line of lines){
    const values=csv(line);
    if(header){if(values.join(',')!==fields.join(','))throw new Error('Unexpected footprints header');header=false;continue;}
    if(values.length!==fields.length)throw new Error('Unexpected footprint field count');
    rows.push(Object.fromEntries(fields.map((f,i)=>[f,values[i]])));
  }
  if(header)throw new Error('Missing footprints header');
  return rows;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(process.argv.length!==3)throw new Error('Usage: node compare-footprint-sun.mjs footprints.csv');
  console.log(JSON.stringify(compareFootprints(await readFootprints(process.argv[2])),null,2));
}
