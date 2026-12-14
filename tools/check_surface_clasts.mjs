import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../explorer/vendor/three.module.min.js';
import {addSurfaceClasts,surfaceClastAppearance,middleClastAppearance} from '../explorer/surface-clasts.mjs';
import {makeRegolith} from '../explorer/regolith.mjs';

const view=(x=0,z=0,height=.13)=>({x,z,height});
const flat=()=>0;
const make=ground=>{
  const scene=new T.Scene(),terrain={ground,surveyGround:ground};
  const clasts=addSurfaceClasts(scene,terrain);
  const mesh=scene.getObjectByName('illustrative-fine-surface-clasts');
  return {scene,terrain,clasts,mesh};
};
function records(mesh) {
  const values=new Map(), matrix=new T.Matrix4(), colour=new T.Color();
  for(let i=0;i<mesh.count;i++) {
    mesh.getMatrixAt(i,matrix);mesh.getColorAt(i,colour);
    const key=matrix.elements[12]+','+matrix.elements[14];
    values.set(key,[...matrix.elements,colour.r,colour.g,colour.b,mesh.geometry.attributes.clastRadius.getX(i)]);
  }
  return values;
}

test('surface fragments stay world anchored through tile changes and exact camera returns',()=>{
  const {clasts,mesh}=make(flat);
  clasts.prepare(view(-.02,-.02));
  const original=records(mesh), matrices=mesh.instanceMatrix.array.slice();
  const initialVersion=mesh.instanceMatrix.version;
  clasts.prepare(view(-.8,-.4));
  assert.equal(clasts.stats.rebuiltCells,0,'within-cell movement only changes a shader uniform');
  assert.equal(mesh.instanceMatrix.version,initialVersion);
  clasts.prepare(view(.02,.02));
  const moved=records(mesh);
  let retained=0;
  for(const [key,value] of original) if(moved.has(key)) {
    assert.deepEqual(moved.get(key),value,'retained cells must not be reseeded');retained++;
  }
  assert(retained>mesh.count*.7,'most cells overlap a small diagonal camera step');
  assert(clasts.stats.rebuiltCells<clasts.stats.cells/3,'only entering cells rebuild');
  clasts.prepare(view(127.4,-103.7));
  clasts.prepare(view(-.02,-.02));
  assert.deepEqual(mesh.instanceMatrix.array,matrices);
  assert.deepEqual(records(mesh),original);
  clasts.dispose();
});

test('bounded instancing creates finite, sparse, millimetre-scale partly buried geometry',()=>{
  const {scene,clasts,mesh}=make(flat);
  clasts.prepare(view());
  assert.equal(scene.children.length,2,'one draw for the stones and one for their cast shadows');
  assert(mesh.isInstancedMesh);
  assert(clasts.stats.triangles<600000);
  assert.equal(mesh.castShadow,false,'tiny fragments must not acquire unresolved oversized shadow-map shadows');
  assert.equal(mesh.receiveShadow,true);
  for(const attribute of Object.values(mesh.geometry.attributes))
    for(const value of attribute.array) assert(Number.isFinite(value));
  const matrix=new T.Matrix4(),vertex=new T.Vector3(),bounds=new T.Box3();
  let projectedArea=0,large=0;
  for(let i=0;i<mesh.count;i++) {
    mesh.getMatrixAt(i,matrix);bounds.makeEmpty();
    for(let j=0;j<mesh.geometry.attributes.position.count;j++) {
      vertex.fromBufferAttribute(mesh.geometry.attributes.position,j).applyMatrix4(matrix);bounds.expandByPoint(vertex);
    }
    assert(bounds.min.y<0&&bounds.max.y>0,'each fragment intersects its support plane');
    const size=bounds.getSize(new T.Vector3());
    assert(size.length()>0&&size.length()<.07,'no stone exceeds the sampled size range');
    projectedArea+=size.x*size.z;
    if(Math.max(size.x,size.z)>.012) large++;
  }
  assert(projectedArea/clasts.stats.cells<.04,'the fine matrix must dominate visible coverage');
  // (12/4)^-2.11 = 10 % of stones are 12 mm or more under the adopted law.
  assert(large<mesh.count*.12,'centimetre clasts must remain uncommon');
  const resources=[mesh.geometry.uuid,mesh.material.uuid,mesh.instanceMatrix.array];
  for(let n=0;n<12;n++)clasts.prepare(view(n*.53,n*.29));
  assert.equal(mesh.geometry.uuid,resources[0]);assert.equal(mesh.material.uuid,resources[1]);
  assert.equal(mesh.instanceMatrix.array,resources[2],'walking reuses the same instance buffer');
  clasts.prepare(view(4,4,50));
  assert.equal(mesh.visible,false,'aerial views omit the detail draw');
  clasts.prepare(view(4,4,.13));
  assert.equal(mesh.visible,true);
  clasts.dispose();assert.equal(scene.children.length,0);
});

