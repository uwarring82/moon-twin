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
