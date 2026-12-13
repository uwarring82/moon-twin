// Replay B008 with its original production constructor. The complete v1
// correspondence contract now executes against its authenticated historical
// checkpoint. Live v2 construction has a separate, explicit verification
// contract; archived B008 does not validate it. No original integrity gate is relaxed.
import assert from 'node:assert/strict';
import {execFileSync,spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync,mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname,join,resolve,relative,isAbsolute} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {loadArchivedLrrr,HISTORICAL_LRRR_COMMIT,LRRR_CONTRACT_VERSION,
  LRRR_GROUND_PROFILES,releaseModel} from './lrrr_contract.mjs';

const ROOT=fileURLToPath(new URL('../',import.meta.url));
export const PHOTOGRAPHIC_SOURCE_COMMIT='c5d05b14a3c221d5082608fa5e6e17346934b37f';
const REVIEWED_COMMIT='60344ab09a68e0bef83244cba04522d750923fd6';
const REPORT='benchmarks/results/2026-12-12-apollo11-photo.json';
const MODEL_MANIFEST='data/models/apollo11-equipment/manifest.json';
const LIVE_CONTAINERS=new Set(['explorer/equipment.mjs',MODEL_MANIFEST]);
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const git=(...args)=>execFileSync('git',['--no-replace-objects','-C',ROOT,...args],{maxBuffer:32*1024*1024,stdio:['ignore','pipe','pipe']});
const original=path=>git('show',PHOTOGRAPHIC_SOURCE_COMMIT+':'+path);

export function requirePreservedPhotographicInputs(currentRoot,files) {
  for(const [path,bytes] of files) {
    if(!LIVE_CONTAINERS.has(path)) assert(readFileSync(join(currentRoot,path)).equals(bytes),'Frozen photographic input changed: '+path);
  }
}

// UUIDs are allocation identifiers, not geometry. Hash the exact typed buffers,
// topology, instance matrices, hierarchy, transforms and material properties.
export function reflectorFingerprint(model) {
  model.updateMatrixWorld(true);
  const rows=[],indices=new Map();
  const attribute=value=>value?{type:value.array.constructor.name,itemSize:value.itemSize,
    normalized:value.normalized,count:value.count,
    sha256:hash(Buffer.from(value.array.buffer,value.array.byteOffset,value.array.byteLength))}:null;
  model.traverse(part=>{
    indices.set(part,rows.length);
    const material=value=>{
      const {uuid,metadata,...properties}=value.toJSON();
      return {...properties,onBeforeCompile:String(value.onBeforeCompile)};
    };
    rows.push({name:part.name,type:part.type,parent:indices.get(part.parent)??null,
      matrix:part.matrix.toArray(),matrixWorld:part.matrixWorld.toArray(),
      visible:part.visible,castShadow:part.castShadow,receiveShadow:part.receiveShadow,
      renderOrder:part.renderOrder,layers:part.layers.mask,frustumCulled:part.frustumCulled,
      userData:part.userData,
      geometry:part.geometry?{index:attribute(part.geometry.index),
        attributes:Object.fromEntries(Object.keys(part.geometry.attributes).sort().map(key=>[key,attribute(part.geometry.attributes[key])])),
        groups:part.geometry.groups,drawRange:part.geometry.drawRange}:null,
      instanceCount:part.isInstancedMesh?part.count:null,
      instanceMatrix:attribute(part.instanceMatrix),instanceColor:attribute(part.instanceColor),
      material:part.material?(Array.isArray(part.material)?part.material:[part.material]).map(material):null});
  });
  return {sha256:hash(JSON.stringify(rows)),objects:rows.length,meshes:rows.filter(row=>row.geometry).length};
}

