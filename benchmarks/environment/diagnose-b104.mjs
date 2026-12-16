import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {RegolithColumn,CONSTANTS as C,albedo} from './regolith-column.mjs';
const DEG=180/Math.PI;
export const wrap=x=>((x+180)%360+360)%360-180;
export async function compareHorizons(sites){
  const {createForcing}=await import('./forcing.mjs');
  return Object.fromEntries(Object.entries(sites).map(([name,site])=>{
    const forcing=createForcing({mode:'dated',...site});
    const errors=site.rows.map(([utc,az,el,r])=>{
      const f=forcing(new Date(utc));
      return [Math.abs(f.sunAltitude*DEG-el),Math.abs(wrap(f.sunAzimuth*DEG-az)*Math.cos(el/DEG)),Math.abs(f.distanceAu-r)];
    });
    return [name,{count:errors.length,maxElevation_deg:Math.max(...errors.map(e=>e[0])),
      maxCrossAzimuth_deg:Math.max(...errors.map(e=>e[1])),maxDistance_AU:Math.max(...errors.map(e=>e[2]))}];
  }));
}
export function balance(){
  return {label:'arithmetic, not a model',rows:[398,475,591,657].flatMap(flux=>[0.88,0.95].map(emissivity=>({
    flux_W_m2:flux,emissivity,space_K:(flux/(emissivity*C.sigma))**0.25,
    surrounding250_K:(flux/(emissivity*C.sigma)+250**4)**0.25}))) };
}
export async function columnSensitivity(){
  const {createForcing}=await import('./forcing.mjs');
  const start=Date.parse('2023-08-24T00:00:00Z')/1000,end=Date.parse('2023-09-02T23:59:59Z')/1000;
  const instant=Date.parse('2023-08-28T12:30:00Z')/1000,spinStart=start-12*C.P;
  return [[0,0],[6,0],[10,350]].map(([slope,slopeAzimuth])=>{
    const options={latitude:-69.373,longitude:32.319,slope,slopeAzimuth};
    const forcing=createForcing({mode:'dated',...options}),c=new RegolithColumn();
    const declination=forcing(spinStart).subsolarLatitude*DEG;
    const eq=c.equilibrate(createForcing({...options,declination}));
    if(!eq.converged)throw new Error('Periodic equilibration did not converge');
    let t=spinStart;
    function advance(target,visit=()=>{}){
      while(t<target){const dt=Math.min(c.dt,target-t);t+=dt;c.step(forcing(t),dt);visit();}
    }
    function sample(){const f=forcing(t),a=albedo(f.incidence);return {
      utc:new Date(t*1000).toISOString(),incidentFlux_W_m2:f.incidentOnSurface,incidence_deg:f.incidence*DEG,
      albedo:a,absorbedFlux_W_m2:(1-a)*f.incidentOnSurface,surfaceTemperature_K:c.T[0]};}
    advance(start);
    let maximum=sample();
    const visit=()=>{if(c.T[0]>maximum.surfaceTemperature_K)maximum=sample();};
    advance(instant,visit);const atInstant=sample();advance(end,visit);
    return {slope,slopeAzimuth,spinStart:new Date(spinStart*1000).toISOString(),declination_deg:declination,
      equilibriumPeriods:eq.history.length,maximumSampling:'1800 s endpoints, also window start, exact target instant and window end',atInstant,maximum};
  });
}
export async function diagnose(){return {forcing:await compareHorizons(JSON.parse(readFileSync(new URL('./horizons-sun.json',import.meta.url)))),
  balance:balance(),column:await columnSensitivity()};}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(await diagnose(),null,2));
