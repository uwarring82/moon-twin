import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync,spawnSync} from 'node:child_process';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {runCase} from '../benchmarks/environment/run-env.mjs';
import {score,scoreFiles,RULES} from '../benchmarks/environment/score-b104.mjs';

const runner=fileURLToPath(new URL('../benchmarks/environment/run-env.mjs',import.meta.url));
const scorer=fileURLToPath(new URL('../benchmarks/environment/score-b104.mjs',import.meta.url));
const utc=['2019-01-04T00:00:00Z','2019-01-04T03:00:00Z','2019-01-04T06:00:00Z'];
const window=[utc[0],utc[2]],iso=t=>new Date(t).toISOString();
// Arbitrary synthetic numbers, unrelated to observations or generated predictions.
const prediction=()=>({case_id:'B107',slope_deg:0,slope_azimuth_deg:0,depths_m:[0,0.12],predictions:
  [10,30,20].map((v,i)=>({utc:utc[i],temperature_K:[v,v+10],slabSurface_K:v+2}))});
const observation=()=>({case_id:'B107',window_utc:window,source:{kind:'paper_table',reference:'synthetic only'},samples:
  [12,18,24].map((temperature_K,i)=>({utc:utc[i],sensor:'A',depth_m:0,temperature_K})).reverse()});
const evaluate=(p=prediction(),o=observation())=>score(p,o,['2000-01-01','2000-01-02'],'B107');

