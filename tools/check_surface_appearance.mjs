import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../explorer/vendor/three.module.min.js';
import {packetAppearance,surfaceUV,surfaceRelief} from '../explorer/surface-appearance.mjs';
import {surfaceClastAppearance,middleClastAppearance} from '../explorer/surface-clasts.mjs';
import {addTracks} from '../explorer/tracks.js';
import {soilGrid,material} from '../explorer/regolith.mjs';

test('declared soil detail parameters match the active renderer without claiming measured relief',()=>{
  const record=JSON.parse(readFileSync(new URL('../data/models/surface-detail-v5.json',import.meta.url)));
  assert.deepEqual(record.normal_relief.parameters,surfaceRelief);
  assert.deepEqual(record.fine_fragments.parameters,surfaceClastAppearance);
  assert.deepEqual(record.middle_fragments.parameters,middleClastAppearance);
  assert.equal(record.normal_relief.physical_height_map,null);
  assert(record.normal_relief.physical_height_map_missing_reason);
  assert.equal(record.fine_fragments.casts_individual_shadows,true);
  assert(record.evidence.every(source=>source.supports&&source.limits));
});

test('smaller dust glyphs retain the pre-revision transport-kernel radii',()=>{
  const samples=[0,.25,.5,.75,1], expected=[.021,.021375,.0225,.024375,.027];
  for(let i=0;i<samples.length;i++) {
    const size=packetAppearance(samples[i]);
    assert(Math.abs(size.depositRadiusM-expected[i])<1e-14);
    assert(size.glyphRadiusM>=.00015 && size.glyphRadiusM<=.00050);
  }
  for(const sample of [-.01,1.01,NaN,Infinity]) assert.throws(()=>packetAppearance(sample),RangeError);
});

test('retained lunar crop has its adopted metre scale and shared negative-Z UV convention',()=>{
  assert.deepEqual(surfaceUV(0,0),[0,-0]);
  assert.deepEqual(surfaceUV(.066,-.053),[1,1]);
  assert.deepEqual(surfaceUV(-.066,.053),[-1,-1]);
});

test('actual small dust instances return all carried mass to the soil',()=>{
  const scene=new T.Scene(), flat=()=>0;
  const terrain={ground:flat,surveyGround:flat,surveyNormal:()=>[0,1,0]};
  const surface=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshStandardMaterial());
  const tracks=addTracks(scene,terrain,surface,1.62);
  const impact=tracks.stamp(0,0,0,1);
  const step=soilGrid.tile/soilGrid.divisions, count=2/step;
  const before=new Float64Array(count*count);
  for(let j=0;j<count;j++) for(let i=0;i<count;i++) before[j*count+i]=terrain.ground(i*step-1,j*step-1);
  tracks.tick(.01);
  const dust=scene.children.find(object=>object.isInstancedMesh);
  assert.equal(dust.count,18);
  const matrix=new T.Matrix4(), position=new T.Vector3(), rotation=new T.Quaternion(), scale=new T.Vector3();
  for(let i=0;i<dust.count;i++) {
    dust.getMatrixAt(i,matrix); matrix.decompose(position,rotation,scale);
    assert(scale.x>0 && scale.x<.000626); // Includes the glyph's 1.25 aspect factor.
    assert(scale.y>0 && scale.y<.000401);
    assert(scale.z>0 && scale.z<.000501);
  }
  tracks.tick(2);
  assert.equal(dust.count,0);
  let depositedKg=0;
  for(let j=0;j<count;j++) for(let i=0;i<count;i++) {
    depositedKg+=(terrain.ground(i*step-1,j*step-1)-before[j*count+i])*material.loose*step*step;
  }
  assert(Math.abs(depositedKg-impact.airborneKg)<1e-7,
    `Returned ${depositedKg} kg versus carried ${impact.airborneKg} kg`);
});