export async function reproduceFrozenPhotographic({caseIds=['B008']}={}) {
  assert.deepEqual(caseIds,caseIds.length===1?['B008']:['B001','B002','B008'],'Choose B008 alone or the complete archived suite');
  const retainedBytes=git('show',REVIEWED_COMMIT+':'+REPORT);
  assert(readFileSync(join(ROOT,REPORT)).equals(retainedBytes),'Retained photographic result changed');
  const retained=JSON.parse(retainedBytes),expected=retained.cases.find(row=>row.case_id==='B008');
  assert.equal(retained.commit,PHOTOGRAPHIC_SOURCE_COMMIT);assert.equal(retained.dirty,false);
  const files=new Map();
  for(const [path,digest] of Object.entries(retained.sha256)) {
    assert(!isAbsolute(path)&&!path.split('/').includes('..'),'Unsafe archived path');
    const bytes=original(path);assert.equal(hash(bytes),digest,'Archived report hash mismatch: '+path);
    files.set(path,bytes);
  }
  requirePreservedPhotographicInputs(ROOT,new Map(Object.keys(expected.sha256).map(path=>[path,files.get(path)])));
  if(caseIds.length>1) {
    for(const path of ['benchmarks/cases/B001.json','benchmarks/cases/B002.json',
      ...git('ls-tree','-r','--name-only',PHOTOGRAPHIC_SOURCE_COMMIT,'benchmarks/fixtures/horizons/v1').toString().trim().split('\n')]) files.set(path,original(path));
  }
  const snapshot=mkdtempSync(join(tmpdir(),'moon-frozen-photographic-'));
  try {
    for(const [path,bytes] of files) {
      const target=resolve(snapshot,path),location=relative(snapshot,target);
      assert(location&&!location.startsWith('..')&&!isAbsolute(location),'Unsafe snapshot path');
      mkdirSync(dirname(target),{recursive:true});writeFileSync(target,bytes);
    }
    // Execute the original runner from the isolated tree so its code-identity
    // gate sees the code it actually executes, including the old constructor.
    // The source archive has no checkout identity; source_commit is separately
    // authenticated above. Capture its optional Git-envelope diagnostics.
    const execution=spawnSync(process.execPath,[join(snapshot,'benchmarks/run.mjs'),
      ...(caseIds.length===1?['--case','B008']:[])],{cwd:snapshot,encoding:'utf8',maxBuffer:16*1024*1024});
    if(execution.error) throw execution.error;
    const suite=JSON.parse(execution.stdout);
    assert.equal(suite.status,'indeterminate','Archived scientific verdict changed');
    assert.equal(execution.status,2,'Archived runner did not complete with its documented indeterminate exit status');
    assert.deepEqual(suite.cases.find(row=>row.case_id==='B008'),expected,'Original B008 result does not reproduce');
    for(const [path,digest] of Object.entries(retained.sha256)) assert.equal(suite.sha256[path],digest,'Replayed code/input hash mismatch: '+path);
    const frozenModule=await import(pathToFileURL(join(snapshot,'explorer/equipment.mjs')).href);
    const frozenLayout=await import(pathToFileURL(join(snapshot,'benchmarks/photographic-layout.mjs')).href);
    const frozenSpec=JSON.parse(files.get(MODEL_MANIFEST)).models.find(row=>row.id==='lrrr');
    const receiptPath='data/models/apollo11-equipment/lrrr-v1-correspondence.json';
    const receiptBytes=readFileSync(join(ROOT,receiptPath)),receipt=JSON.parse(receiptBytes);
    assert.equal(receipt.id,'apollo11-lrrr-v1-historical-correspondence');
    assert.equal(receipt.status,'historical-evidence');
    assert.equal(receipt.correspondence_commit,HISTORICAL_LRRR_COMMIT);
    assert.equal(git('rev-parse',HISTORICAL_LRRR_COMMIT+'^{tree}').toString().trim(),receipt.correspondence_tree);
    assert.equal(receipt.preserved_output.source_commit,PHOTOGRAPHIC_SOURCE_COMMIT);
    assert.equal(receipt.preserved_output.retained_result_sha256,hash(retainedBytes));
    assert.equal(receipt.preserved_output.archived_status,suite.status);
    assert.deepEqual(receipt.preserved_output.archived_counts,suite.cases.find(row=>row.case_id==='B008').counts);
    const historical=await loadArchivedLrrr(HISTORICAL_LRRR_COMMIT,{expectedHashes:receipt.input_sha256});
    try {
      assert.deepEqual(historical.spec,frozenSpec,'Historical reflector specification differs from the frozen baseline');
      const correspondence=[];
      for(const [name,groundOffset] of LRRR_GROUND_PROFILES) {
        const oldModel=frozenModule.createEquipmentModel(frozenSpec,{groundOffset});
        const historicalModel=historical.equipment.createEquipmentModel(historical.spec,{groundOffset});
        try {
          const oldGeometry=reflectorFingerprint(oldModel),historicalGeometry=reflectorFingerprint(historicalModel);
          assert.deepEqual(historicalGeometry,oldGeometry,'Historical reflector mesh/material/transform buffers differ on '+name);
          const oldLayout=frozenLayout.extractLrrrLayoutFromModel(oldModel,frozenSpec);
          const historicalLayout=historical.layout.extractLrrrLayoutFromModel(historicalModel,historical.spec);
          assert.deepEqual(historicalLayout,oldLayout,'Historical reflector photographic layout differs on '+name);
          correspondence.push({ground_profile:name,geometry:historicalGeometry,layout_sha256:hash(JSON.stringify(historicalLayout)),apertures:historicalLayout.aperture_count});
        } finally {releaseModel(oldModel);releaseModel(historicalModel);}
      }
      assert.deepEqual(correspondence,receipt.preserved_output.live_reflector_correspondence,
        'Authenticated historical correspondence differs from the preserved v1 receipt');
      return {suite,provenance:{verification_contract_version:LRRR_CONTRACT_VERSION,
        source_commit:PHOTOGRAPHIC_SOURCE_COMMIT,retained_result_commit:REVIEWED_COMMIT,
        retained_result_path:REPORT,retained_result_sha256:hash(retainedBytes),
        scope:'Exact archived B008 reproduction and authenticated historical v1 correspondence only. No current live geometry or photographic accuracy is validated.',
        historical_reflector_correspondence:{commit:HISTORICAL_LRRR_COMMIT,
          receipt_path:receiptPath,receipt_sha256:hash(receiptBytes),profiles:correspondence},
        superseded_live_equality:{reason:'Intentional, explicitly versioned construction revision; complete v1 equality remains required at the historical checkpoint.',
          replacement:'tools/check_lrrr_construction.mjs',model_record:'data/models/apollo11-equipment/lrrr-construction-v2.json',
          current_live_geometry_validated_by_this_replay:false}}};
    } finally {historical.cleanup();}
  } finally {rmSync(snapshot,{recursive:true,force:true});}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  try {
    const args=process.argv.slice(2);
    assert(args.length===0||args.length===1&&args[0]==='--all','Usage: node tools/reproduce_frozen_photographic.mjs [--all]');
    const {suite,provenance}=await reproduceFrozenPhotographic(args.length?{caseIds:['B001','B002','B008']}:{});
    console.log(JSON.stringify({reproduction:'verified',...provenance,archived_status:suite.status,
      archived_counts:suite.counts},null,2));
  } catch(error) {console.error('Frozen photographic reproduction failed: '+error.message);process.exitCode=1;}
}
