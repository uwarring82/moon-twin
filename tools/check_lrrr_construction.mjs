// Live v2 construction checks. These are geometry/topology and software
// consistency checks, not a photographic fit or a physical accuracy verdict.
import assert from 'node:assert/strict';
import test,{after} from 'node:test';
import {readFileSync} from 'node:fs';
import * as T from '../explorer/vendor/three.module.min.js';
import {createEquipmentModel,makeEquipment} from '../explorer/equipment.mjs';
import {loadTerrain} from '../explorer/terrain.js';
import {loadArchivedLrrr,HISTORICAL_LRRR_COMMIT,LRRR_MODEL_REVISION,LRRR_CONTRACT_VERSION,
  LRRR_GROUND_PROFILES,releaseModel} from './lrrr_contract.mjs';

const root=new URL('../',import.meta.url),json=path=>JSON.parse(readFileSync(new URL(path,root)));
const manifest=json('data/models/apollo11-equipment/manifest.json'),spec=manifest.models.find(row=>row.id==='lrrr');
const receipt=json('data/models/apollo11-equipment/lrrr-v1-correspondence.json');
const record=json('data/models/apollo11-equipment/lrrr-construction-v2.json');
const archived=await loadArchivedLrrr(HISTORICAL_LRRR_COMMIT,{expectedHashes:receipt.input_sha256});
after(()=>archived.cleanup());
const near=(actual,expected,tolerance=1e-7)=>assert(Number.isFinite(actual)&&Number.isFinite(expected)&&
  Math.abs(actual-expected)<=tolerance,`${actual} != ${expected} (numerical tolerance only)`);
