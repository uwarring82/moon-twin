import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../explorer/vendor/three.module.min.js';
import {createEquipmentModel,makeEquipment} from '../explorer/equipment.mjs';
import {artifactStateAt,eagleAscent} from '../explorer/history.mjs';
import {loadTerrain} from '../explorer/terrain.js';

const root=new URL('../',import.meta.url);
const manifest=JSON.parse(readFileSync(new URL('data/models/apollo11-equipment/manifest.json',root)));
const registry=JSON.parse(readFileSync(new URL('data/missions/artifacts.json',root)));
const near=(actual,expected,tolerance=1e-6)=>assert(Math.abs(actual-expected)<tolerance,`${actual} != ${expected}`);
const spec=id=>manifest.models.find(row=>row.id===id);
const flat={ground:()=>0};

test('all equipment constructors produce finite meshes in metre-scale coordinates',()=>{
  for(const specification of manifest.models) {
    const model=createEquipmentModel(specification);
    assert.equal(model.userData.featureId,specification.id);
    assert.equal(model.userData.modelStatus,'approximate-reconstruction');
    model.updateMatrixWorld(true);
    let triangles=0;
    model.traverse(part=>{
      if(!part.isMesh) return;
      for(const field of Object.values(part.geometry.attributes)) for(const value of field.array) assert(Number.isFinite(value));
      const position=part.geometry.attributes.position;
      if(part.geometry.index) for(const index of part.geometry.index.array) assert(index<position.count);
      triangles+=(part.geometry.index?.count||position.count)/3*(part.isInstancedMesh?part.count:1);
    });
    assert(triangles>100&&triangles<15000);
    const bounds=new T.Box3().setFromObject(model);
    assert(bounds.min.y>=-.025,'flat-ground equipment should not disappear below ground');
    assert(bounds.max.y<3);
    assert(bounds.getSize(new T.Vector3()).length()<4);
  }
});

test('TV camera uses flight-design body dimensions and terrain-seated tripod feet',()=>{
  const specification=spec('tv-camera');
  const model=createEquipmentModel(specification,{groundOffset:(x,z)=>.08*x-.05*z});
  const body=model.getObjectByName('tv-camera-body').geometry.parameters;
  near(body.width,.1651); near(body.height,.08636); near(body.depth,.26924);
  for(let leg=0;leg<3;leg++) {
    const foot=model.getObjectByName('tv-tripod-foot-'+leg);
    near(foot.position.y-foot.geometry.parameters.height/2,.08*foot.position.x-.05*foot.position.z);
  }
});

test('Apollo 11 reflector retains 100 correctly sized entrances in a 46 cm panel',()=>{
  const model=createEquipmentModel(spec('lrrr'));
  const apertures=model.getObjectByName('lrrr-corner-cubes');
  assert.equal(apertures.count,100);
  near(apertures.geometry.parameters.radius,.019);
  const panel=model.getObjectByName('lrrr-panel').geometry.parameters;
  near(panel.width,.46); near(panel.depth,.46);
  const matrix=new T.Matrix4(), xs=new Set(), zs=new Set();
  for(let i=0;i<apertures.count;i++) {
    apertures.getMatrixAt(i,matrix); xs.add(matrix.elements[12].toFixed(6)); zs.add(matrix.elements[14].toFixed(6));
    assert(Math.abs(matrix.elements[12])+.019<.23);
    assert(Math.abs(matrix.elements[14])+.019<.23);
  }
  assert.equal(xs.size,10); assert.equal(zs.size,10);
  const panelGroup=model.getObjectByName('lrrr-array-panel');
  model.updateMatrixWorld(true);
  const normal=new T.Vector3(0,1,0).transformDirection(panelGroup.matrixWorld);
  assert(normal.x<0&&normal.y>0);
  near(normal.z,0);
});

test('PSEP panels preserve the published lunar lengths, edge separations and tilt',()=>{
  const model=createEquipmentModel(spec('psep'));
  const panels=[-1,1].map(side=>model.getObjectByName('psep-solar-panel-'+side));
  for(const panel of panels) {
    const position=panel.geometry.attributes.position;
    const p=i=>new T.Vector3().fromBufferAttribute(position,i);
    near(p(1).distanceTo(p(0)),1.866);
    near(p(3).distanceTo(p(0)),.328);
    near(Math.abs(p(3).z)*2,1.463);
    near(Math.abs(p(0).z)*2,1.793);
    assert(p(3).y>p(0).y);
  }
  near(model.userData.panelTiltFromVerticalDeg,30,.3);
  const cylinder=model.getObjectByName('psep-seismometer').geometry.parameters;
  near(cylinder.radiusTop,.115); near(cylinder.height,.29);
});

