// Exercise real Three.js scene objects and the regolith/track code offline.
// GPU shader compilation and rendered pixels remain the browser smoke check's job.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../explorer/vendor/three.module.min.js';
import {addTracks} from '../explorer/tracks.js';

test('Sandbox deformations, dust and visible/depth masks stay isolated and resume',()=>{
  const scene=new T.Scene();
  const terrain={surveyGround:()=>0,surveyNormal:()=>[0,1,0]};
  const surface=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial());
  scene.add(surface);
  const tracks=addTracks(scene,terrain,surface,1.62);

  const impact=tracks.stamp(0,0,0,1,true);
  assert(impact.airborneKg>0);
  tracks.prepare({x:0,z:0});
  assert.equal(tracks.tick(.02),true);
  const relief=terrain.ground(0,0), count=tracks.count;
  const details=scene.children.filter(child=>child!==surface);
  const dust=details.find(child=>child.isInstancedMesh);
  assert(relief<terrain.surveyGround(0,0));
  assert(count>0 && details.length>1 && dust.count>0);
  assert(details.every(child=>child.visible));

  // Use the library's real shader templates to exercise both compile hooks.
  const shaders=[['standard',surface.material],['depth',surface.customDepthMaterial]].map(([name,material])=>{
    const template=T.ShaderLib[name];
    const shader={uniforms:{},vertexShader:template.vertexShader,fragmentShader:template.fragmentShader};
    material.onBeforeCompile(shader);
    assert.equal(shader.uniforms.experimentEnabled.value,true);
    assert(shader.uniforms.tileMask.value.image.data.some(value=>value!==0));
    return shader;
  });
  const dustBefore={count:dust.count,matrix:Array.from(dust.instanceMatrix.array)};

  tracks.setEnabled(false);
  assert.equal(terrain.ground(0,0),terrain.surveyGround(0,0));
  assert.equal(surface.visible,true);
  assert(details.every(child=>!child.visible));
  assert(shaders.every(shader=>shader.uniforms.experimentEnabled.value===false));
  assert.equal(tracks.prepare({x:100,z:100}),false);
  assert.equal(tracks.tick(100),false);
  assert.equal(tracks.stamp(0,0,0,1,true),null);
  assert.equal(tracks.count,count);
  assert.deepEqual({count:dust.count,matrix:Array.from(dust.instanceMatrix.array)},dustBefore);

  tracks.setEnabled(true);
  tracks.prepare({x:0,z:0});
  assert.equal(terrain.ground(0,0),relief);
  assert.equal(tracks.count,count);
  assert(details.every(child=>child.visible));
  assert(shaders.every(shader=>shader.uniforms.experimentEnabled.value===true));
  assert.equal(tracks.tick(.01),true);
  assert(dust.count>0, 'Dust must resume from its paused age, not advance by the inactive 100 seconds');
  assert.notDeepEqual(Array.from(dust.instanceMatrix.array),dustBefore.matrix);
});
