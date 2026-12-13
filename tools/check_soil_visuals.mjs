// Authenticate the soil-only comparison, independent of older retained passes.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const root=new URL('../',import.meta.url),folder=new URL('docs/visuals/2026-12-13-soil/',root);
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const read=path=>readFileSync(new URL(path,folder));
const manifest=JSON.parse(read('manifest.json'));
const safe=path=>{assert(typeof path==='string'&&!path.startsWith('/')&&!path.includes('\\')&&!path.split('/').includes('..'));return path;};
const gitBytes=(commit,path)=>{
  assert(/^[a-f0-9]{40}$/.test(commit));safe(path);
  return execFileSync('git',['--no-replace-objects','-C',fileURLToPath(root),'show',commit+':'+path],{maxBuffer:32*1024*1024});
};
const captures=Object.fromEntries(['before','after'].map(phase=>[phase,JSON.parse(read(phase+'/capture.json'))]));

test('soil comparison retains authenticated production inputs, raw images and completed static-draw samples',()=>{
  for(const phase of ['before','after']) {
    const record=manifest.captures[phase],capture=captures[phase];
    assert.equal(sha(read(record.path)),record.sha256);
    assert.deepEqual(capture.errors,[]);
    assert.equal(sha(gitBytes(record.harness_commit,capture.harness.path)),capture.harness.sha256);
    assert.match(capture.setup.webgl_renderer,/SwiftShader/);
    assert.equal(capture.shots.length,15);
    for(const input of capture.loaded_source_files) {
      assert.equal(input.status,200);
      assert.equal(sha(gitBytes(record.source_commit,input.path)),input.sha256,'source input '+input.path);
    }
    for(const shot of capture.shots) {
      const bytes=read(phase+'/'+safe(shot.screenshot.file));
      assert.equal(sha(bytes),shot.screenshot.sha256);
      assert.equal(bytes.length,shot.screenshot.byte_length);
      assert.equal(bytes.toString('hex',0,8),'89504e470d0a1a0a');
      assert.equal(bytes.readUInt32BE(16),shot.width);assert.equal(bytes.readUInt32BE(20),shot.height);
      assert.equal(shot.timing_completion,'one RGBA pixel readback');
      for(const field of ['cpu_draw_submission_ms','synchronized_draw_ms']) {
        assert.equal(shot[field].length,7);
        assert(shot[field].every(value=>Number.isFinite(value)&&value>=0));
        assert(Math.abs(shot[field].reduce((a,b)=>a+b)/7-shot[field+'_mean'])<1e-8);
      }
    }
  }
  for(const summary of manifest.rendering_cost.selected_views) for(const phase of ['before','after']) {
    const shot=captures[phase].shots.find(s=>s.id===summary.view);assert(shot);
    assert.equal(summary[phase].cpu_submission_mean_ms,shot.cpu_draw_submission_ms_mean);
    assert.equal(summary[phase].completed_static_draw_with_readback_mean_ms,shot.synchronized_draw_ms_mean);
  }
});

test('soil before/after views match lighting, camera and viewport; close and walking detail visibly changes',()=>{
  const keys=['camera','simulation_utc','illumination','exposure','camera_projection','width','height','coarse_pointer'];
  const before=new Map(captures.before.shots.map(s=>[s.id,s]));
  assert.equal(new Set(captures.after.shots.map(s=>s.id)).size,15);
  assert.equal(captures.before.device_scale_factor,captures.after.device_scale_factor);
  for(const shot of captures.after.shots) {
    const original=before.get(shot.id);assert(original);
    for(const key of keys)assert.deepEqual(shot[key],original[key],shot.id+': '+key);
    assert.notEqual(shot.screenshot.sha256,original.screenshot.sha256,shot.id+' must show the revised material');
    assert.equal(shot.dataset.surfaceDetail,'illustrative-relief-and-fine-clasts');
    assert.equal(Number(shot.dataset.surfaceClastCapacity),3888);
    assert.equal(Number(shot.dataset.surfaceClastTriangles),77760);
  }
  assert(before.has('ground-eye')&&before.has('soil-macro')&&before.has('soil-grazing')&&before.has('sandbox-footprint')&&before.has('soil-mobile'));
  assert.equal(new Set(captures.after.shots.map(s=>s.simulation_utc)).size,2);
});

test('soil camera return is exact and the streaming boundary is sampled on both sides',()=>{
  for(const phase of ['before','after']) {
    const shots=new Map(captures[phase].shots.map(s=>[s.id,s]));
    for(const [a,b] of [['soil-macro','soil-motion-00'],['soil-motion-00','soil-motion-return']])
      assert.equal(shots.get(a).screenshot.sha256,shots.get(b).screenshot.sha256,a+' return drift');
    const a=shots.get('soil-tile-before'),b=shots.get('soil-tile-after');
    assert(Math.floor(a.camera.x)!==Math.floor(b.camera.x));
    assert(Math.abs(b.camera.x-a.camera.x-.002)<1e-12);
  }
  // Frozen scientific evaluation and earlier visual records remain historical.
  for(const prefix of ['evals/','benchmarks/fixtures/apollo11-photographs/','docs/visuals/2026-12-13/','docs/visuals/2026-12-13-v2/']) {
    const paths=execFileSync('git',['-C',fileURLToPath(root),'ls-tree','-r','--name-only',manifest.captures.before.source_commit,prefix],{encoding:'utf8'}).trim().split('\n');
    assert(paths.length>0&&paths[0]);
    for(const path of paths)assert(readFileSync(new URL(path,root)).equals(gitBytes(manifest.captures.before.source_commit,path)),path+' changed');
  }
});