const instanceOrigin=(mesh,index,target=new T.Vector3())=>{
  const matrix=new T.Matrix4();mesh.getMatrixAt(index,matrix);
  return target.set(0,0,0).applyMatrix4(matrix);
};
function visible(part) {
  for(let parent=part;parent;parent=parent.parent) if(!parent.visible) return false;
  const materials=Array.isArray(part.material)?part.material:[part.material];
  return materials.some(material=>material?.visible&&(!material.transparent||material.opacity>0));
}
function firstHit(panel,origin,direction,far=1) {
  const worldOrigin=origin.clone().applyMatrix4(panel.matrixWorld);
  const worldDirection=direction.clone().transformDirection(panel.matrixWorld);
  const ray=new T.Raycaster(worldOrigin,worldDirection,0,far);
  return ray.intersectObject(panel,true).find(hit=>visible(hit.object));
}
function assertLayout(model,oldModel) {
  model.updateMatrixWorld(true);oldModel.updateMatrixWorld(true);
  const panel=model.getObjectByName('lrrr-array-panel'),oldPanel=oldModel.getObjectByName('lrrr-array-panel');
  assert(panel&&oldPanel);
  assert.deepEqual(model.matrix.toArray(),oldModel.matrix.toArray(),'mapped display transform changed');
  assert.deepEqual(panel.matrix.toArray(),oldPanel.matrix.toArray(),'panel position or attitude changed');
  const faces=model.getObjectByName('lrrr-corner-cubes'),oldFaces=oldModel.getObjectByName('lrrr-corner-cubes');
  const mouths=model.getObjectByName('lrrr-retainer-mouths'),walls=model.getObjectByName('lrrr-cavity-walls');
  for(const part of [faces,mouths,walls]) assert(part?.isInstancedMesh&&part.count===100,'all 100 elements need separate face, mouth and cavity wall');
  assert.notEqual(faces.geometry,mouths.geometry);assert.notEqual(faces.geometry,walls.geometry);
  for(let i=0;i<100;i++) {
    const old=instanceOrigin(oldFaces,i),face=instanceOrigin(faces,i),mouth=instanceOrigin(mouths,i),wall=instanceOrigin(walls,i);
    near(face.x,old.x,1e-8);near(face.z,old.z,1e-8);
    for(const point of [mouth,wall]) {near(point.x,face.x,1e-8);near(point.z,face.z,1e-8);}
    assert(mouth.y>face.y,'each optical entrance must be recessed below its separate mouth');
  }
  const body=model.getObjectByName('lrrr-panel');body.geometry.computeBoundingBox();
  const bounds=body.geometry.boundingBox;
  near(bounds.max.x-bounds.min.x,archived.spec.geometry.panel_width_m);
  near(bounds.max.z-bounds.min.z,archived.spec.geometry.panel_depth_m);
}
function assertOpenCavities(model) {
  model.updateMatrixWorld(true);
  const panel=model.getObjectByName('lrrr-array-panel'),faces=model.getObjectByName('lrrr-corner-cubes');
  const mouths=model.getObjectByName('lrrr-retainer-mouths');
  const inner=mouths.geometry.parameters.innerRadius,outer=mouths.geometry.parameters.outerRadius;
  assert(inner>faces.geometry.parameters.radius&&outer>inner,'retainer annulus must surround rather than cover the optical face');
  // Probe inside an angular wedge. An exact shared triangulation seam is
  // numerically ambiguous after world/panel round trips in a CPU ray test.
  const angle=Math.PI/mouths.geometry.parameters.thetaSegments;
  const down=new T.Vector3(0,-1,0),side=new T.Vector3(Math.cos(angle),0,Math.sin(angle));
  for(let i=0;i<100;i++) {
    const face=instanceOrigin(faces,i),mouth=instanceOrigin(mouths,i);
    // Rays exercise the actual triangles, including all instanced transforms.
    // They catch opaque caps that count/parameter checks alone would miss.
    const center=firstHit(panel,new T.Vector3(face.x,mouth.y+.1,face.z),down);
    assert.equal(center?.object.name,'lrrr-corner-cubes','mouth '+i+' is missing or capped before its optical entrance');
    assert.equal(center.instanceId,i);
    near(center.point.clone().applyMatrix4(panel.matrixWorld.clone().invert()).y,face.y);
    const ring=firstHit(panel,new T.Vector3(face.x+side.x*(inner+outer)/2,mouth.y+.1,face.z+side.z*(inner+outer)/2),down);
    assert.equal(ring?.object.name,'lrrr-retainer-mouths','mouth '+i+' has no visible retainer annulus');
    assert.equal(ring.instanceId,i);
    const wall=firstHit(panel,new T.Vector3(face.x,(face.y+mouth.y)/2,face.z),side,inner*1.1);
    assert.equal(wall?.object.name,'lrrr-cavity-walls','mouth '+i+' has no inward-facing wall');
    assert.equal(wall.instanceId,i);
    assert(wall.distance>inner*.95&&wall.distance<inner*1.01,'cavity wall must enclose its mouth');
  }
  // The gaps must remain a face sheet; there must be no accidental open grid.
  const a=instanceOrigin(faces,44),b=instanceOrigin(faces,45),mouth=instanceOrigin(mouths,44);
  const gap=firstHit(panel,new T.Vector3((a.x+b.x)/2,mouth.y+.1,a.z),down);
  assert.equal(gap?.object.name,'lrrr-panel','front face sheet is missing between neighboring mounts');
}
function visitVertices(model,callback) {
  model.updateMatrixWorld(true);
  const modelInverse=model.matrixWorld.clone().invert(),instance=new T.Matrix4(),combined=new T.Matrix4(),point=new T.Vector3();
  model.traverse(part=>{
    if(!part.isMesh) return;
    const positions=part.geometry.attributes.position;
    for(const field of Object.values(part.geometry.attributes)) for(const value of field.array) assert(Number.isFinite(value),'nonfinite '+part.name+' vertex attribute');
    if(part.geometry.index) for(const index of part.geometry.index.array) assert(index<positions.count,'invalid '+part.name+' vertex index');
    if(part.isInstancedMesh) for(const value of part.instanceMatrix.array) assert(Number.isFinite(value),'nonfinite instance transform');
    for(let i=0;i<(part.isInstancedMesh?part.count:1);i++) {
      if(part.isInstancedMesh) part.getMatrixAt(i,instance);else instance.identity();
      combined.multiplyMatrices(part.matrixWorld,instance).premultiply(modelInverse);
      for(let j=0;j<positions.count;j++) callback(part,point.fromBufferAttribute(positions,j).applyMatrix4(combined),j,i);
    }
  });
}
function assertGroundAssembly(model,ground) {
  const feet=new Map();
  visitVertices(model,(part,point)=>{
    const clearance=point.y-ground(point.x,point.z);
    assert(clearance>=-1e-7,part.name+' penetrates the terrain');
    if(part.name==='lrrr-foot') feet.set(part,Math.min(feet.get(part)??Infinity,clearance));
  });
  assert.equal(feet.size,4,'four adopted foot contacts are retained');
  for(const clearance of feet.values()) near(clearance,0,1e-7);
}
function assertCoveredStructure(model) {
  model.updateMatrixWorld(true);
  const panel=model.getObjectByName('lrrr-array-panel'),g=spec.geometry;
  const back=g.panel_thickness_m/2-g.web_depth_m,mid=g.panel_thickness_m/2-g.web_depth_m/2;
  for(const [axis,name] of [['x','lrrr-side-insulation'],['z','lrrr-end-insulation']])
    for(const sign of [-1,1]) for(const height of [mid,mid+.01,mid-.01])
      for(const lateral of [0,3*g.panel_width_m/(g.columns+1)]) {
        const origin=new T.Vector3(0,height,0),direction=new T.Vector3();
        origin[axis]=sign*.4;origin[axis==='x'?'z':'x']=lateral;direction[axis]=-sign;
        assert.equal(firstHit(panel,origin,direction)?.object.name,name,'internal webs must remain behind the side insulation');
      }
  const underside=firstHit(panel,new T.Vector3(0,back-.1,0),new T.Vector3(0,1,0));
  assert.equal(underside?.object.name,'lrrr-back-insulation','internal webs must remain behind the back insulation');
}
function assertSupportConnections(model) {
  model.updateMatrixWorld(true);
  const supports=[],feet=[],pads=[],modelInverse=model.matrixWorld.clone().invert();
  model.traverse(part=>{
    if(part.name==='lrrr-support') supports.push(part);
    if(part.name==='lrrr-foot') feet.push(part);
    if(part.name==='lrrr-rear-mount-pad') pads.push(part);
  });
  assert.equal(supports.length,4);assert.equal(pads.length,4);assert.equal(feet.length,4);
  const up=new T.Vector3(0,1,0).transformDirection(model.matrixWorld);
  for(const support of supports) {
    const vertices=support.geometry.attributes.position,half=support.geometry.parameters.height/2;
    let connectedFoot=false,connectedPad=false;
    for(let i=0;i<vertices.count;i++) {
      const local=new T.Vector3().fromBufferAttribute(vertices,i),world=local.clone().applyMatrix4(support.matrixWorld);
      if(Math.abs(local.y-half)<1e-7) for(const pad of pads) {
        pad.geometry.computeBoundingBox();
        const padPoint=world.clone().applyMatrix4(pad.matrixWorld.clone().invert());
        if(pad.geometry.boundingBox.clone().expandByScalar(1e-7).containsPoint(padPoint)) connectedPad=true;
      }
      if(Math.abs(local.y+half)<1e-7) for(const foot of feet) {
        const ray=new T.Raycaster(world.clone().addScaledVector(up,.1),up.clone().negate(),0,.2);
        const hit=ray.intersectObject(foot,false)[0];
        if(!hit) continue;
        const belowTop=hit.point.clone().sub(world).dot(up);
        if(belowTop>=-1e-7&&belowTop<=foot.geometry.parameters.height+1e-7) connectedFoot=true;
      }
    }
    assert(connectedFoot,'support cylinder is disconnected from every foot');
    assert(connectedPad,'support cylinder is disconnected from every rear mount pad');
    // The panel-side end must reach the adopted rear mounting surface, rather
    // than merely intersecting an unrelated face elsewhere in the assembly.
    const end=new T.Vector3(0,half,0).applyMatrix4(support.matrixWorld).applyMatrix4(modelInverse);
    assert(end.y>0,'support must attach above terrain');
  }
}
function assertRevisionRecord(data) {
  assert.equal(data.model_revision,LRRR_MODEL_REVISION);assert.equal(data.id,spec.model_revision);
  assert.equal(data.baseline.commit,HISTORICAL_LRRR_COMMIT);
  assert.equal(data.verification_contract.version,LRRR_CONTRACT_VERSION);
  assert.equal(data.verification_contract.historical_correspondence,'data/models/apollo11-equipment/lrrr-v1-correspondence.json');
  assert.equal(data.verification_contract.archival_reproduction,'tools/reproduce_frozen_photographic.mjs');
  assert.equal(data.verification_contract.live_construction_checks,'tools/check_lrrr_construction.mjs');
  const registry=json(data.source_registry),sourceIds=new Set(manifest.sources.map(row=>row.id));
  for(const review of data.source_reviews) {
    const source=registry.documents.find(row=>row.id===review.document_id);
    assert(source&&source.source_id===review.source_id,'unbound construction source');
    for(const [recordKey,registryKey] of [['scan_sha256','sha256'],['scan_size_bytes','size_bytes'],['scan_pdf_pages','pdf_pages']])
      assert.equal(review[recordKey],source.scan[registryKey],'construction source identity changed');
    assert.deepEqual(review.applicability,source.applicability,'construction source applicability changed');
    for(const locator of review.locators) {
      assert.deepEqual(locator,source.inspection.locators.find(row=>row.id===locator.id),'unbound construction locator');
      assert(review.visually_inspected_pdf_pages.includes(locator.pdf_page),'construction locator not reinspected');
    }
  }
  const nominal=new Map([['panel_width_m',.46],['panel_depth_m',.46],['cube_diameter_m',.038],
    ['rows',10],['columns',10],['diaphragm_thickness_m',.05*.0254]]);
  const parameters=new Map(data.parameters.map(row=>[row.name,row]));
  assert.equal(parameters.size,data.parameters.length,'duplicate construction parameter');
  assert.deepEqual([...parameters.keys()].sort(),Object.keys(spec.geometry).sort(),'missing/extra construction parameter');
  for(const [name,parameter] of parameters) {
    assert.equal(parameter.rendering_value,spec.geometry[name],'recorded rendering value differs from live specification');
    assert.equal(parameter.unit,name.endsWith('_m')?'m':name.endsWith('_deg')?'degree':'count');
    assert(parameter.scope&&parameter.rendering_status&&parameter.source_locators,'parameter evidence boundary required');
    assert.equal(parameter.implementation,data.implementation);
    assert.equal(parameter.verification,data.verification_contract.live_construction_checks);
    assert(parameter.source_ids.every(source=>sourceIds.has(source)),'unregistered parameter source');
    assert.equal(parameter.physical.uncertainty,null,'nominal/unknown inputs have no measured covariance');
    if(nominal.has(name)) near(parameter.physical.value,nominal.get(name),1e-15);
    else assert.equal(parameter.physical.value,null,'unknown physical value must remain null: '+name);
  }
  for(const constraint of data.unapplied_nominal_constraints) {
    near(constraint.nominal_si_value,constraint.source_value*.0254,1e-15);
    assert.equal(constraint.si_unit,'m');assert.equal(constraint.uncertainty,null);
    assert(sourceIds.has(constraint.source_id)&&constraint.locator&&constraint.reason);
    assert.notEqual(constraint.nominal_si_value,constraint.rendering_value,'unapplied source constraint must not be relabeled as adopted');
  }
  const constraints=new Map(data.unapplied_nominal_constraints.map(row=>[row.quantity,row]));
  near(constraints.get('structural-web-depth').rendering_value,spec.geometry.web_depth_m);
  near(constraints.get('structural-web-spacing').rendering_value,2*spec.geometry.panel_width_m/(spec.geometry.columns+1));
  for(const dimension of data.derived_display_dimensions) {
    assert.equal(dimension.unit,'m');assert.equal(dimension.physical_value,null);assert.equal(dimension.uncertainty,null);
  }
}

