import assert from 'node:assert/strict';
import test from 'node:test';
import {VEHICLE_MOUND,removeVehicleMound} from '../explorer/terrain.js';

const {east_m:E,south_m:S,inner_m,outer_m}=VEHICLE_MOUND;
const slope=(e,s)=>.1*e-.05*s-1;
const bumped=(e,s)=>slope(e,s)+(Math.hypot(e-E,s-S)<inner_m-1?.8:0);

test('a mound inside the inner radius is replaced by the surrounding plane',()=>{
  const repaired=removeVehicleMound(bumped);
  for(const [e,s] of [[E,S],[E+2,S-1],[E-3,S+2],[E+inner_m-.1,S]])
    assert.ok(Math.abs(repaired(e,s)-slope(e,s))<1e-9,`${e} ${s}`);
});

test('ground at and beyond the outer radius is untouched and the join is continuous',()=>{
  const rough=(e,s)=>slope(e,s)+.1*Math.sin(e)*Math.cos(s);
  const repaired=removeVehicleMound(rough);
  assert.equal(repaired(E+outer_m,S),rough(E+outer_m,S));
  assert.equal(repaired(-40,25),rough(-40,25));
  for(const radius of [inner_m,outer_m])
    assert.ok(Math.abs(repaired(E+radius-1e-6,S)-repaired(E+radius+1e-6,S))<1e-4,`jump at ${radius}`);
});
