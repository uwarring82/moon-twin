import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import * as T from '../explorer/vendor/three.module.min.js';
import {createEquipmentModel as createLiveEquipmentModel} from '../explorer/equipment.mjs';
import {fitPlanarHomography,projectPlanarPoint,evaluatePlanarLandmarks} from '../benchmarks/photographic.mjs';
import {run} from '../benchmarks/run.mjs';
import {reproduceFrozenPhotographic,reflectorFingerprint,requirePreservedPhotographicInputs,PHOTOGRAPHIC_SOURCE_COMMIT} from './reproduce_frozen_photographic.mjs';
import {loadArchivedLrrr} from './lrrr_contract.mjs';

// The v1 operator is frozen. Its synthetic/software tests execute its exact
// archived constructor, rather than relabeling live v2 optics as v1 raised discs.
const archived=await loadArchivedLrrr(PHOTOGRAPHIC_SOURCE_COMMIT,{photographicCase:true,
  expectedHashes:JSON.parse(readFileSync(new URL('../benchmarks/results/2026-12-12-apollo11-photo.json',import.meta.url))).sha256});
after(()=>archived.cleanup());
const {createEquipmentModel}=archived.equipment;
const {extractProductionLrrrLayout,extractLrrrLayoutFromModel}=archived.layout;
const {runPhotographicCase,jpegDimensions}=archived.photographic;

const truth=[[1800,120,800],[100,1300,500],[.25,-.1,1]];
const corners=[[0,0],[1,0],[1,1],[0,1]];
const exact=(matrix,[x,y])=>{
  const denominator=matrix[2][0]*x+matrix[2][1]*y+matrix[2][2];
  return [(matrix[0][0]*x+matrix[0][1]*y+matrix[0][2])/denominator,(matrix[1][0]*x+matrix[1][1]*y+matrix[1][2])/denominator];
};
const near=(actual,expected,tolerance=1e-7)=>assert(Math.abs(actual-expected)<tolerance,`${actual} != ${expected}`);
const controls=(matrix=truth,points=corners)=>points.map((point,i)=>({id:'control-'+i,model_uv:point,image_px:exact(matrix,point)}));

test('normalized homography recovers an independently specified synthetic projective map',()=>{
  const fitted=fitPlanarHomography(controls());
  for(let i=0;i<3;i++) for(let j=0;j<3;j++) near(fitted.matrix[i][j],truth[i][j]);
  for(const point of [[.23,.81],[.75,.31],[.5,.5]]) {
    const prediction=projectPlanarPoint(fitted.matrix,point),expected=exact(truth,point);
    near(prediction[0],expected[0]);near(prediction[1],expected[1]);
  }
  assert(fitted.calibration.rms_px<1e-8);
  assert.equal(fitted.diagnostics.rank,8);
  assert.equal(fitted.diagnostics.algebraic_degrees_of_freedom,0);
  assert.equal(fitted.diagnostics.covariance,null);
  assert.match(fitted.diagnostics.calibration_note,/not validation/);
});

test('coordinate normalization handles large image offsets and matrix gauge changes',()=>{
  const offset=1e8;
  const translated=controls().map(row=>({...row,image_px:[row.image_px[0]+offset,row.image_px[1]-offset]}));
  const fitted=fitPlanarHomography(translated),point=[.43,.67],expected=exact(truth,point);
  const projected=projectPlanarPoint(fitted.matrix,point);
  near(projected[0],expected[0]+offset,1e-5);near(projected[1],expected[1]-offset,1e-5);
  const scaled=truth.map(row=>row.map(value=>value*1e-80));
  const gauge=projectPlanarPoint(scaled,point);
  near(gauge[0],expected[0]);near(gauge[1],expected[1]);
});

test('extra calibration observations are fitted jointly and keep their calibration residuals',()=>{
  const points=[...corners,[.2,.3],[.7,.3],[.3,.8],[.8,.7]];
  const observations=controls(truth,points);
  observations[5].image_px[0]+=2;observations[6].image_px[1]-=1;
  const fitted=fitPlanarHomography(observations);
  assert(fitted.calibration.rms_px>0.1&&fitted.calibration.rms_px<2);
  assert.equal(fitted.calibration.measured_count,8);
  assert.equal(fitted.diagnostics.algebraic_degrees_of_freedom,8);
});

