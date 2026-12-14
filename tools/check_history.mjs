import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {artifactStateAt,eagleHistoryAt,eagleAscent,eagleTouchdown} from '../explorer/history.mjs';
import {skyAt} from '../explorer/ephemeris.mjs';

const registry=JSON.parse(readFileSync(new URL('../data/missions/artifacts.json',import.meta.url)));

test('historical intervals cover UTC once, carry evidence, and retain unknowns',()=>{
  const sourceIds=new Set(registry.sources.map(source=>source.id));
  assert.equal(new Set(registry.artifacts.map(row=>row.id)).size,registry.artifacts.length);
  for(const artifact of registry.artifacts) {
    assert.equal(artifact.states[0].valid_from,null);
    assert.equal(artifact.states.at(-1).valid_until,null);
    if(artifact.position===null) assert(artifact.position_missing_reason);
    artifact.states.forEach((state,i)=>{
      assert(state.source_ids.length && state.evidence);
      state.source_ids.forEach(id=>assert(sourceIds.has(id),id));
      for(const field of ['valid_from','valid_until']) if(state[field]!==null) {
        assert(state[field].endsWith('Z')); assert(Number.isFinite(Date.parse(state[field])));
      }
      if(i) assert.equal(state.valid_from,artifact.states[i-1].valid_until);
      if(state.valid_from!==null && state.valid_until!==null) assert(Date.parse(state.valid_from)<Date.parse(state.valid_until));
    });
  }
  const eva=artifactStateAt(Date.parse('1969-07-21T04:00:00Z'),registry);
  assert.equal(eva.find(row=>row.id==='apollo11-psep').surface_present,null);
  assert.equal(eva.find(row=>row.id==='apollo11-lrrr').position.uncertainty_m,null);
  assert.equal(eva.find(row=>row.id==='apollo11-lrrr').position.local_north_m,-21.36);
});

test('touchdown and ascent state agree with registry at exact boundaries and after rewind',()=>{
  const events=Object.fromEntries(registry.events.map(event=>[event.id,Date.parse(event.time)]));
  assert.equal(eagleTouchdown,events['a11-touchdown']);assert.equal(eagleAscent,events['a11-ascent']);
  for(const ms of [eagleTouchdown-1,eagleTouchdown,eagleTouchdown+1,eagleAscent-1,eagleAscent,eagleAscent+1,eagleAscent-1,eagleTouchdown-1]) {
    const history=eagleHistoryAt(ms), states=artifactStateAt(ms,registry);
    assert.equal(history.descentPresent,states.find(a=>a.id==='apollo11-eagle-descent').surface_present);
    assert.equal(history.ascentPresent,states.find(a=>a.id==='apollo11-eagle-ascent').surface_present);
    assert.deepEqual(skyAt(new Date(ms)).eagleState,history);
    if(history.ascentPresent) assert.equal(history.geometryStatus,'approximate-reconstruction');
  }
  assert.throws(()=>eagleHistoryAt(NaN),RangeError);
  assert.throws(()=>artifactStateAt(NaN,registry),RangeError);
});

test('mapped instruments retain unknown deployment within EVA and documented presence afterward',()=>{
  const site=JSON.parse(readFileSync(new URL('../data/sites/apollo11/site.json',import.meta.url)));
  const events=Object.fromEntries(registry.events.map(event=>[event.id,Date.parse(event.time)]));
  const before=artifactStateAt(events['a11-eva-start']-1,registry);
  const during=artifactStateAt(events['a11-eva-start'],registry);
  const lastUnknown=artifactStateAt(events['a11-eva-end']-1,registry);
  const deployed=artifactStateAt(events['a11-eva-end'],registry);
  for(const id of ['tv-camera','lrrr','psep','flag']) {
    const artifactId='apollo11-'+id, mapped=site.equipment.find(point=>point.id===id);
    const row=deployed.find(artifact=>artifact.id===artifactId);
    assert(row,artifactId+' has a historical record');
    assert.equal(before.find(artifact=>artifact.id===artifactId).surface_present,false);
    assert.equal(during.find(artifact=>artifact.id===artifactId).surface_present,null);
    // A photograph bounds flag, seismometer and reflector; the camera has no bound yet.
    assert.equal(lastUnknown.find(artifact=>artifact.id===artifactId).surface_present,id==='tv-camera'?null:true);
    assert.equal(row.surface_present,true);
    assert.equal(row.position.local_east_m,mapped.east_m);
    assert.equal(row.position.local_north_m,mapped.north_m);
    assert.equal(row.position.uncertainty_m,null);
  }
});

test('the flag remains on the Moon after ascent without an asserted upright or fallen pose',()=>{
  const flagAt=ms=>artifactStateAt(ms,registry).find(artifact=>artifact.id==='apollo11-flag');
  assert.equal(flagAt(eagleAscent-1).state,'standing-before-ascent');
  for(const ms of [eagleAscent,eagleAscent+1,Date.parse('2026-12-12T00:00:00Z')]) {
    const flag=flagAt(ms);
    assert.equal(flag.surface_present,true,'left-behind status is distinct from a resolved pose');
    assert.equal(flag.state,'left-behind; probably-toppled; condition-unresolved');
  }
  assert.equal(flagAt(eagleAscent-1).state,'standing-before-ascent','rewind must restore the documented standing interval');
});

test('loss of PSEP response changes operational history without removing the instrument',()=>{
  const event=registry.events.find(row=>row.id==='a11-psep-ceased-responding');
  assert.equal(event.time,'1969-08-25T04:00:00.000Z');
  assert.equal(event.uncertainty_s,null);
  const cessation=Date.parse(event.time);
  const psepAt=ms=>artifactStateAt(ms,registry).find(row=>row.id==='apollo11-psep');
  assert.notEqual(psepAt(cessation-1).state,'deployed; ceased-responding');
  for(const ms of [cessation,cessation+1,Date.parse('2026-12-12T00:00:00Z')]) {
    const state=psepAt(ms);
    assert.equal(state.surface_present,true);
    assert.equal(state.state,'deployed; ceased-responding');
  }
});
