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
    // v2 explicitly resolves 100 open retainers, two mount-ring planes and
    // recessed faces. Keep a bounded triangle budget for that instanced
    // construction; the unchanged artifacts retain their earlier ceiling.
    const budget=specification.id==='lrrr'&&specification.model_revision==='apollo11-lrrr-construction-v2'?30000:15000;
    assert(triangles>100&&triangles<budget,'equipment triangle budget exceeded');
    const bounds=new T.Box3().setFromObject(model);
    assert(bounds.min.y>=-.025,'flat-ground equipment should not disappear below ground');
    assert(bounds.max.y<3);
    assert(bounds.getSize(new T.Vector3()).length()<4);
  }
});

test('TV camera uses the manual housing outline and terrain-seated tripod feet',()=>{
  const specification=spec('tv-camera');
  const model=createEquipmentModel(specification,{groundOffset:(x,z)=>.08*x-.05*z});
  const body=model.getObjectByName('tv-camera-body').geometry;
  body.computeBoundingBox();
  const size=body.boundingBox.getSize(new T.Vector3());
  near(size.x,6.5*.0254); near(size.y,3.44*.0254); near(size.z,10.62*.0254);
  const positions=body.attributes.position, front=[],back=[];
  for(let i=0;i<positions.count;i++) {
    const p=new T.Vector3().fromBufferAttribute(positions,i);
    if(p.z<0&&p.y<0) front.push(p.x);
    if(p.z>0) back.push(p.y);
  }
  near(Math.max(...front)-Math.min(...front),3.84*.0254);
  near(Math.max(...back)-Math.min(...back),2.84*.0254);
  assert(model.getObjectByName('tv-rear-strap'));
  assert(model.getObjectByName('tv-cable-grip'));
  assert(model.getObjectByName('tv-camera-thermal-top'));
  const lens=model.getObjectByName('tv-camera-lens');
  near(lens.getObjectByName('tv-lens-mount-flange').geometry.parameters.radiusTop*2,1.5*.0254);
  near(specification.geometry.lens_length_m,1.560*.0254);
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
  const shroud=model.getObjectByName('psep-sensor-shroud').geometry.parameters;
  near(shroud.radiusTop*2,11.75*.0254); near(shroud.height,15.25*.0254);
  assert(!model.getObjectByName('psep-seismometer'),'bare sensor must not replace its opaque thermal cover');
  assert.equal(panels.reduce((sum,panel)=>sum+panel.userData.panelCount,0),6);
  assert.equal(panels[0].material.map.userData.cellsPerPanel,420);
  assert.equal(panels[0].material.map.generateMipmaps,true);
  for(const panel of panels) {
    const normal=panel.geometry.attributes.normal;
    assert(normal.getY(0)>0,'solar front must face up and outward');
    assert(Math.sign(normal.getZ(0))===Math.sign(panel.geometry.attributes.position.getZ(0)));
  }
});

test('PSEP antenna retains a source-sized supported tube and launcher, without handling pin',()=>{
  const model=createEquipmentModel(spec('psep'));
  const antenna=model.getObjectByName('psep-axial-helix-antenna');
  const tube=antenna.getObjectByName('psep-antenna-tube').geometry.parameters;
  near(tube.height,23*.0254); near(tube.radiusTop*2,1.5*.0254);
  const plane=antenna.getObjectByName('psep-antenna-ground-plane').geometry.parameters;
  const skirt=antenna.getObjectByName('psep-antenna-skirt').geometry.parameters;
  near(plane.radiusTop*2,5*.0254); near(skirt.height,2*.0254);
  assert(skirt.openEnded);
  assert(!model.getObjectByName('psep-antenna-element'),'four-spoke motif is not an axial helix');
  model.updateMatrixWorld(true);
  const pointing=new T.Vector3(0,1,0).transformDirection(antenna.matrixWorld);
  assert(pointing.x<0&&pointing.y>0); near(pointing.z,0);
  near(Math.acos(pointing.y)*180/Math.PI,spec('psep').geometry.antenna_tilt_deg);
  const names=[];model.traverse(part=>names.push(part.name));
  assert(!names.some(name=>name.includes('handling')||name.includes('non-flight')));
});

test('revised equipment parameters have explicit evidence and exact conversions',()=>{
  const sourceIds=new Set(manifest.sources.map(source=>source.id));
  for(const id of ['tv-camera','psep']) {
    const model=spec(id),covered=new Set();
    for(const entry of model.parameter_evidence) {
      entry.parameters.forEach(name=>covered.add(name));
      entry.source_ids.forEach(source=>assert(sourceIds.has(source)));
      assert(entry.note&&entry.evidence);
      assert.equal(entry.uncertainty,null,'nominal sources supply no as-flown covariance');
    }
    for(const name of Object.keys(model.geometry)) assert(covered.has(name),id+'.'+name);
  }
  near(spec('psep').geometry.base_width_m,27.37*.0254);
  near(spec('psep').geometry.base_depth_m,26.75*.0254);
  near(spec('psep').geometry.base_height_m,6.87*.0254);
});

test('PSEP thermal brim joins the covered sensor and plate before draping to the ground',()=>{
  const specification=spec('psep'),model=createEquipmentModel(specification);
  const hardware=model.getObjectByName('psep-rigid-hardware');
  const shroud=hardware.getObjectByName('psep-sensor-shroud');
  const crownBase=hardware.position.y+shroud.position.y-shroud.geometry.parameters.height/2;
  const plate=hardware.getObjectByName('psep-mounting-plate');
  const plateTop=hardware.position.y+plate.position.y+plate.geometry.parameters.height/2;
  const brim=model.getObjectByName('psep-thermal-blanket').geometry.attributes.position;
  let plateVertices=0,outerVertices=0,adjacentToCrown=0;
  for(let i=0;i<brim.count;i++) {
    const x=brim.getX(i),y=brim.getY(i),z=brim.getZ(i);
    assert(y>0,'brim must not intersect flat terrain');
    if(Math.abs(x)<specification.geometry.base_width_m/2&&Math.abs(z)<specification.geometry.base_depth_m/2) {
      plateVertices++; assert(y>=plateTop,'brim must cover rather than cut through the mounting plate');
      if(Math.hypot(x,z)>specification.geometry.shroud_diameter_m/2&&Math.hypot(x,z)<specification.geometry.shroud_diameter_m*.7) {
        adjacentToCrown++; assert(y>=crownBase&&y<crownBase+.01,'brim must meet the crown base');
      }
    }
    if(Math.abs(x)>specification.geometry.blanket_width_m*.49||Math.abs(z)>specification.geometry.blanket_depth_m*.49) {
      outerVertices++; assert(y<.02,'outer brim must return to the terrain');
    }
  }
  assert(plateVertices>0&&outerVertices>0&&adjacentToCrown>0);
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
  const flagSeen=Date.parse('1969-07-21T03:43:51Z'),easepSeen=Date.parse('1969-07-21T04:38:35Z');
  const cases=[
    [evaStart-1,[],'absent'],[evaStart,[],'unresolved'],
    // Upper bounds from the first photograph showing each object (station time).
    [flagSeen-1,[],'unresolved'],[flagSeen,['flag'],'standing'],
    [easepSeen-1,['flag'],'standing'],[easepSeen,['flag','lrrr','psep'],'standing'],
    [evaEnd-1,['flag','lrrr','psep'],'standing'],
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