test('live reflector v2 preserves every nominal planar center, outline and panel transform',()=>{
  assert.equal(spec.model_revision,LRRR_MODEL_REVISION);
  for(const key of ['panel_width_m','panel_depth_m','rows','columns','cube_diameter_m','panel_tilt_deg','lower_edge_height_m','base_width_m','base_depth_m'])
    assert.equal(spec.geometry[key],archived.spec.geometry[key],'undeclared invariant changed: '+key);
  assert.deepEqual(spec.placement,archived.spec.placement);
  for(const [,groundOffset] of LRRR_GROUND_PROFILES) {
    const model=createEquipmentModel(spec,{groundOffset}),oldModel=archived.equipment.createEquipmentModel(archived.spec,{groundOffset});
    try {assert.equal(model.userData.modelRevision,LRRR_MODEL_REVISION);assertLayout(model,oldModel);}
    finally {releaseModel(model);releaseModel(oldModel);}
  }
});

test('construction record binds source identities and keeps chosen dimensions separate from unknown physical values',()=>{
  assertRevisionRecord(record);
  const model=createEquipmentModel(spec),dimension=id=>record.derived_display_dimensions.find(row=>row.quantity===id).value;
  try {
    near(dimension('front-surface-y'),model.getObjectByName('lrrr-panel').position.y);
    near(dimension('optical-entrance-y'),instanceOrigin(model.getObjectByName('lrrr-corner-cubes'),0).y);
    const back=model.getObjectByName('lrrr-back-insulation'),diaphragm=model.getObjectByName('lrrr-midplane-diaphragm');
    near(dimension('back-cover-y'),back.position.y);
    near(dimension('well-mouth-to-floor'),instanceOrigin(model.getObjectByName('lrrr-retainer-mouths'),0).y-
      diaphragm.position.y-diaphragm.geometry.parameters.height/2);
    const pad=model.getObjectByName('lrrr-rear-mount-pad'),foot=model.getObjectByName('lrrr-foot');
    near(dimension('rear-mount-pad-depth'),pad.geometry.parameters.height);
    near(dimension('rear-mount-pad-centroid-offset'),back.position.y-pad.position.y);
    for(const [i,key] of ['width','height'].entries()) near(dimension('four-foot-side-and-height')[i],foot.geometry.parameters[key]);
    for(const [key,name] of [['thermal_cover','lrrr-back-insulation'],['aluminium','lrrr-panel'],['cavity_wall','lrrr-cavity-walls'],
      ['mount_rings','lrrr-upper-mount-rings'],['optical_entrance_proxy','lrrr-corner-cubes']]) {
      const declaration=record.material_choices[key],actual=model.getObjectByName(name).material;
      assert.equal('#'+actual.color.getHexString(),declaration.color);near(actual.roughness,declaration.roughness);near(actual.metalness,declaration.metalness);
    }
  } finally {releaseModel(model);}
  for(const corrupt of [data=>{data.parameters.find(row=>row.name==='mouth_diameter_m').physical.value=.039;},
    data=>{data.source_reviews[0].scan_sha256='0'.repeat(64);},data=>{data.parameters.pop();}]) {
    const changed=structuredClone(record);corrupt(changed);
    assert.throws(()=>assertRevisionRecord(changed),/unknown physical value|source identity|construction parameter/);
  }
});