test('fragments intersect sloped ground and reseat after a terrain change without modifying it',()=>{
  let offset=0;
  const ground=(x,z)=>.16*x-.11*z+offset;
  const {terrain,clasts,mesh}=make(ground);
  const originalGround=terrain.ground;
  clasts.prepare(view(-2.2,1.1));
  const matrix=new T.Matrix4(),vertex=new T.Vector3();
  const checkContacts=()=>{
    for(let i=0;i<mesh.count;i+=17) {
      mesh.getMatrixAt(i,matrix);let min=Infinity,max=-Infinity;
      for(let j=0;j<mesh.geometry.attributes.position.count;j++) {
        vertex.fromBufferAttribute(mesh.geometry.attributes.position,j).applyMatrix4(matrix);
        const clearance=vertex.y-ground(vertex.x,vertex.z);min=Math.min(min,clearance);max=Math.max(max,clearance);
      }
      assert(min<0&&max>0,'slope must pass through the fragment, never under a floating body');
    }
  };
  checkContacts();
  const before=records(mesh);
  offset=-.018;
  clasts.prepare(view(-2.2,1.1),{terrainChanged:true});
  checkContacts();
  for(const [key,value] of records(mesh)) {
    const original=before.get(key);
    assert(original);
    assert(Math.abs(value[13]-original[13]-offset)<2e-7,'terrain updates change seating without reseeding');
    for(const index of [0,1,2,4,5,6,8,9,10,12,14,16,17,18,19])
      assert(Math.abs(value[index]-original[index])<2e-7);
  }
  assert.equal(terrain.ground,originalGround);
  assert.equal(terrain.surveyGround,originalGround);
  offset=0;clasts.prepare(view(-2.2,1.1),{terrainChanged:true});
  assert.deepEqual(records(mesh),before,'returning to surveyed terrain restores the same geometry');
  clasts.dispose();
});

test('actual Sandbox relief and historical toggles reseat the same fragments without changing regolith mass',()=>{
  const field=makeRegolith();let enabled=false;
  const ground=(x,z)=>enabled?field.heightAt(x,z,flat):0;
  const {clasts,mesh}=make(ground);
  clasts.prepare(view());const historical=records(mesh);
  field.stamp(.1,.1,.2,1,true);enabled=true;
  const snapshot=()=>[...field.tiles.values()].map(record=>{
    field.hydrate(record);
    return {tx:record.tx,tz:record.tz,mass:record.mass.slice(),height:record.height.slice(),cover:record.cover.slice()};
  });
  const before=snapshot();
  clasts.prepare(view(),{terrainChanged:true});
  const changed=records(mesh);
  assert([...historical].some(([key,value])=>Math.abs(value[13]-changed.get(key)[13])>.001),
    'nearby fragments must follow the actual footprint instead of floating over its old support');
  assert.deepEqual(snapshot(),before,'rendering must not deposit, excavate or repack any material');
  assert.equal(field.count,1);
  enabled=false;clasts.prepare(view(),{terrainChanged:true});
  assert.deepEqual(records(mesh),historical,'historical mode restores surveyed support without moving X/Z locations');
  enabled=true;clasts.prepare(view(),{terrainChanged:true});
  assert.deepEqual(records(mesh),changed,'Sandbox restores its persistent relief');
  clasts.dispose();
});

