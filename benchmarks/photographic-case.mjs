import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {dirname,isAbsolute,relative,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {fitPlanarHomography,evaluatePlanarLandmarks} from './photographic.mjs';
import {extractProductionLrrrLayout} from './photographic-layout.mjs';

const CODE_ROOT=fileURLToPath(new URL('../',import.meta.url));
const CODE_PATHS=['benchmarks/photographic-case.mjs','benchmarks/photographic.mjs','benchmarks/photographic-layout.mjs',
  'explorer/equipment.mjs','explorer/vendor/three.module.min.js'];
const MODEL_MANIFEST='data/models/apollo11-equipment/manifest.json';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const requireCondition=(condition,message)=>{if(!condition) throw new Error('Photographic case integrity: '+message);};
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

export function jpegDimensions(bytes) {
  requireCondition(bytes.length>=4&&bytes[0]===0xff&&bytes[1]===0xd8,'source image is not a JPEG');
  const sof=new Set([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf]);
  let offset=2;
  while(offset<bytes.length) {
    requireCondition(bytes[offset]===0xff,'invalid JPEG marker boundary');
    while(bytes[offset]===0xff) offset++;
    const marker=bytes[offset++];
    if(marker===0xd9||marker===0xda) break;
    if(marker===0x01||(marker>=0xd0&&marker<=0xd7)) continue;
    requireCondition(offset+2<=bytes.length,'truncated JPEG segment');
    const size=bytes.readUInt16BE(offset);
    requireCondition(size>=2&&offset+size<=bytes.length,'truncated JPEG payload');
    if(sof.has(marker)) {
      requireCondition(size>=8,'short JPEG frame header');
      const height=bytes.readUInt16BE(offset+3),width=bytes.readUInt16BE(offset+5);
      requireCondition(width>0&&height>0,'empty JPEG frame');
      return {width_px:width,height_px:height};
    }
    offset+=size;
  }
  throw new Error('Photographic case integrity: JPEG frame dimensions are unavailable');
}

function incompleteMetrics(points,reason) {
  const annotated=points.filter(point=>point.image_px!==null);
  return {expected_count:points.length,measured_count:annotated.length,compared_count:0,
    missing_ids:points.filter(point=>point.image_px===null).map(point=>point.id),
    rows:points.map(point=>({...point,status:'not-compared',predicted_image_px:null,residual_px:null,error_px:null,error_panel_fraction:null,
      comparison_missing_reason:reason})),rms_px:null,max_px:null,mean_residual_px:null,rms_panel_fraction:null,max_panel_fraction:null,
    normalization_length_px:null,normalization_definition:'Unavailable without a valid registration.',
    residual_convention:'predicted minus observed',uncertainty_px:null,uncertainty_note:reason};
}

export function runPhotographicCase(fixture,registry=null,{repositoryRoot=CODE_ROOT}={}) {
  const root=resolve(repositoryRoot),sha256={};
  const pathOf=path=>{
    requireCondition(typeof path==='string'&&path&&!isAbsolute(path),'expected a repository-relative input path');
    const resolved=resolve(root,path);
    requireCondition(resolved.startsWith(root+sep),'input path leaves the repository');
    return resolved;
  };
  const read=path=>{
    const bytes=readFileSync(pathOf(path));sha256[path]=hash(bytes);return bytes;
  };
  const json=path=>JSON.parse(read(path));
  const linkedPath=(manifestPath,path)=>relative(root,resolve(dirname(pathOf(manifestPath)),path)).split(sep).join('/');
  const checkHash=(path,expected,size)=>{
    requireCondition(typeof expected==='string'&&/^[0-9a-f]{64}$/.test(expected),'missing SHA-256 for '+path);
    const bytes=read(path);
    requireCondition(sha256[path]===expected,'SHA-256 mismatch: '+path);
    if(size!==undefined) requireCondition(Number.isSafeInteger(size)&&bytes.length===size,'byte length mismatch: '+path);
    return bytes;
  };

  requireCondition(fixture?.schema_version==='0.2.0'&&fixture.case_id==='B008'&&fixture.adapter==='observational-planar-diagnostic','wrong case version or adapter');
  requireCondition(typeof fixture.protocol_revision==='string'&&fixture.protocol_revision,'protocol revision is required');
  const casePath='benchmarks/cases/'+fixture.case_id+'.json';
  const stored=json(casePath);
  requireCondition(equal(stored,fixture),'supplied case differs from the retained case bytes');
  requireCondition(fixture.criteria?.tolerance_px===null&&fixture.criteria?.physical_accuracy_status==='indeterminate','this diagnostic has no physical pass threshold');
  requireCondition(fixture.production_model?.parameters_changed===false,'production parameters must remain frozen');
  if(registry) {
    const reference=registry.references?.find(row=>row.id===fixture.reference_id);
    requireCondition(reference?.implemented_cases?.includes(fixture.case_id),'case is not declared by its reference registry');
    requireCondition(reference.snapshot_manifest===fixture.manifest,'reference manifest mismatch');
  }
  const manifest=json(fixture.manifest),annotations=json(fixture.annotations);
  requireCondition(manifest.schema_version==='1.0.0','unsupported source manifest version');
  read(fixture.protocol);
  const checkpoint=annotations.protocol_checkpoint;
  requireCondition(checkpoint&&checkpoint.revision===fixture.protocol_revision,'annotation protocol revision mismatch');
  requireCondition(typeof checkpoint.commit==='string'&&/^[0-9a-f]{40}$/.test(checkpoint.commit),'protocol checkpoint commit is required');
  requireCondition(checkpoint.case_sha256===sha256[casePath],'annotation case checkpoint hash mismatch');
  requireCondition(checkpoint.protocol_sha256===sha256[fixture.protocol],'annotation protocol checkpoint hash mismatch');

  const imageRecords=new Map(),sourceIds=new Set();
  for(const record of [...manifest.images,...(manifest.documents||[])]) {
    requireCondition(typeof record.id==='string'&&!sourceIds.has(record.id),'missing or duplicate source record '+record.id);
    sourceIds.add(record.id);
    const path=linkedPath(fixture.manifest,record.path),bytes=checkHash(path,record.sha256,record.bytes);
    if(record.media_type==='image/jpeg') {
      const dimensions=jpegDimensions(bytes);
      requireCondition(dimensions.width_px===record.width_px&&dimensions.height_px===record.height_px,'native image dimensions mismatch: '+record.id);
      imageRecords.set(record.id,{...record,path,path_in_fixture:record.path});
    }
  }
  for(const record of manifest.metadata_transcriptions||[]) {
    requireCondition(sourceIds.has(record.source_document_id),'metadata transcription has no retained source document');
    read(linkedPath(fixture.manifest,record.path));
  }
  const image=imageRecords.get(fixture.source_image_id);
  requireCondition(image&&image.benchmark_role==='planar-case-image','declared comparison image is unavailable');
  requireCondition(image.sha256===fixture.source_image_sha256,'case source-image hash mismatch');
  requireCondition(annotations.image_id===image.id&&annotations.image_sha256===image.sha256,'annotations belong to a different source image');
  requireCondition(annotations.image_width_px===image.width_px&&annotations.image_height_px===image.height_px,'annotation image dimensions mismatch');
  requireCondition(equal(fixture.pixel_convention?.image_size_px,[image.width_px,image.height_px]),'case pixel frame mismatch');

  requireCondition(Object.hasOwn(fixture.production_model.sha256||{},'explorer/equipment.mjs')&&
    Object.hasOwn(fixture.production_model.sha256||{},MODEL_MANIFEST),'both production code and model-parameter hashes are required');
  for(const [path,expected] of Object.entries(fixture.production_model.sha256)) checkHash(path,expected);
  const modelManifest=json(MODEL_MANIFEST),modelSpec=modelManifest.models.find(row=>row.id===fixture.production_model.feature_id);
  requireCondition(modelSpec?.artifact_id===fixture.production_model.artifact_id,'production artifact identity mismatch');
  for(const path of CODE_PATHS) {
    const executedHash=hash(readFileSync(resolve(CODE_ROOT,path)));
    if(sha256[path]) requireCondition(sha256[path]===executedHash,'retained code differs from executed code: '+path);
    sha256[path]=executedHash;
  }
  const layout=extractProductionLrrrLayout(modelSpec),features=new Map([...layout.panel_corners,...layout.features].map(row=>[row.id,row]));
  const declaredRoles=new Map();
  for(const [role,records] of [['calibration',fixture.calibration_controls||[]],['check',fixture.check_features||[]]]) {
    for(const record of records) {
      requireCondition(!declaredRoles.has(record.id),'calibration/check overlap or duplicate feature: '+record.id);
      declaredRoles.set(record.id,role);
    }
  }
  const unusable=new Set();
  for(const record of fixture.unusable_calibration_features||[]) {
    requireCondition(features.has(record.id)&&!declaredRoles.has(record.id)&&!unusable.has(record.id),'unusable control is unknown, repeated or selected: '+record.id);
    requireCondition(record.image_px===null&&typeof record.missing_reason==='string'&&record.missing_reason.trim(),'unusable control must retain its missing observation: '+record.id);
    unusable.add(record.id);declaredRoles.set(record.id,'unusable-calibration');
  }
  requireCondition(Array.isArray(annotations.points),'annotation points are required');
  const annotationMap=new Map();
  for(const point of annotations.points) {
    requireCondition(features.has(point.id)&&!annotationMap.has(point.id),'unknown or duplicate annotation ID: '+point.id);
    requireCondition(point.picking_uncertainty_px===null,'unquantified pick uncertainty must remain explicit null');
    if(point.image_px===null) requireCondition(typeof point.missing_reason==='string'&&point.missing_reason.trim(),'missing image point requires a reason: '+point.id);
    else {
      requireCondition(Array.isArray(point.image_px)&&point.image_px.length===2&&point.image_px.every(Number.isFinite),'invalid image point: '+point.id);
      requireCondition(point.image_px[0]>=0&&point.image_px[0]<=image.width_px-1&&point.image_px[1]>=0&&point.image_px[1]<=image.height_px-1,'image point lies outside its native scan: '+point.id);
    }
    if(unusable.has(point.id)) requireCondition(point.image_px===null,'unusable control cannot acquire an invented annotation: '+point.id);
    if(Object.hasOwn(point,'role')) requireCondition(point.role===declaredRoles.get(point.id),'annotation role conflicts with its frozen case role: '+point.id);
    annotationMap.set(point.id,point);
  }
  requireCondition(fixture.calibration_controls?.length===4&&fixture.calibration?.expected_count===4,'exactly four declared calibration controls are required');
  requireCondition(fixture.check_features?.length===16&&fixture.check_selection?.expected_count===16,'all sixteen declared checks must remain in coverage');
  const roleIds=new Set();
  const resolveLandmark=(record,role)=>{
    requireCondition(!roleIds.has(record.id),'calibration/check overlap or duplicate feature: '+record.id);roleIds.add(record.id);
    const modelFeature=features.get(record.model_feature_id||record.id);
    requireCondition(modelFeature,'unknown production landmark: '+record.id);
    if(record.model_feature_id) requireCondition(record.model_feature_id===record.id,'control aliasing is not permitted');
    if(record.row!==undefined) requireCondition(record.row===modelFeature.row&&record.column===modelFeature.column,'production feature index mismatch: '+record.id);
    if(record.model_uv) requireCondition(record.model_uv.length===2&&record.model_uv.every((value,i)=>Number.isFinite(value)&&Math.abs(value-modelFeature.model_uv[i])<1e-12),'declared point drifts from production geometry: '+record.id);
    if(role==='check') requireCondition(modelFeature.row!==undefined&&record.id===`r${record.row}-c${record.column}`,'check must identify a production aperture');
    const annotation=annotationMap.get(record.id);
    return {id:record.id,model_uv:[...modelFeature.model_uv],image_px:annotation?.image_px??null,
      ...(annotation?.image_px===null?{missing_reason:annotation.missing_reason}:!annotation?{missing_reason:'No annotation retained for this declared feature.'}:{}),
      model_local_xyz_m:[...modelFeature.local_xyz_m],aperture_plane_offset_m:modelFeature.aperture_plane_offset_m??0};
  };
  const controls=fixture.calibration_controls.map(row=>resolveLandmark(row,'calibration'));
  const checkPoints=fixture.check_features.map(row=>resolveLandmark(row,'check'));
  let fit=null,reason=null;
  if(controls.some(point=>point.image_px===null)) reason='One or more declared calibration controls are missing; no homography or residuals were substituted.';
  else {
    try { fit=fitPlanarHomography(controls); }
    catch(error) {
      if(!(error instanceof RangeError)) throw error;
      reason='Calibration is numerically degenerate: '+error.message;
    }
  }
  const calibration=fit?{...fit.calibration,compared_count:fit.calibration.measured_count}:incompleteMetrics(controls,reason);
  const checks=fit?evaluatePlanarLandmarks(fit.matrix,checkPoints):incompleteMetrics(checkPoints,reason);
  if(fit) checks.compared_count=checks.measured_count;
  const results=checks.rows.map(row=>({id:row.id,status:'indeterminate',quantity:'aperture-centre-reprojection',unit:'px',
    model_uv:row.model_uv,observed_image_px:row.image_px,predicted_image_px:row.predicted_image_px,
    residual:row.residual_px,error:row.error_px,
    reason:reason||row.missing_reason||'Descriptive same-image residual; no physical tolerance or quantified uncertainty is assigned.'}));
  return {...fixture,status:'indeterminate',counts:{pass:0,fail:0,indeterminate:results.length},expected_comparisons:16,results,
    integrity:{status:fit?'valid':'insufficient-calibration',source_hashes_verified:true,source_dimensions_verified:true,
      production_hashes_verified:true,protocol_content_hashes_verified:true,
      checkpoint_note:'Case/protocol content hashes and revision are verified. The checkpoint commit identifier is retained as provenance; Git history is not required by this offline loader.',
      calibration_note:reason||'The declared calibration is finite and nondegenerate; this is an execution check, not an accuracy verdict.'},
    source_image:image,source_manifest:manifest,annotations,layout,homography:fit?.matrix??null,calibration,checks,
    numerical_diagnostics:fit?.diagnostics??null,sha256,
    observational_validation:'same-image-diagnostic-only',uncertainty_status:'unquantified',uncertainty_budget:fixture.uncertainty,
    production_parameters_changed:false};
}
