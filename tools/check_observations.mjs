import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {test} from 'node:test';
import {runInNewContext} from 'node:vm';
import {earthURL} from '../explorer/links.mjs';
import {initialObservation,skyAt} from '../explorer/ephemeris.mjs';
import {initialMode,observationPolicy} from '../explorer/observation-mode.mjs';
import {normalizeNoaa,utcMilliseconds,validateObservation,selectObservation,promoteObservation,
  fetchBytes,fetchNoaa,sha256} from '../explorer/observations.mjs';

const root=new URL('../',import.meta.url);
const read=path=>JSON.parse(readFileSync(new URL(path,root),'utf8'));
const live=read('data/environment/live/manifest.json'),replay=read('data/environment/replay-artemis.json');
const config=read('data/environment/streams.json').now;
const row=(time,value=2)=>({time_tag:time,source:'SOLAR1',active:true,bt:value,bx_gse:1,by_gse:0,bz_gse:1,
  overall_quality:0,max_data_flag:0,max_telemetry_flag:0});

test('linked playback respects reduced motion and retains the selected speed',()=>{
  // Run the real controller with a minimal DOM/clock; ephemeris math is independent.
  const source=readFileSync(new URL('explorer/observation.js',root),'utf8')
    .replace(/^import .* from .*;\n/gm,'').replace(/\bexport /g,'');
  for(const reduced of [true,false,undefined]) for(const mode of ['replay','sandbox','now']) for(const rate of [3600,-600,123]) {
    let now=0,id=0;
    const timers=new Map(),elements=new Map(),linked='2025-03-14T06:58:51.000Z';
    const location=new URL('https://example.test/?mode='+mode+'&time='+linked+'&rate='+rate);
    const rootElement={
      set innerHTML(html){
        for(const [,key] of html.matchAll(/data-([\w-]+)/g)) elements.set(key,{value:'',options:[],add(option){this.options.push(option);}});
        const options=html.match(/<select data-rate[^>]*>([\s\S]*?)<\/select>/)[1];
        for(const [,value,selected] of options.matchAll(/<option value="([^"]+)"( selected)?>/g)) {
          elements.get('rate').options.push({value});
          if(selected) elements.get('rate').value=value;
        }
      },
      querySelector:selector=>elements.get(selector.slice(6,-1))
    };
    const context={URL,URLSearchParams,Date,Number,Math,location,initialMode,observationModes:['replay','sandbox','now'],
      initialObservation:search=>({date:new Date(new URLSearchParams(search).get('time')),target:'Earth'}),
      presets:{},radiusKm:{Earth:1},timeMin:Date.parse('1900-01-01'),timeMax:Date.parse('2101-01-01'),
      eclipseAt:()=>null,skyAt:()=>({bodies:{Earth:{altitude:1,azimuth:2}}}),
      earthURL,performance:{now:()=>now},document:{activeElement:null,getElementById:()=>null},window:{addEventListener(){}},
      history:{replaceState(){}},Option:function(text,value){this.text=text;this.value=value;},
      setInterval:fn=>{timers.set(++id,fn);return id;},clearInterval:id=>timers.delete(id)};
    if(reduced!==undefined) context.matchMedia=query=>{
      assert.equal(query,'(prefers-reduced-motion: reduce)');return {matches:reduced};
    };
    const observe=runInNewContext(source+'\nobserve;',context);
    const controller=observe(rootElement,()=>{}),state=controller.state;
    const valid=rate!==123,autoplay=mode==='now'||(valid&&!reduced);
    assert.equal(state.rate,mode==='now'?1:autoplay?rate:0);
    assert.equal(elements.get('rate').value,mode==='now'?'1':valid?String(rate):'600');
    assert.equal(elements.get('play').textContent,autoplay?'Pause':'Play');
    assert.equal(timers.size,autoplay?1:0);
    assert.ok(!elements.get('play').disabled&&!elements.get('play').hidden);
    if(mode==='now') {
      assert.ok(Math.abs(+state.date-Date.now())<1000,'now still uses the real clock');
      continue;
    }
    assert.equal(state.date.toISOString(),linked);
    if(!autoplay) {
      now=1000;
      assert.equal(controller.advanceFrame(now),false);
      assert.equal(state.date.toISOString(),linked,'paused load keeps linked time');
      elements.get('play').onclick();
      assert.equal(state.rate,valid?rate:600,'explicit Play uses the preselected speed');
      assert.equal(timers.size,1);
    }
    now+=1000;
    assert.equal(controller.advanceFrame(now),true);
    assert.equal(+state.date,Date.parse(linked)+(valid?rate:600)*1000);
    elements.get('play').onclick();
    assert.equal(state.rate,0);
    assert.equal(timers.size,0);
  }
});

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

test('shared link examples preserve the instant and finite sunlight',()=>{
  const contract=read('docs/links.json');
  assert.ok(Object.hasOwn(contract.topics,'day-night'));
  for(const topic of Object.values(contract.topics)){
    for(const example of topic.examples['moon-twin']){
      const state=initialObservation(new URL(example.url).search);
      assert.equal(+state.date,Date.parse(example.instant));
      assert.equal(state.rejectedTime,false);
      assert.ok(Number.isFinite(skyAt(state.date).sunlight));
    }
    for(const example of topic.examples['earth-twin'])assert.equal(earthURL(new Date(example.instant)),example.url);
  }
  assert.equal(earthURL(new Date('2026-12-22T11:00:59.999Z')),contract.topics['day-night'].examples['earth-twin'][0].url);
  for(const value of ['invalid','1999-12-31T23:59:59Z','2031-01-01T00:00Z'])assert.equal(earthURL(new Date(value)),null);
});
test('rejected linked times retain the existing fallback and are reported',()=>{
  const fallback=initialObservation('').date;
  assert.equal(initialObservation('').rejectedTime,false);
  for(const value of ['', 'bad','2026-02-30T12:00Z','2026-01-01T24:00Z',
    '2026-12-22T11:00','1899-12-31T23:59Z','2101-01-01T00:00Z']){
    const state=initialObservation('?time='+encodeURIComponent(value));
    assert.equal(state.rejectedTime,true,value);
    assert.equal(+state.date,+fallback,value);
  }
  for(const value of ['2028-02-29T00:00Z','2026-12-22T12:00:00+01:00'])
    assert.equal(initialObservation('?time='+encodeURIComponent(value)).rejectedTime,false,value);
});