test('held-out residuals do not refit registration and use the declared image-diagonal normalization',()=>{
  const fitted=fitPlanarHomography(controls()),before=structuredClone(fitted.matrix);
  const p1=[.2,.3],p2=[.75,.8],o1=exact(truth,p1),o2=exact(truth,p2);
  const result=evaluatePlanarLandmarks(fitted.matrix,[
    {id:'check-a',model_uv:p1,image_px:[o1[0]+3,o1[1]-4]},
    {id:'check-b',model_uv:p2,image_px:o2},
  ]);
  near(result.rows[0].residual_px[0],-3);near(result.rows[0].residual_px[1],4);
  near(result.rows[0].error_px,5);near(result.rms_px,Math.sqrt(12.5));near(result.max_px,5);
  const a=exact(truth,[0,0]),b=exact(truth,[1,1]),c=exact(truth,[0,1]),d=exact(truth,[1,0]);
  const diagonal=(Math.hypot(a[0]-b[0],a[1]-b[1])+Math.hypot(c[0]-d[0],c[1]-d[1]))/2;
  near(result.normalization_length_px,diagonal);
  near(result.rms_panel_fraction,Math.sqrt(12.5)/diagonal);
  near(result.max_panel_fraction,5/diagonal);
  assert.deepEqual(fitted.matrix,before);
  assert.equal(result.uncertainty_px,null);
});

test('missing checks preserve coverage and cannot masquerade as zero residuals',()=>{
  const fitted=fitPlanarHomography(controls());
  const result=evaluatePlanarLandmarks(fitted.matrix,[
    {id:'unseen-a',model_uv:[.3,.4],image_px:null,missing_reason:'Occluded in the retained image.'},
    {id:'unseen-b',model_uv:[.7,.9],image_px:null,missing_reason:'No unambiguous centre can be picked.'},
  ]);
  assert.equal(result.expected_count,2);assert.equal(result.measured_count,0);
  assert.deepEqual(result.missing_ids,['unseen-a','unseen-b']);
  for(const field of ['rms_px','max_px','mean_residual_px','rms_panel_fraction','max_panel_fraction']) assert.equal(result[field],null);
  assert.throws(()=>evaluatePlanarLandmarks(fitted.matrix,[{id:'bad',model_uv:[.2,.3],image_px:null}]),TypeError);
});

test('duplicate, collinear, nearly collinear and incomplete controls are rejected',()=>{
  assert.throws(()=>fitPlanarHomography(controls().slice(0,3)),RangeError);
  const duplicate=controls();duplicate[3].model_uv=[...duplicate[2].model_uv];
  assert.throws(()=>fitPlanarHomography(duplicate),RangeError);
  assert.throws(()=>fitPlanarHomography(controls(truth,[[0,0],[1,0],[2,0],[3,0]])),RangeError);
  const flat=controls().map((row,i)=>({...row,image_px:[i,i+1e-11*(i%2)]}));
  assert.throws(()=>fitPlanarHomography(flat),RangeError);
  const malformed=controls();malformed[0].image_px=[0,NaN];
  assert.throws(()=>fitPlanarHomography(malformed),TypeError);
  const duplicateId=controls();duplicateId[1].id=duplicateId[0].id;
  assert.throws(()=>fitPlanarHomography(duplicateId),TypeError);
});

test('projection and panel diagnostics reject a horizon crossing the modeled panel',()=>{
  const crossing=[[100,0,0],[0,100,0],[1,0,-.5]];
  assert.throws(()=>projectPlanarPoint(crossing,[.5,.3]),RangeError);
  assert.throws(()=>evaluatePlanarLandmarks(crossing,[]),RangeError);
  assert.throws(()=>projectPlanarPoint([[0,0,0],[0,0,0],[0,0,0]],[0,0]),RangeError);
  assert.throws(()=>projectPlanarPoint([[1,0,0],[0,0,0],[0,0,1]],[.2,.3]),RangeError);
  const crossed=controls();[crossed[2].image_px,crossed[3].image_px]=[crossed[3].image_px,crossed[2].image_px];
  assert.throws(()=>fitPlanarHomography(crossed),RangeError);
});

const modelManifest=JSON.parse(readFileSync(new URL('../data/models/apollo11-equipment/manifest.json',import.meta.url)));
const liveModelSpec=modelManifest.models.find(row=>row.id==='lrrr'),modelSpec=archived.spec;

