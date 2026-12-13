// Versioned software evidence only. These snapshots never turn archived B008
// into a validation of a subsequent live reflector construction.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const ROOT=fileURLToPath(new URL('../',import.meta.url));
export const HISTORICAL_LRRR_COMMIT='fb883a534f903869f113ea57c20d6b01b0338e4c';
export const LRRR_CONTRACT_VERSION='2.0.0';
export const LRRR_MODEL_REVISION='apollo11-lrrr-construction-v2';
export const LRRR_GROUND_PROFILES=[
  ['flat',()=>0],
  ['uneven-synthetic',(x,z)=>.03*x-.02*z+.005*Math.sin(3*x+2*z)],
];
export const sha256=bytes=>createHash('sha256').update(bytes).digest('hex');
export const gitBytes=(commit,path)=>{
  assert(/^[a-f0-9]{40}$/.test(commit),'Archive commit must be immutable');
  assert(typeof path==='string'&&path&&!path.startsWith('/')&&!path.split('/').includes('..'),'Unsafe archived path');
  return execFileSync('git',['--no-replace-objects','-C',ROOT,'show',commit+':'+path],
    {maxBuffer:32*1024*1024,stdio:['ignore','pipe','pipe']});
};

export async function loadArchivedLrrr(commit,{expectedHashes={},photographicCase=false}={}) {
  // Authenticate every supplied digest even if that file is not a module
  // dependency. Never fall back to current source after a missing Git object.
  for(const [path,digest] of Object.entries(expectedHashes))
    assert.equal(sha256(gitBytes(commit,path)),digest,'Archived LRRR source hash mismatch: '+path);
  const paths=['explorer/equipment.mjs','data/models/apollo11-equipment/manifest.json',
    'benchmarks/photographic-layout.mjs','explorer/vendor/three.module.min.js'];
  if(photographicCase) paths.push('benchmarks/photographic-case.mjs','benchmarks/photographic.mjs');
  const snapshot=mkdtempSync(join(tmpdir(),'moon-lrrr-contract-')),files=new Map(),hashes={};
  try {
    for(const path of paths) {
      const bytes=gitBytes(commit,path),target=join(snapshot,path);
      files.set(path,bytes);hashes[path]=sha256(bytes);
      mkdirSync(dirname(target),{recursive:true});writeFileSync(target,bytes);
    }
    const equipment=await import(pathToFileURL(join(snapshot,'explorer/equipment.mjs')).href);
    const layout=await import(pathToFileURL(join(snapshot,'benchmarks/photographic-layout.mjs')).href);
    const photographic=photographicCase?await import(pathToFileURL(join(snapshot,'benchmarks/photographic-case.mjs')).href):null;
    const manifest=JSON.parse(files.get('data/models/apollo11-equipment/manifest.json'));
    return {commit,files,hashes,equipment,layout,photographic,
      manifest,spec:manifest.models.find(row=>row.id==='lrrr'),
      cleanup:()=>rmSync(snapshot,{recursive:true,force:true})};
  } catch(error) {rmSync(snapshot,{recursive:true,force:true});throw error;}
}

export function releaseModel(model) {
  const geometries=new Set(),materials=new Set();
  model.traverse(part=>{
    if(part.geometry) geometries.add(part.geometry);
    if(part.material) for(const material of Array.isArray(part.material)?part.material:[part.material]) materials.add(material);
  });
  for(const geometry of geometries) geometry.dispose();
  for(const material of materials) material.dispose();
}
