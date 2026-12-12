import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {test} from 'node:test';
import {initialMode,observationPolicy} from '../explorer/observation-mode.mjs';
import {normalizeNoaa,utcMilliseconds,validateObservation,selectObservation,promoteObservation,
  fetchBytes,fetchNoaa,sha256} from '../explorer/observations.mjs';

const root=new URL('../',import.meta.url);
const read=path=>JSON.parse(readFileSync(new URL(path,root),'utf8'));
const live=read('data/environment/live/manifest.json'),replay=read('data/environment/replay-artemis.json');
const config=read('data/environment/streams.json').now;
const row=(time,value=2)=>({time_tag:time,source:'SOLAR1',active:true,bt:value,bx_gse:1,by_gse:0,bz_gse:1,
  overall_quality:0,max_data_flag:0,max_telemetry_flag:0});

test('evidence modes make current data and visitor experiments mutually explicit',()=>{
  assert.equal(initialMode(''),'replay');
  assert.equal(initialMode('?mode=unknown'),'replay');
  assert.equal(initialMode('?mode=now'),'now');
  for(const mode of ['now','replay','sandbox']) {
    const policy=observationPolicy(mode);
    assert.equal([policy.useCurrentFeed,policy.useArchive,policy.visitorExperiment].filter(Boolean).length,1);
  }
  assert.throws(()=>observationPolicy('invalid'));
});

test('UTC parsing rejects impossible dates and ambiguous local timestamps',()=>{
  assert.throws(()=>utcMilliseconds('2026-02-30T12:00:00Z'));
  assert.throws(()=>utcMilliseconds('2026-12-12T12:00:00'));
  assert.equal(utcMilliseconds('2026-12-12T12:00:00',{allowNaive:true}),Date.parse('2026-12-12T12:00:00Z'));
  assert.equal(utcMilliseconds('2026-12-12T12:00:00+01:00'),Date.parse('2026-12-12T11:00:00Z'));
});

test('browser and Python normalization agree on the exact archived provider responses',()=>{
  for(const input of live.inputs) {
    const raw=gunzipSync(readFileSync(new URL('data/environment/live/'+input.raw_path,root)));
    const browser=normalizeNoaa(JSON.parse(raw),input.id);
    const python=spawnSync('python3',['-B','-c',
      'import sys,json; from tools.fetch_observations import normalize_noaa; s,c=normalize_noaa(json.load(sys.stdin),sys.argv[1]); print(json.dumps({"series":s,"counts":c}))',input.id],
      {cwd:root,input:raw,encoding:'utf8',maxBuffer:12*1024*1024});
    assert.equal(python.status,0,python.stderr);
    assert.deepEqual(browser,JSON.parse(python.stdout));
  }
});

test('NOAA sorting, duplicate detection, nulls and source switching preserve quality',()=>{
  const first=row('2026-12-12T10:00:00'),last={...row('2026-12-12T10:01:00'),source:'ACE',bt:null};
  const result=normalizeNoaa([last,first,{...first},{...first,active:false,source:'IMAP'}],'mag');
  assert.equal(result.counts.identical_duplicates_removed,1);
  assert.equal(result.counts.inactive_rows,1);
  const samples=result.series[0].samples;
  assert.equal(samples[0].quality.status,'provisional');
  assert.equal(samples[1].source,'ACE');
  assert.equal(samples[1].value,null);
  assert.equal(samples[1].quality.status,'missing');
  assert.throws(()=>normalizeNoaa([first,{...first,source:'ACE'}],'mag'),/Conflicting/);
  assert.throws(()=>normalizeNoaa([{...first,active:'true'}],'mag'));
  assert.throws(()=>normalizeNoaa([{...first,bt:'2'}],'mag'));
});

test('replay selection honors end-exclusive coverage and refuses current/sandbox mixing',()=>{
  validateObservation(live);validateObservation(replay);
  const time=Date.parse('2025-03-14T06:58:51Z');
  const selection=selectObservation(replay,'magnetic_field_magnitude',time,'replay');
  assert.equal(selection.status,'available');
  assert(selection.sample.value>0);
  assert(selection.offsetSeconds>=0&&selection.offsetSeconds<=10);
  for(const outside of ['1969-07-21T18:00:00Z','2025-03-14T07:00:00Z'])
    assert.equal(selectObservation(replay,'magnetic_field_magnitude',Date.parse(outside),'replay').status,'unavailable');
  assert.equal(selectObservation(live,'proton_speed',time,'replay').status,'unavailable');
  assert.equal(selectObservation(replay,'magnetic_field_magnitude',time,'sandbox').status,'unavailable');
});

test('stale, flagged and missing values never become fresh zero measurements',()=>{
  const snapshot=structuredClone(live),time=Date.parse(snapshot.coverage.end);
  const id='proton_speed';
  assert.equal(selectObservation(snapshot,id,time+3600000,'now',time+3600000).status,'stale');
  assert.equal(selectObservation(snapshot,id,time,'now',time+3600000).status,'unavailable');
  const item=snapshot.series.find(s=>s.id===id),last=item.samples.at(-1);
  last.quality.status='flagged';last.quality.flags.overall_quality=1;
  assert.equal(selectObservation(snapshot,id,time,'now',time).status,'flagged');
  last.value=null;last.quality.status='missing';
  assert.equal(selectObservation(snapshot,id,time,'now',time).status,'missing');
});

test('promotion preserves the last good window when source regresses, ages or fails',()=>{
  const previous=structuredClone(live),candidate=structuredClone(live),time=Date.parse(live.coverage.end);
  assert.equal(promoteObservation(previous,candidate,time),candidate);
  assert.throws(()=>promoteObservation(previous,candidate,time+3600000),/freshness/);
  assert.throws(()=>promoteObservation(previous,candidate,time-3600000),/future/);
  for(const series of candidate.series) series.samples.pop();
  assert.throws(()=>promoteObservation(previous,candidate,time),/older/);
  assert.deepEqual(previous,live,'failed candidate never mutates prior evidence');
});

test('fetching enforces both streaming size limits and a network timeout',async()=>{
  const fetcher=async()=>new Response('123456',{headers:{'content-type':'application/json'}});
  await assert.rejects(fetchBytes('https://example.test',{maxBytes:4,fetcher}),/size limit/);
  const stuck=(_url,{signal})=>new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(new DOMException('Timed out','AbortError'))));
  await assert.rejects(fetchBytes('https://example.test',{timeoutSeconds:.01,fetcher:stuck}),{name:'AbortError'});
});

test('browser evidence export retains every provider byte and the exact transform',async()=>{
  const raws=Object.fromEntries(live.inputs.map(input=>[input.url,gunzipSync(readFileSync(new URL('data/environment/live/'+input.raw_path,root)))]));
  const code=readFileSync(new URL('explorer/observations.mjs',root));
  const fetcher=async url=>new Response(raws[String(url)]??code);
  const result=await fetchNoaa(config,{fetcher,now:()=>live.retrieved_at});
  validateObservation(result.manifest);
  for(const raw of result.raw_inputs) {
    assert.equal(await sha256(new TextEncoder().encode(raw.text)),raw.sha256);
    assert(result.manifest.inputs.some(input=>input.raw_path===raw.path&&input.sha256===raw.sha256));
  }
  assert.equal(await sha256(new TextEncoder().encode(result.transform_source.text)),result.manifest.transform.sha256);
  assert.equal(result.manifest.lunar_surface_estimate,null);
});