test('three panel corners and a declared interior production control determine registration',()=>{
  const layout=extractProductionLrrrLayout(modelSpec);
  const selected=[...layout.panel_corners.filter(row=>row.id!=='panel-u0-v0'),layout.features.find(row=>row.id==='r4-c2')];
  const observations=selected.map(row=>({id:row.id,model_uv:row.model_uv,image_px:exact(truth,row.model_uv)}));
  const fitted=fitPlanarHomography(observations);
  for(const point of [[0,0],[.5,.5],[.9,.9]]) {
    const prediction=projectPlanarPoint(fitted.matrix,point),expected=exact(truth,point);
    near(prediction[0],expected[0]);near(prediction[1],expected[1]);
  }
  assert.equal(fitted.calibration.measured_count,4);
  assert.equal(fitted.diagnostics.algebraic_degrees_of_freedom,0);
});

test('archived v1 production adapter extracts all rendered centres and exposes the dropped height',()=>{
  const layout=extractProductionLrrrLayout(modelSpec);
  assert.equal(layout.aperture_count,100);assert.equal(layout.features.length,100);
  assert.deepEqual(layout.panel_corners.map(row=>row.id),['panel-u0-v0','panel-u1-v0','panel-u1-v1','panel-u0-v1']);
  assert.deepEqual(layout.panel_corners.map(row=>row.model_uv),corners);
  near(layout.panel_dimensions_m.width,.46);near(layout.panel_dimensions_m.depth,.46);
  for(const feature of layout.features) {
    assert(feature.model_uv.every(value=>value>0&&value<1));
    assert(feature.aperture_plane_offset_m>0,'the flattened raised apertures must remain visible in the diagnostic metadata');
  }
  assert.match(layout.projection_note,/cannot establish panel dimensions/);
});

test('archived v1 adapter responds to an actual renderer instance change instead of copying a pitch formula',()=>{
  const model=createEquipmentModel(modelSpec),before=extractLrrrLayoutFromModel(model,modelSpec);
  const apertures=model.getObjectByName('lrrr-corner-cubes'),matrix=new T.Matrix4();
  apertures.getMatrixAt(44,matrix);matrix.elements[12]+=.01;apertures.setMatrixAt(44,matrix);
  const after=extractLrrrLayoutFromModel(model,modelSpec);
  near(after.features[44].model_uv[0]-before.features[44].model_uv[0],.01/before.panel_dimensions_m.width,1e-7);
  near(after.features[44].model_uv[1],before.features[44].model_uv[1]);
  assert.deepEqual(after.features[43],before.features[43]);
});