test('all 100 live cavities expose separate recessed optics, visible mouths and inward walls',()=>{
  const model=createEquipmentModel(spec);
  try {assertOpenCavities(model);} finally {releaseModel(model);}
});

test('live reflector triangles and contacts are finite and above flat and uneven terrain',()=>{
  for(const [,groundOffset] of LRRR_GROUND_PROFILES) {
    const model=createEquipmentModel(spec,{groundOffset});
    try {assertGroundAssembly(model,groundOffset);assertSupportConnections(model);assertCoveredStructure(model);} finally {releaseModel(model);}
  }
});

test('live reflector also clears the actual mapped explorer terrain',async()=>{
  const originalFetch=globalThis.fetch;let terrain;
  try {globalThis.fetch=async url=>new Response(readFileSync(url));terrain=await loadTerrain();}
  finally {globalThis.fetch=originalFetch;}
  const equipment=makeEquipment(terrain,json('data/missions/artifacts.json'),manifest),model=equipment.models.get('lrrr');
  equipment.group.updateMatrixWorld(true);
  const point=new T.Vector3(),localToWorld=model.matrixWorld;
  try {
    assertGroundAssembly(model,(x,z)=>{
      point.set(x,0,z).applyMatrix4(localToWorld);
      return terrain.ground(point.x,point.z)-model.position.y;
    });
    assertSupportConnections(model);
  } finally {for(const part of equipment.models.values()) releaseModel(part);}
});

