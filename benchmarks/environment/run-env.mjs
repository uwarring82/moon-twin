import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {RegolithColumn,CONSTANTS as C,range} from './regolith-column.mjs';
import {createForcing} from './forcing.mjs';

// Exact slab constants from explorer/soil.mjs, separate from column physics.
export const SLAB=Object.freeze({C:6500,G:0.045,reservoir:240,emissivity:0.95,albedo:0.11,sigma:5.670374419e-8});
export function slabStep(previous,incident,dt){
  range(previous,1,1000);range(incident,0,1e6);range(dt,1e-6,86400);
  let t=previous;const e=SLAB.emissivity*SLAB.sigma;
  for(let i=0;i<20;i++){
    const delta=(SLAB.C*(t-previous)/dt+e*t**4+SLAB.G*(t-SLAB.reservoir)-(1-SLAB.albedo)*incident)/(SLAB.C/dt+4*e*t**3+SLAB.G);
    t-=delta;if(Math.abs(delta)<1e-10)return t;
  }
  throw new RangeError('Slab Newton iteration failed');
}
function gradient(rows,key){
  if(rows.length<2)return null;const x=rows.reduce((s,r)=>s+r.depth_m,0)/rows.length,y=rows.reduce((s,r)=>s+r[key],0)/rows.length;
  const denominator=rows.reduce((s,r)=>s+(r.depth_m-x)**2,0);
  return denominator?rows.reduce((s,r)=>s+(r.depth_m-x)*(r[key]-y),0)/denominator:null;
}
export async function runCase({caseId,H=C.H,obs,commit=null,from,to,slope,slopeAzimuth}={}){
  if(!['B102','B103','B104','B107'].includes(caseId))throw new RangeError('--case must be B102, B103, B104 or B107');
  if(H!==0.06&&H!==0.07)throw new RangeError('--h must be 0.06 or 0.07');
  const holdout=caseId==='B107';
  if(!holdout&&[from,to,slope,slopeAzimuth].some(v=>v!==undefined))throw new RangeError('--from, --to, --slope and --slope-azimuth are B107 only');
  if(holdout&&obs!==undefined)throw new RangeError('B107 predictions do not accept observations');
  const caseBytes=await readFile(new URL(`../cases/${caseId}.json`,import.meta.url)),spec=JSON.parse(caseBytes);
  const sha=b=>createHash('sha256').update(b).digest('hex');
  const names=['regolith-column.mjs','forcing.mjs','run-env.mjs','../../explorer/soil.mjs','../../explorer/ephemeris.mjs','../../explorer/vendor/astronomy-2.1.19.mjs','../../explorer/vision.mjs','../../explorer/history.mjs'];
  const hashes=Object.fromEntries(await Promise.all(names.map(async n=>[n,sha(await readFile(new URL(n,import.meta.url)))])));
  const site={latitude:spec.target.latitude_deg,longitude:spec.target.longitude_east_deg};
  let sensors=[],obsHash=null;
  if(obs!==undefined){
    const bytes=await readFile(obs),data=JSON.parse(bytes);obsHash=sha(bytes);
    if(data.case_id!==caseId||JSON.stringify(data.window_utc)!==JSON.stringify(spec.selection.window_utc))throw new RangeError('obs case_id and window_utc must match the case');
    if(!Array.isArray(data.sensors))throw new RangeError('obs.sensors must be an array');
    sensors=data.sensors;
    for(const r of sensors){if(typeof r.probe!=='string'||!r.probe)throw new RangeError('sensor probe must be a nonempty string');range(r.depth_m,0,100);range(r.median_K,1,1000);}
  }
  const window=holdout?[from??'2019-01-04T00:00:00Z',to??'2022-01-01T00:00:00Z']:spec.selection.window_utc;
  if(holdout){
    for(const utc of window)if(typeof utc!=='string'||!/(Z|\+00:00)$/.test(utc)||!Number.isFinite(Date.parse(utc))||Date.parse(utc)%10800000!==0)throw new RangeError('--from and --to must be UTC instants on the 3 h grid');
    range(slope??0,0,90);range(slopeAzimuth??0,0,360);
  }
  const column=new RegolithColumn({H,zMax:Math.max(C.zMax,...sensors.map(r=>r.depth_m))});
  const dated=caseId==='B104'||holdout,start=Date.parse(window[0])/1000,end=Date.parse(window[1])/1000;
  const slopeDeg=holdout?slope??0:spec.target.slope_deg,azimuthDeg=holdout?slopeAzimuth??0:spec.target.slope_azimuth_deg;
  range(start,-1e13,1e13);range(end,start,1e13);
  const forcing=createForcing({...site,mode:dated?'dated':'periodic',slope:dated?slopeDeg:0,slopeAzimuth:dated?azimuthDeg:0});
  const periodic=dated?createForcing({...site,slope:slopeDeg,slopeAzimuth:azimuthDeg,declination:forcing(start).subsolarLatitude*180/Math.PI}):forcing;
  // Match the seed's solar hour angle to the dated spin-up start. At this
  // longitude the unshifted periodic seed is at night, causing an abrupt
  // daylight jump that the unchanged Newton solver cannot initialize.
  let phase=0;
  if(holdout){
    const f=forcing(start-12*C.P),lat=site.latitude*Math.PI/180;
    const east=Math.cos(f.sunAltitude)*Math.sin(f.sunAzimuth),north=Math.cos(f.sunAltitude)*Math.cos(f.sunAzimuth);
    const hour=Math.atan2(-east,Math.sin(f.sunAltitude)*Math.cos(lat)-north*Math.sin(lat));
    phase=(hour-site.longitude*Math.PI/180)*C.P/(2*Math.PI);
  }
  const equilibrium=column.equilibrate(holdout?t=>periodic(t+phase):periodic);
  const output={case_id:caseId,generated:new Date().toISOString(),model_commit:commit,window_utc:window,H,A0:C.A0,scope:'model output, no observational validation',
    numerics:{scheme:'backward Euler enthalpy; Newton storage and radiation; iterated conductivity; harmonic faces',dt_s:column.dt,z_m:column.z,matchingDepth_m:column.z[column.match],requestedMatchingDepth_m:C.zc,
      tolerance_K:0.001,maxPeriods:500,nonlinearTolerance_K:1e-7,nonlinearMaxIterations:60,
      surfaceStorage:'massless; first material volume extends to surface',
      deepCorrection:'harmonic-resistance Q/K integration; preserve periodic anomaly; first node at or below zc',
      datedSpinupPeriods:dated?12:0,meanRule:'right endpoint, duration weighted',depthRule:'linear interpolation'},
    convergence:{converged:equilibrium.converged,periods:equilibrium.history.length,last:equilibrium.history.at(-1),history:equilibrium.history},
    sha256:{case:sha(caseBytes),obs:obsHash,models:hashes}};
  if(holdout){output.slope_deg=slopeDeg;output.slope_azimuth_deg=azimuthDeg;output.numerics.periodicPhaseOffset_s=phase;}
  if(!equilibrium.converged)throw new RangeError(`Periodic spin-up did not converge after ${equilibrium.history.length} periods`);
  if(!dated){
    const result=column.cycle(periodic),depths=[...new Set([0.35,0.49,0.80,0.83,0.91,0.96,1.30,1.38,1.77,2.30,...sensors.map(r=>r.depth_m)])].sort((a,b)=>a-b);
    output.profile=depths.map(depth_m=>({depth_m,mean_K:column.at(depth_m,result.mean)}));output.slab='not applicable';
    if(obs!==undefined){
      output.residuals=sensors.map(r=>({...r,model_K:column.at(r.depth_m,result.mean),residual_K:column.at(r.depth_m,result.mean)-r.median_K}));
      output.probes=[...new Set(sensors.map(r=>r.probe))].map(probe=>{
        const rows=output.residuals.filter(r=>r.probe===probe),deep=rows.filter(r=>r.depth_m>=0.80),model=gradient(deep,'model_K'),observed=gradient(deep,'median_K');
        return {probe,rms_K:Math.sqrt(rows.reduce((s,r)=>s+r.residual_K**2,0)/rows.length),modelGradient_K_m:model,observedGradient_K_m:observed,gradientResidual_K_m:model===null||observed===null?null:model-observed};
      });
    }
  }else{
    let slab=240;
    // The converged periodic state seeds a full twelve dated synodic periods.
    for(let t=start-12*C.P;t<start;){const dt=Math.min(column.dt,start-t);t+=dt;const f=forcing(t);column.step(f,dt);slab=slabStep(slab,f.incidentOnSurface,dt);}
    const depths=[0,0.005,0.01,0.015,0.02,0.03,0.04,0.05,0.06,0.07,0.08,0.09,0.10,0.11,0.12];output.depths_m=depths;output.predictions=[];
    for(let t=start;;){
      if(!holdout||t%10800===0){
        const round=v=>holdout?Number(v.toFixed(3)):v;
        output.predictions.push({utc:new Date(t*1000).toISOString(),temperature_K:depths.map(z=>round(column.at(z))),slabSurface_K:round(slab)});
      }
      if(t===end)break;
      const dt=Math.min(column.dt,end-t);t+=dt;
      const f=forcing(t);column.step(f,dt);slab=slabStep(slab,f.incidentOnSurface,dt);
    }
  }
  return output;
}
async function main(args){
  const options={};
  for(let i=0;i<args.length;i++){
    const key=args[i];if(key==='--json')continue;
    if(!['--case','--h','--obs','--commit','--from','--to','--slope','--slope-azimuth'].includes(key)||i+1===args.length)throw new RangeError('Usage: --case B102|B103|B104|B107 [--h 0.07] [--obs FILE] [--commit HASH] [--json]');
    const value=args[++i];options[{'--case':'caseId','--h':'H','--obs':'obs','--commit':'commit','--from':'from','--to':'to','--slope':'slope','--slope-azimuth':'slopeAzimuth'}[key]]=['--h','--slope','--slope-azimuth'].includes(key)?Number(value):value;
  }
  console.log(JSON.stringify(await runCase(options),null,options.caseId==='B107'?undefined:2));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1;});