const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
function syntheticFixture() {
  const root=mkdtempSync(join(tmpdir(),'moon-photo-test-'));
  const write=(path,data)=>{const target=join(root,path);mkdirSync(dirname(target),{recursive:true});writeFileSync(target,data);};
  const writeJson=(path,value)=>write(path,JSON.stringify(value,null,2)+'\n');
  const photoFolder='benchmarks/fixtures/synthetic-photo';
  // A tiny synthetic JPEG frame header suffices to test metadata integrity;
  // no real mission image or retained annotation is read by these tests.
  const jpeg=Buffer.from([0xff,0xd8,0xff,0xc0,0x00,0x11,0x08,0x11,0xf8,0x11,0x30,0x03,
    0x01,0x11,0x00,0x02,0x11,0x00,0x03,0x11,0x00,0xff,0xd9]);
  const pdf=Buffer.from('%PDF-1.4\n%%EOF\n');
  write(photoFolder+'/raw/synthetic.jpg',jpeg);write(photoFolder+'/raw/synthetic.pdf',pdf);
  const manifest={schema_version:'1.0.0',images:[{id:'synthetic-frame',path:'raw/synthetic.jpg',media_type:'image/jpeg',
    width_px:4400,height_px:4600,bytes:jpeg.length,sha256:digest(jpeg),benchmark_role:'planar-case-image'}],
    documents:[{id:'synthetic-document',path:'raw/synthetic.pdf',media_type:'application/pdf',bytes:pdf.length,sha256:digest(pdf)}]};
  writeJson(photoFolder+'/manifest.json',manifest);
  const production={};
  for(const path of ['explorer/equipment.mjs','data/models/apollo11-equipment/manifest.json']) {
    const bytes=archived.files.get(path);write(path,bytes);production[path]=digest(bytes);
  }
  const layout=extractProductionLrrrLayout(modelSpec),calibration=[...layout.panel_corners.filter(row=>row.id!=='panel-u0-v0'),layout.features.find(row=>row.id==='r4-c2')];
  const checkFeatures=[0,4,5,9].flatMap(row=>[0,4,5,9].map(column=>({id:`r${row}-c${column}`,row,column})));
  const fixture={schema_version:'0.2.0',case_id:'B008',title:'Synthetic test only',adapter:'observational-planar-diagnostic',protocol_revision:'2',
    manifest:photoFolder+'/manifest.json',annotations:photoFolder+'/annotations.json',protocol:'docs/synthetic-protocol.md',
    source_image_id:'synthetic-frame',source_image_sha256:digest(jpeg),criteria:{tolerance_px:null,physical_accuracy_status:'indeterminate'},
    production_model:{feature_id:'lrrr',artifact_id:'apollo11-lrrr',parameters_changed:false,sha256:production},
    pixel_convention:{image_size_px:[4400,4600]},calibration:{expected_count:4},check_selection:{expected_count:16},
    unusable_calibration_features:[{id:'panel-u0-v0',model_uv:[0,0],image_px:null,missing_reason:'Synthetic obscured corner.'}],
    calibration_controls:calibration.map(row=>row.row===undefined?{id:row.id,model_uv:row.model_uv}:{id:row.id,model_feature_id:row.id,row:row.row,column:row.column}),
    check_features:checkFeatures,uncertainty:{combined_standard_uncertainty_px:null}};
  writeJson('benchmarks/cases/B008.json',fixture);write(fixture.protocol,'Synthetic protocol, frozen before synthetic coordinates.\n');
  const byId=new Map([...layout.panel_corners,...layout.features].map(row=>[row.id,row]));
  const annotations={image_id:'synthetic-frame',image_sha256:digest(jpeg),image_width_px:4400,image_height_px:4600,
    protocol_checkpoint:{revision:'2',commit:'1'.repeat(40),case_sha256:digest(readFileSync(join(root,'benchmarks/cases/B008.json'))),
      protocol_sha256:digest(readFileSync(join(root,fixture.protocol)))},
    points:[...[...calibration,...checkFeatures.map(row=>byId.get(row.id))].map(row=>({id:row.id,image_px:exact(truth,row.model_uv),picking_uncertainty_px:null,note:'Synthetic point.'})),
      {id:'panel-u0-v0',image_px:null,picking_uncertainty_px:null,missing_reason:'Synthetic obscured corner.'}]};
  writeJson(fixture.annotations,annotations);
  return {root,fixture,annotations,manifest,write,writeJson,cleanup:()=>rmSync(root,{recursive:true,force:true})};
}

test('offline case verifies its frozen inputs while every scientific verdict stays indeterminate',()=>{
  const testFixture=syntheticFixture();
  try {
    const report=runPhotographicCase(testFixture.fixture,null,{repositoryRoot:testFixture.root});
    assert.equal(report.integrity.status,'valid');assert.equal(report.status,'indeterminate');
    assert.deepEqual(report.counts,{pass:0,fail:0,indeterminate:16});
    assert.equal(report.calibration.measured_count,4);assert.equal(report.checks.measured_count,16);
    assert(report.checks.rms_px<1e-6);assert.equal(report.results.length,16);
    assert(report.results.every(row=>row.status==='indeterminate'));
    assert.equal(report.source_image.width_px,4400);assert.equal(report.layout.aperture_count,100);
    for(const path of ['benchmarks/photographic-case.mjs','benchmarks/photographic.mjs','benchmarks/photographic-layout.mjs',
      'explorer/equipment.mjs','explorer/vendor/three.module.min.js','data/models/apollo11-equipment/manifest.json',
      testFixture.fixture.protocol,testFixture.fixture.annotations,testFixture.fixture.manifest]) assert.match(report.sha256[path],/^[0-9a-f]{64}$/);
  } finally { testFixture.cleanup(); }
});