test('stone numbers follow the adopted size law',()=>{
  const {clasts,mesh}=make(flat);
  clasts.prepare(view());
  const {K,S,DminMm,DmaxMm}=surfaceClastAppearance, radius=mesh.geometry.attributes.clastRadius;
  const perArea=diameter=>K*(diameter**-S-DmaxMm**-S), cells=clasts.stats.cells;
  assert.equal(mesh.count,Math.round(perArea(DminMm))*cells);
  for(const diameter of [6,10]) {
    let count=0;
    for(let i=0;i<mesh.count;i++) if(2000*radius.getX(i)>=diameter) count++;
    assert(Math.abs(count/cells/perArea(diameter)-1)<.1,diameter+' mm: '+count/cells+' per square metre');
  }
  clasts.dispose();
});

test('cast shadows follow the Sun without rebuilding and vanish below the horizon',()=>{
  const {scene,clasts,mesh}=make(flat);
  const shadows=scene.getObjectByName('illustrative-fine-surface-clast-shadows');
  clasts.prepare(view());
  assert.equal(shadows.visible,false,'no shadow before a Sun direction is known');
  const version=mesh.instanceMatrix.version;
  clasts.setSun(.9,.25,.1);
  assert.equal(shadows.visible,true);
  assert(Math.abs(shadows.material.uniforms.clastSun.value.length()-1)<1e-12);
  assert.equal(shadows.instanceMatrix,mesh.instanceMatrix);
  clasts.setSun(.9,-.1,.1);
  assert.equal(shadows.visible,false);
  assert.equal(mesh.instanceMatrix.version,version);
  assert.throws(()=>clasts.setSun(0,0,0),RangeError);
  clasts.dispose();
});

test('camera and viewport updates use continuous uniforms without geometry allocation',()=>{
  const {clasts,mesh}=make(flat), shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <lights_physical_pars_fragment>'};
  mesh.material.onBeforeCompile(shader);
  clasts.setViewport(1600);clasts.prepare(view(0,0,1.65));
  assert.equal(shader.uniforms.clastViewportHeight.value,1600);
  assert.deepEqual(shader.uniforms.clastEye.value.toArray(),[0,1.65,0]);
  const before=mesh.instanceMatrix.version;
  clasts.setViewport(720);clasts.prepare(view(.2,.3,.2));
  assert.equal(shader.uniforms.clastViewportHeight.value,720);
  assert.deepEqual(shader.uniforms.clastEye.value.toArray(),[.2,.2,.3]);
  assert.equal(mesh.instanceMatrix.version,before);
  assert.throws(()=>clasts.setViewport(0),RangeError);
  assert.throws(()=>clasts.prepare(view(NaN,0)),RangeError);
  clasts.dispose();
});

test('a second layer of larger stones carries the same law into the middle distance',()=>{
  const {scene,clasts}=make(flat);
  const middle=addSurfaceClasts(scene,{ground:flat,surveyGround:flat},middleClastAppearance);
  assert.equal(scene.children.length,4);
  const mesh=scene.getObjectByName('illustrative-fine-surface-clasts-middle');
  middle.prepare(view(0,0,1.65));
  const {K,S,DminMm,DmaxMm,cellsAcross,rangeFadeEndM,rangeFadeInStartM}=middleClastAppearance;
  assert.equal(mesh.count,Math.round(K*(DminMm**-S-DmaxMm**-S))*cellsAcross**2);
  assert(cellsAcross*middleClastAppearance.cellM/2>rangeFadeEndM,'the window covers the fade distance');
  assert.equal(rangeFadeInStartM,surfaceClastAppearance.rangeFadeStartM,'fades in as the fine layer fades out');
  const radius=mesh.geometry.attributes.clastRadius;
  for(let i=0;i<mesh.count;i++) assert(2000*radius.getX(i)>=DminMm-1e-3);
  assert(clasts.stats.triangles+middle.stats.triangles<800000);
  middle.dispose();clasts.dispose();assert.equal(scene.children.length,0);
});
