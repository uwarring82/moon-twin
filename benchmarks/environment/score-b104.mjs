import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';

export const RULES=Object.freeze({
  selection:'Inclusive case window only; every finite temperature counts; null and non-finite temperatures are counted and reported; nothing else is excluded.',
  interpolation:'Linear in time between prediction steps and linear in depth between prediction depths; no extrapolation.',
  depth:'One depth per sensor. Negative depths are scored against the model surface in a separate above-surface block, excluded from primary RMS. Depth beyond the deepest prediction is a RangeError.',
  residual:'model - observation',
  primary:'Unweighted RMS over all scored sensor-times at depth >= 0.',
  maxima:'Observed and model maxima over the same finite observation sample times; first chronological occurrence on ties. Differences are model - observation (K and seconds).',
  slab:'Score slabSurface_K against the sensor with the smallest depth >= 0; ties use alphabetically first sensor.',
  runs:'Score every run and preserve its role.'
});
const requireValue=(ok,message)=>{if(!ok)throw new RangeError(message);};
const time=utc=>{const t=typeof utc==='string'?Date.parse(utc):NaN;requireValue(Number.isFinite(t),'Invalid UTC time');return t;};
const iso=t=>new Date(t).toISOString();
function metrics(rows){
  if(!rows.length)return {n:0,mean_signed_residual_K:null,rms_K:null,observed_maximum:null,model_maximum:null,maximum_difference_K:null,maximum_time_difference_s:null};
  let observed=rows[0],model=rows[0];
  for(const r of rows){if(r.observed>observed.observed)observed=r;if(r.model>model.model)model=r;}
  return {n:rows.length,mean_signed_residual_K:rows.reduce((s,r)=>s+r.residual_K,0)/rows.length,
    rms_K:Math.sqrt(rows.reduce((s,r)=>s+r.residual_K**2,0)/rows.length),
    observed_maximum:{temperature_K:observed.observed,utc:iso(observed.t)},
    model_maximum:{temperature_K:model.model,utc:iso(model.t)},
    maximum_difference_K:model.model-observed.observed,maximum_time_difference_s:(model.t-observed.t)/1000};
}
// Accept a single run, an array of runs, or a {runs:[...]} bundle. A bundle
// entry can be the run itself or {role, ...metadata, output: run}.
export function score(predictions,obs,window){
  requireValue(obs?.case_id==='B104','Observation case_id must be B104');
  requireValue(['pradan','paper_figure'].includes(obs.source?.kind)&&typeof obs.source.reference==='string','Invalid observation source');
  requireValue(Array.isArray(obs.samples),'samples must be an array');
  const [start,end]=window.map(time);requireValue(start<=end,'Invalid case window');
  const sensors=new Map();let outside=0,invalid=0;
  for(const sample of obs.samples){
    const t=time(sample.utc);if(t<start||t>end){outside++;continue;}
    requireValue(typeof sample.sensor==='string'&&sample.sensor.length>0&&Number.isFinite(sample.depth_m),'Invalid sensor or depth');
    const previous=sensors.get(sample.sensor);
    requireValue(!previous||previous.depth_m===sample.depth_m,'One depth per sensor required');
    const sensor=previous??{sensor:sample.sensor,depth_m:sample.depth_m,missing:0,samples:[]};sensors.set(sample.sensor,sensor);
    if(!Number.isFinite(sample.temperature_K)){sensor.missing++;invalid++;continue;}
    sensor.samples.push({...sample,t});
  }
  const ordered=[...sensors.values()].sort((a,b)=>a.sensor<b.sensor?-1:a.sensor>b.sensor?1:0);
  for(const s of ordered)s.samples.sort((a,b)=>a.t-b.t);
  const shallow=ordered.filter(s=>s.depth_m>=0).sort((a,b)=>a.depth_m-b.depth_m)[0];
  const runs=Array.isArray(predictions)?predictions:predictions.runs??[predictions];
  requireValue(Array.isArray(runs)&&runs.length>0,'No prediction runs');
  return {case_id:'B104',window_utc:window,source:obs.source,rules:RULES,
    counts:{total:obs.samples.length,outside_window:outside,inside_window:obs.samples.length-outside,null_or_non_finite:invalid,finite:obs.samples.length-outside-invalid},
    runs:runs.map(entry=>{
      const run=entry.output??entry,depths=run.depths_m,steps=run.predictions;
      requireValue(run.case_id==='B104','Prediction case_id must be B104');
      requireValue(Array.isArray(depths)&&depths.length>0&&depths[0]===0&&depths.every((z,i)=>Number.isFinite(z)&&(i===0||z>depths[i-1])),'Prediction depths must increase from zero');
      requireValue(Array.isArray(steps)&&steps.length>0,'No prediction steps');
      const ts=steps.map(s=>time(s.utc));
      requireValue(ts.every((t,i)=>i===0||t>ts[i-1]),'Prediction times must strictly increase');
      for(const s of steps)requireValue(Array.isArray(s.temperature_K)&&s.temperature_K.length===depths.length&&s.temperature_K.every(Number.isFinite)&&Number.isFinite(s.slabSurface_K),'Invalid prediction temperatures');
      function interpolate(t,z,slab=false){
        requireValue(t>=ts[0]&&t<=ts.at(-1),'Observation time outside prediction coverage');
        let hi=ts.findIndex(v=>v>=t),lo=Math.max(0,hi-1);
        const f=hi===lo?0:(t-ts[lo])/(ts[hi]-ts[lo]);
        const at=s=>{
          if(slab)return s.slabSurface_K;
          const j=depths.findIndex(d=>d>=z),i=Math.max(0,j-1),g=i===j?0:(z-depths[i])/(depths[j]-depths[i]);
          return s.temperature_K[i]*(1-g)+s.temperature_K[j]*g;
        };
        return at(steps[lo])*(1-f)+at(steps[hi])*f;
      }
      const primary=[],above=[],all=[];
      function rows(sensor,slab=false){return sensor.samples.map(s=>{const model=interpolate(s.t,Math.max(0,s.depth_m),slab);return {t:s.t,observed:s.temperature_K,model,residual_K:model-s.temperature_K};});}
      for(const s of ordered){
        requireValue(s.depth_m<=depths.at(-1),'Sensor depth exceeds deepest prediction');
        const r=rows(s),result={sensor:s.sensor,depth_m:s.depth_m,null_or_non_finite:s.missing,...metrics(r)};
        (s.depth_m<0?above:primary).push(result);if(s.depth_m>=0)all.push(...r);
      }
      const slabRows=shallow?rows(shallow,true):[];
      return {role:entry.role??run.role??null,...Object.fromEntries(['id','name','H','model_commit'].filter(k=>k in entry||k in run).map(k=>[k,entry[k]??run[k]])),
        primary:{n:all.length,rms_K:metrics(all).rms_K,sensors:primary},
        above_surface:{n:above.reduce((n,s)=>n+s.n,0),sensors:above},
        slab:{sensor:shallow?.sensor??null,...metrics(slabRows),residuals:slabRows.map(r=>({utc:iso(r.t),residual_K:r.residual_K}))}};
    })};
}
export async function scoreFiles(predictionsFile,obsFile){
  const [p,o,c]=await Promise.all([readFile(predictionsFile),readFile(obsFile),readFile(new URL('../cases/B104.json',import.meta.url))]);
  const output=score(JSON.parse(p),JSON.parse(o),JSON.parse(c).selection.window_utc);
  const sha=b=>createHash('sha256').update(b).digest('hex');
  return {...output,sha256:{predictions:sha(p),obs:sha(o)}};
}
async function main(args){
  const options={};
  for(let i=0;i<args.length;i+=2){requireValue(['--predictions','--obs'].includes(args[i])&&args[i+1]&&!options[args[i]],'Usage: --predictions FILE --obs FILE');options[args[i]]=args[i+1];}
  requireValue(options['--predictions']&&options['--obs'],'Usage: --predictions FILE --obs FILE');
  console.log(JSON.stringify(await scoreFiles(options['--predictions'],options['--obs']),null,2));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main(process.argv.slice(2)).catch(e=>{console.error(`${e.name}: ${e.message}`);process.exitCode=1;});