test('missing calibration yields no numerical comparison and missing checks retain their inventory',()=>{
  const testFixture=syntheticFixture();
  try {
    const first=testFixture.annotations.points[0];
    first.image_px=null;first.missing_reason='Synthetic occlusion.';
    testFixture.writeJson(testFixture.fixture.annotations,testFixture.annotations);
    const missing=runPhotographicCase(testFixture.fixture,null,{repositoryRoot:testFixture.root});
    assert.equal(missing.integrity.status,'insufficient-calibration');assert.equal(missing.homography,null);
    assert.equal(missing.checks.compared_count,0);assert.equal(missing.checks.rms_px,null);
    assert(missing.results.every(row=>row.residual===null&&row.error===null));
    first.image_px=exact(truth,testFixture.fixture.calibration_controls[0].model_uv);delete first.missing_reason;
    const check=testFixture.annotations.points.find(row=>row.id==='r0-c0');
    check.image_px=null;check.missing_reason='Synthetic unreadable aperture.';
    testFixture.writeJson(testFixture.fixture.annotations,testFixture.annotations);
    const partial=runPhotographicCase(testFixture.fixture,null,{repositoryRoot:testFixture.root});
    assert.equal(partial.integrity.status,'valid');assert.equal(partial.checks.expected_count,16);
    assert.equal(partial.checks.measured_count,15);assert.deepEqual(partial.checks.missing_ids,['r0-c0']);
    assert.equal(partial.results.length,16);
  } finally { testFixture.cleanup(); }
});

test('source, production and protocol hash changes fail before a numerical comparison',()=>{
  for(const kind of ['image','production','protocol']) {
    const testFixture=syntheticFixture();
    try {
      const path=kind==='image'?'benchmarks/fixtures/synthetic-photo/raw/synthetic.jpg':
        kind==='production'?'explorer/equipment.mjs':testFixture.fixture.protocol;
      const bytes=readFileSync(join(testFixture.root,path));testFixture.write(path,Buffer.concat([bytes,Buffer.from('changed')]));
      assert.throws(()=>runPhotographicCase(testFixture.fixture,null,{repositoryRoot:testFixture.root}),/hash|SHA-256/);
    } finally { testFixture.cleanup(); }
  }
});

test('annotation image identity, native dimensions and protocol revision are enforced',()=>{
  for(const kind of ['hash','dimensions','revision']) {
    const testFixture=syntheticFixture();
    try {
      if(kind==='hash') testFixture.annotations.image_sha256='0'.repeat(64);
      if(kind==='dimensions') testFixture.annotations.image_width_px=2200;
      if(kind==='revision') testFixture.annotations.protocol_checkpoint.revision='1';
      testFixture.writeJson(testFixture.fixture.annotations,testFixture.annotations);
      assert.throws(()=>runPhotographicCase(testFixture.fixture,null,{repositoryRoot:testFixture.root}),/different source|dimensions|revision/);
    } finally { testFixture.cleanup(); }
  }
  assert.throws(()=>jpegDimensions(Buffer.from('not an image')),/not a JPEG/);
});

test('declared unusable corners remain missing and optional annotation roles cannot override the case',()=>{
  for(const kind of ['invented-corner','conflicting-role']) {
    const testFixture=syntheticFixture();
    try {
      if(kind==='invented-corner') testFixture.annotations.points.find(row=>row.id==='panel-u0-v0').image_px=[1000,1000];
      else testFixture.annotations.points[0].role='check';
      testFixture.writeJson(testFixture.fixture.annotations,testFixture.annotations);
      assert.throws(()=>runPhotographicCase(testFixture.fixture,null,{repositoryRoot:testFixture.root}),/unusable control|role conflicts/);
    } finally { testFixture.cleanup(); }
  }
});