test('construction checks reject an accidental cap, shifted center, raised optic and floating foot',()=>{
  const oldModel=archived.equipment.createEquipmentModel(archived.spec);
  const badCenter=createEquipmentModel(spec),capped=createEquipmentModel(spec),raised=createEquipmentModel(spec),floating=createEquipmentModel(spec);
  try {
    badCenter.getObjectByName('lrrr-corner-cubes').instanceMatrix.array[12]+=.002;
    assert.throws(()=>assertLayout(badCenter,oldModel),/numerical tolerance/);
    const panel=capped.getObjectByName('lrrr-array-panel'),mouth=instanceOrigin(capped.getObjectByName('lrrr-retainer-mouths'),0);
    const cap=new T.Mesh(new T.CircleGeometry(.01,16),new T.MeshBasicMaterial());
    cap.name='fictional-accidental-cap';cap.rotation.x=-Math.PI/2;cap.position.copy(mouth);panel.add(cap);
    assert.throws(()=>assertOpenCavities(capped),/capped/);
    const faces=raised.getObjectByName('lrrr-corner-cubes'),matrix=new T.Matrix4();
    faces.getMatrixAt(0,matrix);matrix.elements[13]+=.04;faces.setMatrixAt(0,matrix);
    assert.throws(()=>assertLayout(raised,oldModel),/recessed/);
    floating.getObjectByName('lrrr-foot').position.y+=.01;
    assert.throws(()=>assertGroundAssembly(floating,()=>0),/numerical tolerance/);
  } finally {for(const model of [oldModel,badCenter,capped,raised,floating]) releaseModel(model);}
});