test('PSEP rigid hardware clears the actual rendered terrain without stretching panels',async()=>{
  const originalFetch=globalThis.fetch;
  let terrain;
  try {
    globalThis.fetch=async url=>new Response(readFileSync(url));
    terrain=await loadTerrain();
  } finally { globalThis.fetch=originalFetch; }
  const equipment=makeEquipment(terrain,registry,manifest),psep=equipment.models.get('psep');
  equipment.group.updateMatrixWorld(true);
  assert(psep.userData.terrainSeatingLiftM>=0);
  const point=new T.Vector3();
  psep.getObjectByName('psep-rigid-hardware').traverse(part=>{
    if(!part.isMesh) return;
    const position=part.geometry.attributes.position;
    for(let i=0;i<position.count;i++) {
      point.fromBufferAttribute(position,i).applyMatrix4(part.matrixWorld);
      assert(point.y-terrain.ground(point.x,point.z)>-1e-7,part.name+' must stay above terrain');
    }
  });
});

test('flag uses static supported cloth and its adopted lean stays west after display yaw',()=>{
  const model=createEquipmentModel(spec('flag'));
  model.updateMatrixWorld(true);
  const mast=model.getObjectByName('flag-pole-and-cloth');
  const up=new T.Vector3(0,1,0).transformDirection(mast.matrixWorld);
  near(up.x,-Math.sin(2*Math.PI/180)); near(up.y,Math.cos(2*Math.PI/180)); near(up.z,0);
  const cloth=model.getObjectByName('flag-static-cloth');
  assert.equal(cloth.userData.animation,'none');
  assert.equal(cloth.material.map.userData.starCount,50);
  assert.equal(cloth.material.map.userData.stripeCount,13);
  near(model.getObjectByName('flag-pole').geometry.parameters.height,2.17);
});

test('mapped positions use east and minus north without changing the source coordinates',()=>{
  const terrain={ground:(x,z)=>.004*x+.003*z};
  const equipment=makeEquipment(terrain,registry,manifest);
  for(const specification of manifest.models) {
    const location=registry.artifacts.find(row=>row.id===specification.artifact_id).position;
    const model=equipment.models.get(specification.id);
    near(model.position.x,location.local_east_m); near(model.position.z,-location.local_north_m);
    near(model.position.y,terrain.ground(model.position.x,model.position.z));
    assert.equal(model.visible,false,'uninitialized historical states must not show equipment');
  }
});

test('known deployments and uncertain flag attitude survive forward and reverse history',()=>{
  const equipment=makeEquipment(flat,registry,manifest);
  const evaStart=Date.parse('1969-07-21T02:39:33Z'),evaEnd=Date.parse('1969-07-21T05:11:13Z');
  const cases=[
    [evaStart-1,[],'absent'],[evaStart,[],'unresolved'],[evaEnd-1,[],'unresolved'],
    [evaEnd,['flag','lrrr','psep','tv-camera'],'standing'],
    [eagleAscent,['lrrr','psep','tv-camera'],'unresolved'],
    [eagleAscent-1,['flag','lrrr','psep','tv-camera'],'standing'],
    [evaStart,[],'unresolved'],[evaStart-1,[],'absent'],
  ];
  for(const [time,ids,flagGeometry] of cases) {
    const result=equipment.update(artifactStateAt(time,registry));
    assert.deepEqual(result.visibleIds,ids); assert.equal(result.flagGeometry,flagGeometry);
    for(const [id,model] of equipment.models) assert.equal(model.visible,ids.includes(id));
    assert.equal(equipment.update(artifactStateAt(time,registry)).changed,false);
  }
  const flag=registry.artifacts.find(row=>row.id===spec('flag').artifact_id);
  assert.equal(flag.states.at(-1).surface_present,true,'unknown post-ascent pose must not imply removal');
});

test('missing history or malformed physical parameters cannot create known equipment',()=>{
  const equipment=makeEquipment(flat,registry,manifest);
  equipment.update(artifactStateAt(Date.parse('1969-07-21T06:00:00Z'),registry));
  assert.deepEqual(equipment.update([]).visibleIds,[]);
  for(const [id,key] of [['tv-camera','tripod_height_m'],['psep','panel_width_m'],['flag','pole_height_m']]) {
    const broken=structuredClone(spec(id)); delete broken.geometry[key];
    assert.throws(()=>createEquipmentModel(broken),RangeError);
  }
  const broken=structuredClone(spec('psep')); broken.geometry.panel_bottom_separation_m=5;
  assert.throws(()=>createEquipmentModel(broken),RangeError);
  const incomplete=structuredClone(manifest); incomplete.models.pop();
  assert.throws(()=>makeEquipment(flat,registry,incomplete),TypeError);
  assert.throws(()=>makeEquipment({ground:()=>NaN},registry,manifest),RangeError);
});