test('frozen real-image case replays its original constructor with source identity and honest coverage',async()=>{
  const {suite,provenance}=await reproduceFrozenPhotographic(),report=suite.cases[0];
  assert.equal(provenance.verification_contract_version,'2.0.0');
  assert.equal(provenance.historical_reflector_correspondence.profiles.length,2);
  assert(provenance.historical_reflector_correspondence.profiles.every(row=>row.apertures===100));
  assert.equal(provenance.superseded_live_equality.current_live_geometry_validated_by_this_replay,false);
  assert.equal(suite.comparison_kind,'observational_planar_diagnostic');assert.equal(suite.status,'indeterminate');
  assert.equal(suite.coverage.photographic_frames,1);assert.equal(suite.coverage.photographic_check_features,16);
  assert.equal(suite.coverage.photographic_measured_features,12);
  assert.equal(report.integrity.status,'valid');assert.equal(report.status,'indeterminate');
  assert.deepEqual(report.counts,{pass:0,fail:0,indeterminate:16});
  assert.equal(report.criteria.tolerance_px,null);assert.equal(report.calibration.measured_count,4);
  assert.deepEqual(report.calibration.rows.map(row=>row.id),report.calibration_controls.map(row=>row.id));
  assert(!report.calibration.rows.some(row=>row.id==='panel-u0-v0'));
  assert.equal(report.annotations.points.find(row=>row.id==='panel-u0-v0').image_px,null);
  assert.equal(report.checks.measured_count,12);assert.equal(report.checks.expected_count,16);
  assert.deepEqual(report.checks.missing_ids,['r0-c0','r0-c4','r0-c5','r0-c9']);
  assert(report.results.every(row=>row.status==='indeterminate'));
  for(const row of report.checks.rows) {
    if(row.status==='missing') assert.equal(row.error_px,null);
    else {assert(Number.isFinite(row.error_px));assert(row.residual_px.every(Number.isFinite));}
  }
  assert(Number.isFinite(report.checks.rms_px)&&report.checks.rms_px>0);
  assert.equal(report.checks.uncertainty_px,null);
  const imageHash=digest(readFileSync(new URL('../'+report.source_image.path,import.meta.url)));
  assert.equal(report.source_image.sha256,imageHash);assert.equal(suite.sha256[report.source_image.path],imageHash);
  assert.equal(suite.sha256[report.annotations.image_id],undefined,'source identity is keyed by a real repository path, not an invented path');
  assert.equal(report.annotations.protocol_checkpoint.revision,report.protocol_revision);
});

test('archived default suite keeps photographic diagnostics distinct from computed model comparisons',async()=>{
  const {suite}=await reproduceFrozenPhotographic({caseIds:['B001','B002','B008']});
  assert.deepEqual(suite.cases.map(row=>row.case_id),['B001','B002','B008']);
  assert.equal(suite.comparison_kind,'mixed_diagnostics');
  assert.equal(suite.observational_validation,'conditional_same_image_diagnostic_accuracy_indeterminate');
  const total={pass:0,fail:0,indeterminate:0};
  for(const report of suite.cases) for(const key of Object.keys(total)) total[key]+=report.counts[key];
  assert.deepEqual(suite.counts,total);
  assert.equal(suite.status,total.fail?'fail':total.indeterminate?'indeterminate':'pass');
  const photo=suite.cases.find(row=>row.case_id==='B008');
  assert.equal(photo.status,'indeterminate');assert.equal(photo.counts.pass,0);assert.equal(photo.counts.fail,0);
  assert(suite.coverage.sky_epochs>0);assert.equal(suite.coverage.eclipse_events,1);
  assert.equal(suite.coverage.photographic_measured_features,photo.checks.measured_count);
  assert.equal(suite.production_model.parameters_changed,false);
  assert(suite.references.some(row=>row.kind==='observational_planar_diagnostic'&&row.source_image_id===photo.source_image_id));
});

test('live B008 integrity gate still rejects changed whole-file production containers',()=>{
  assert.throws(()=>run({caseIds:['B008']}),/SHA-256 mismatch: explorer\/equipment.mjs/);
});

test('reflector fingerprint detects support, instance and material changes outside a planar layout',()=>{
  for(const alter of [model=>{model.getObjectByName('lrrr-support').position.x+=.001;},
    model=>{model.getObjectByName('lrrr-corner-cubes').instanceMatrix.array[12]+=.001;},
    model=>{model.getObjectByName('lrrr-panel').material.roughness=.123;}]) {
    const model=createLiveEquipmentModel(liveModelSpec),before=reflectorFingerprint(model);
    alter(model);assert.notEqual(reflectorFingerprint(model).sha256,before.sha256);
  }
});

test('archived photographic replay rejects changed evidence and preserves explicit container exceptions',()=>{
  const root=mkdtempSync(join(tmpdir(),'moon-archived-photo-integrity-'));
  try {
    const expected=Buffer.from('fictional original annotation\n'),path='annotation.json';
    writeFileSync(join(root,path),expected);
    const records=new Map([[path,expected],['explorer/equipment.mjs',Buffer.from('fictional original constructor')]]);
    requirePreservedPhotographicInputs(root,records);
    writeFileSync(join(root,path),Buffer.from('fictional changed annotation\n'));
    assert.throws(()=>requirePreservedPhotographicInputs(root,records),/Frozen photographic input changed/);
  } finally {rmSync(root,{recursive:true,force:true});}
});