test('construction rejects overlapping mounts, covered optics and unsupported contract revisions',()=>{
  const corruptions=[
    changed=>{changed.model_revision='apollo11-lrrr-v1';},
    changed=>{changed.geometry.mouth_diameter_m=changed.geometry.cube_diameter_m*.99;},
    changed=>{changed.geometry.retainer_outer_diameter_m=.1;},
    changed=>{changed.geometry.optical_recess_m=changed.geometry.web_depth_m;},
    changed=>{changed.geometry.radial_segments=7;},
    changed=>{changed.geometry.web_thickness_m=NaN;},
  ];
  for(const corrupt of corruptions) {
    const changed=structuredClone(spec);corrupt(changed);
    assert.throws(()=>createEquipmentModel(changed),RangeError);
  }
  const detached=createEquipmentModel(spec),uncovered=createEquipmentModel(spec);
  try {
    detached.getObjectByName('lrrr-support').position.y+=.03;
    assert.throws(()=>assertSupportConnections(detached),/disconnected/);
    uncovered.getObjectByName('lrrr-back-insulation').visible=false;
    assert.throws(()=>assertCoveredStructure(uncovered),/back insulation/);
  } finally {releaseModel(detached);releaseModel(uncovered);}
});

test('historical source loading fails closed on a changed digest or non-immutable revision',async()=>{
  await assert.rejects(loadArchivedLrrr(HISTORICAL_LRRR_COMMIT,{expectedHashes:{'explorer/equipment.mjs':'0'.repeat(64)}}),/source hash mismatch/);
  await assert.rejects(loadArchivedLrrr('main'),/immutable/);
});