test('B107 CLI: inclusive UTC grid, rounding, slope and unchanged integration step',()=>{
  const r=JSON.parse(execFileSync(process.execPath,[runner,'--case','B107','--from',utc[0],'--to',utc[2],'--slope','7','--slope-azimuth','123','--json'],{encoding:'utf8'}));
  assert.deepEqual(r.window_utc,window);assert.deepEqual(r.predictions.map(p=>p.utc),utc.map(iso));
  assert.equal(r.slope_deg,7);assert.equal(r.slope_azimuth_deg,123);assert.equal(r.H,0.06);assert.equal(r.A0,0.12);
  assert.equal(r.numerics.dt_s,1800);assert.equal(r.numerics.datedSpinupPeriods,12);assert.equal(r.sha256.obs,null);
  assert.deepEqual(r.depths_m,[0,.005,.01,.015,.02,.03,.04,.05,.06,.07,.08,.09,.10,.11,.12]);
  for(const p of r.predictions)for(const v of [...p.temperature_K,p.slabSurface_K])assert.equal(v,Number(v.toFixed(3)));
  const bad=spawnSync(process.execPath,[runner,'--case','B107','--from','2019-01-04T01:00:00Z'],{encoding:'utf8'});
  assert.equal(bad.status,1);assert.match(bad.stderr,/3 h grid/);
});
test('B107 validates window and slope; new options are B107 only',async()=>{
  for(const options of [{from:'bad'},{to:'2019-01-04T01:00:00Z'},{from:'2019-01-05T00:00:00Z',to:utc[0]},
    {from:'2019-01-04T00:00:00'},{slope:-1},{slope:91},{slope:NaN},{slopeAzimuth:-1},{slopeAzimuth:361},{H:0.08}])
    await assert.rejects(runCase({caseId:'B107',...options}),RangeError);
  for(const options of [{from:utc[0]},{to:utc[2]},{slope:0},{slopeAzimuth:0}])await assert.rejects(runCase({caseId:'B104',...options}),/B107 only/);
});
test('B107 synthetic mean, RMS, extrema and flat/sloped runs',()=>{
  const p=prediction(),r=evaluate({runs:[p,{role:'sensitivity',output:{...p,slope_deg:7,slope_azimuth_deg:123}}]});
  assert.deepEqual(r.window_utc,window);assert.equal(r.runs.length,2);
  assert.deepEqual(r.runs.map(r=>[r.slope_deg,r.slope_azimuth_deg]),[[0,0],[7,123]]);
  assert.equal(r.runs[1].role,'sensitivity');
  const m=r.runs[0].primary.sensors[0];
  assert.equal(m.mean_signed_residual_K,2);assert.equal(m.rms_K,Math.sqrt(164/3));
  assert.deepEqual(m.observed_maximum,{temperature_K:24,utc:iso(utc[2])});
  assert.deepEqual(m.model_maximum,{temperature_K:30,utc:iso(utc[1])});
  assert.equal(m.maximum_difference_K,6);assert.equal(m.maximum_time_difference_s,-10800);
  assert.deepEqual(m.observed_minimum,{temperature_K:12,utc:iso(utc[0])});
  assert.deepEqual(m.model_minimum,{temperature_K:10,utc:iso(utc[0])});
  assert.equal(m.minimum_difference_K,-2);assert.equal(m.minimum_time_difference_s,0);
  assert.equal(r.runs[0].primary.minimum_difference_K,-2);
  const slab=r.runs[0].slab;assert.equal(slab.mean_signed_residual_K,4);assert.equal(slab.rms_K,Math.sqrt(200/3));
  assert.equal(slab.minimum_difference_K,0);assert.equal(slab.maximum_difference_K,8);
});
test('B107 minima use earliest ties and finite sample times, including above-surface and empty blocks',()=>{
  const p=prediction(),o=observation();p.predictions[2].temperature_K=[10,20];
  o.samples[0].temperature_K=12;o.samples.push({utc:utc[1],sensor:'missing',depth_m:.1,temperature_K:null});
  o.samples.push(...o.samples.filter(s=>s.sensor==='A').map(s=>({...s,sensor:'sky',depth_m:-.01})));
  const r=evaluate(p,o).runs[0];
  for(const m of [r.primary.sensors[0],r.above_surface.sensors[0]]){
    assert.equal(m.model_minimum.utc,iso(utc[0]));assert.equal(m.observed_minimum.utc,iso(utc[0]));
  }
  assert.equal(r.primary.sensors[1].observed_minimum,null);
  o.samples=observation().samples;o.samples[0].temperature_K=5;
  assert.equal(evaluate(p,o).runs[0].primary.sensors[0].minimum_time_difference_s,-21600);
  o.samples=o.samples.filter(s=>s.utc!==utc[0]);
  assert.equal(evaluate(prediction(),o).runs[0].primary.sensors[0].model_minimum.temperature_K,20);
});
test('B107 rejects wrong identities, sources, windows and uncovered samples',()=>{
  assert.throws(()=>evaluate({...prediction(),case_id:'B104'}),/case_id/);
  assert.throws(()=>evaluate([prediction(),{...prediction(),case_id:'B104'}]),/case_id/);
  assert.throws(()=>evaluate(prediction(),{...observation(),case_id:'B104'}),/case_id/);
  for(const source of [{kind:'pradan',reference:'synthetic'},{kind:'paper_table',reference:3}])
    assert.throws(()=>evaluate(prediction(),{...observation(),source}),/source/);
  for(const window_utc of [undefined,[],window.toReversed()])assert.throws(()=>evaluate(prediction(),{...observation(),window_utc}),RangeError);
  for(const temperature_K of [null,5]){
    const o=observation();o.samples.push({utc:'2019-01-03T00:00:00Z',sensor:'A',depth_m:0,temperature_K});
    assert.throws(()=>evaluate(prediction(),o),/coverage/);
  }
  const o=observation();o.source.kind='paper_figure';assert.equal(evaluate(prediction(),o).case_id,'B107');
});
test('B107 scorer CLI records case hash; B104 defaults retain output and case window',async()=>{
  const dir=await mkdtemp(new URL('./.b107-test-',import.meta.url));
  try{
    const p=dir+'/p.json',o=dir+'/o.json';await writeFile(p,JSON.stringify(prediction()));await writeFile(o,JSON.stringify(observation()));
    const result=JSON.parse(execFileSync(process.execPath,[scorer,'--case','B107','--predictions',p,'--obs',o],{encoding:'utf8'}));
    const sha=b=>createHash('sha256').update(b).digest('hex');
    assert.equal(result.sha256.case,sha(await readFile(new URL('../benchmarks/cases/B107.json',import.meta.url))));
    assert.deepEqual(result,await scoreFiles(p,o,'B107'));
    const b104=JSON.parse(await readFile(new URL('../benchmarks/cases/B104.json',import.meta.url))),w=b104.selection.window_utc;
    const pred={...prediction(),case_id:'B104',predictions:prediction().predictions.slice(0,2).map((s,i)=>({...s,utc:w[i]}))};
    const obs={...observation(),case_id:'B104',source:{kind:'pradan',reference:'synthetic'},samples:[{utc:w[0],sensor:'A',depth_m:0,temperature_K:12}]};
    const expected=score(pred,obs,w);assert.deepEqual(expected,score(pred,obs,w,'B104'));assert.deepEqual(expected.rules,RULES);
    assert.equal(expected.runs[0].primary.sensors[0].mean_signed_residual_K,-2);
    assert.equal(expected.runs[0].primary.sensors[0].rms_K,2);
    assert.ok(!JSON.stringify(expected).includes('minimum'));assert.ok(!('slope_deg' in expected.runs[0]));
    await writeFile(p,JSON.stringify(pred));await writeFile(o,JSON.stringify(obs));
    const actual=await scoreFiles(p,o);assert.deepEqual(actual.window_utc,w);assert.ok(!('case' in actual.sha256));
    delete actual.sha256;assert.deepEqual(actual,expected);
  }finally{await rm(dir,{recursive:true,force:true});}
});
