// Authenticate retained renderer comparisons and their matching conditions.
// These are historical rendering records, not photographic accuracy tests.
import assert from 'node:assert/strict';
import test from 'node:test';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

const root=new URL('../',import.meta.url),folder=new URL('docs/visuals/2026-12-13-v2/',root);
const read=path=>readFileSync(new URL(path,folder));
const json=path=>JSON.parse(read(path));
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const manifest=json('manifest.json'),captures={before:json('before/capture.json'),after:json('after/capture.json')};
function safePath(path) {
  assert(typeof path==='string'&&path&&!path.startsWith('/')&&!path.includes('\\')&&!path.split('/').includes('..'));
  return path;
}
const gitBytes=(commit,path)=>{
  assert(/^[a-f0-9]{40}$/.test(commit));safePath(path);
  return execFileSync('git',['--no-replace-objects','-C',fileURLToPath(root),'show',commit+':'+path],{maxBuffer:32*1024*1024});
};

test('new comparison images and actual loaded renderer inputs retain authenticated bytes',()=>{
  assert.equal(manifest.comparisons.length,21);
  for(const phase of ['before','after']) {
    const record=manifest.capture_records[phase],capture=captures[phase];
    assert.equal(sha(read(record.path)),record.sha256);
    assert.deepEqual(capture.errors,[]);
    assert.match(capture.setup.webgl_renderer,/SwiftShader/,'documented software-renderer evidence');
    assert.equal(sha(gitBytes(record.harness_commit,capture.harness.path)),capture.harness.sha256);
    for(const input of capture.loaded_source_files) {
      assert.equal(input.status,200);
      assert.equal(sha(gitBytes(record.source_commit,input.path)),input.sha256,'input drift: '+input.path);
    }
    for(const shot of capture.shots) {
      const bytes=read(phase+'/'+safePath(shot.screenshot.file));
      assert.equal(sha(bytes),shot.screenshot.sha256);
      assert.equal(bytes.length,shot.screenshot.byte_length);
      assert.equal(bytes.toString('hex',0,8),'89504e470d0a1a0a');
      assert.equal(bytes.readUInt32BE(16),shot.width);assert.equal(bytes.readUInt32BE(20),shot.height);
      assert.equal(Number(shot.dataset.shadowMapSize),Math.min(capture.setup.max_texture_size,shot.width<700||shot.coarse_pointer?2048:4096));
    }
  }
});

test('every before/after pair matches view, UTC, illumination, exposure and viewport',()=>{
  const keys=['camera','simulation_utc','illumination','exposure','camera_projection','width','height','coarse_pointer'];
  const ids=new Set();
  for(const pair of manifest.comparisons) {
    assert(!ids.has(pair.id));ids.add(pair.id);
    const before=captures.before.shots.find(s=>s.id===pair.id),after=captures.after.shots.find(s=>s.id===pair.id);
    assert(before&&after);
    for(const key of keys) {
      assert.deepEqual(after[key],before[key],pair.id+': '+key);
      assert.deepEqual(pair.matched_conditions[key],before[key]);
    }
    assert.equal(pair.device_pixel_ratio,captures.before.device_scale_factor);
    assert.equal(pair.device_pixel_ratio,captures.after.device_scale_factor);
    for(const phase of ['before','after']) assert.equal(sha(read(safePath(pair[phase].path))),pair[phase].sha256);
  }
  assert(ids.has('sandbox-footprint')&&ids.has('ground-eye')&&ids.has('reflector-walking'));
  assert.equal(new Set(manifest.comparisons.map(p=>p.matched_conditions.simulation_utc)).size,2);
  for(const id of ['soil-macro','reflector-sunlit','reflector-walking']) {
    const pair=manifest.comparisons.find(p=>p.id===id);
    assert.notEqual(pair.before.sha256,pair.after.sha256,'requested change must affect the real rendered image');
  }
});

test('camera and responsive shadow returns are byte-identical; first-pass evidence is untouched',()=>{
  for(const phase of ['before','after']) {
    const shots=new Map(captures[phase].shots.map(s=>[s.id,s]));
    for(let i=0;i<9;i++) {
      const shot=shots.get('soil-motion-'+String(i).padStart(2,'0'));
      assert.equal(shot.motion_frame,i);
      assert(Math.abs(shot.camera.x-shots.get('soil-motion-00').camera.x-i*.005)<1e-10);
      assert.equal(shot.simulation_utc,manifest.movement.simulation_utc);
    }
    for(const [a,b] of [['soil-macro','soil-motion-00'],['soil-motion-00','soil-motion-return'],['reflector-sunlit','reflector-return-desktop']])
      assert.equal(shots.get(a).screenshot.sha256,shots.get(b).screenshot.sha256,a+' return changed');
  }
  const prefix='docs/visuals/2026-12-13/';
  const paths=execFileSync('git',['-C',fileURLToPath(root),'ls-tree','-r','--name-only',manifest.baseline.commit,prefix],{encoding:'utf8'}).trim().split('\n');
  assert.equal(paths.length,7,'six original screenshots and their original manifest');
  for(const path of paths) assert(readFileSync(new URL(path,root)).equals(gitBytes(manifest.baseline.commit,path)),'first-pass evidence changed: '+path);
});

test('completed draw-cost records authenticate all three versions and preserve raw matched-view samples',()=>{
  const record=manifest.rendering_cost.completed_frame_record;
  assert(record?.path&&record.sha256,'a separate completed draw-cost record is required');
  const bytes=read(safePath(record.path));assert.equal(sha(bytes),record.sha256);
  const cost=JSON.parse(bytes),sourceCache=new Map();
  const sourceBytes=(commit,path)=>{
    const key=commit+':'+path;
    if(!sourceCache.has(key)) sourceCache.set(key,gitBytes(commit,path));
    return sourceCache.get(key);
  };
  const near=(a,b)=>assert(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<1e-8,'timing summary differs from raw samples');
  function verify(data) {
    assert.equal(data.timing_protocol.units,'ms');
    assert.equal(data.timing_protocol.measured_draws_per_shot,7);
    const runs=new Map(data.runs.map(run=>[run.id,run]));
    assert.deepEqual([...runs.keys()],['baseline','discarded_initial','final_candidate']);
    assert.equal(data.runs.length,runs.size,'duplicate timing run');
    const baseline=runs.get('baseline'),final=runs.get('final_candidate'),discarded=runs.get('discarded_initial');
    assert.equal(baseline.source_commit,manifest.baseline.commit);
    assert.equal(final.source_commit,manifest.candidate.source_commit,'timing candidate must match the final visual input checkpoint');
    assert.equal(final.source_tree,manifest.candidate.tree);
    assert.equal(discarded.status,'discarded');assert.equal(final.status,'final-candidate');
    assert.notEqual(discarded.source_commit,final.source_commit,'discarded design cannot stand in for the final candidate');
    assert.equal(data.decision.retained_source_commit,final.source_commit);
    assert.equal(data.decision.discarded_source_commit,discarded.source_commit);
    const keys=['camera','simulation_utc','illumination','exposure','camera_projection','width','height','coarse_pointer'];
    assert.deepEqual(data.comparisons.map(row=>row.id),baseline.shots.map(shot=>shot.id));
    for(const run of data.runs) {
      assert.deepEqual(run.errors,[]);
      assert.equal(run.device_scale_factor,baseline.device_scale_factor);
      assert.equal(run.orbital_imagery,baseline.orbital_imagery);
      assert.deepEqual(run.chromium,baseline.chromium);
      assert.match(run.setup.webgl_renderer,/SwiftShader/);
      for(const field of ['webgl_renderer','webgl_vendor','max_texture_size']) assert.equal(run.setup[field],baseline.setup[field]);
      assert.equal(execFileSync('git',['--no-replace-objects','-C',fileURLToPath(root),'rev-parse',run.source_commit+'^{tree}'],{encoding:'utf8'}).trim(),run.source_tree);
      assert.equal(run.harness_commit,data.timing_protocol.harness_commit);
      assert.equal(run.harness.path,data.timing_protocol.harness_path);
      assert.equal(run.harness.sha256,data.timing_protocol.harness_sha256);
      assert.equal(sha(sourceBytes(run.harness_commit,run.harness.path)),run.harness.sha256);
      const inputPaths=run.loaded_source_files.map(input=>input.path);
      assert.equal(new Set(inputPaths).size,inputPaths.length,'duplicate recorded response');
      assert.deepEqual(inputPaths,baseline.loaded_source_files.map(input=>input.path));
      for(const path of ['explorer/scene.js','explorer/soil-mesh.js','explorer/surface-appearance.mjs','explorer/equipment.mjs',
        'data/models/apollo11-equipment/manifest.json','explorer/vendor/three.module.min.js','data/terrain/grids.json'])
        assert(inputPaths.includes(path),'required cost input omitted: '+path);
      for(const input of run.loaded_source_files) {
        assert.equal(input.status,200);assert.equal(input.evidence,'actual browser response body');
        const source=sourceBytes(run.source_commit,input.path);
        assert.equal(sha(source),input.sha256,'cost input hash mismatch: '+input.path);
        assert.equal(source.length,input.byte_length);
      }
      assert.deepEqual(run.shots.map(shot=>shot.id),baseline.shots.map(shot=>shot.id));
      for(const shot of run.shots) {
        assert.equal(shot.timing_completion,'one RGBA pixel readback');
        assert(!Object.hasOwn(shot,'screenshot'),'timing-only records must not reference omitted PNGs');
        const original=baseline.shots.find(row=>row.id===shot.id),comparison=data.comparisons.find(row=>row.id===shot.id);
        for(const key of keys) {
          assert.deepEqual(shot[key],original[key],'timing view mismatch: '+shot.id+' '+key);
          assert.deepEqual(comparison.matched_conditions[key],original[key]);
        }
        assert.equal(comparison.device_pixel_ratio,run.device_scale_factor);
        assert.deepEqual(shot.dataset,comparison.matched_scene_dataset);
        for(const [field,summaryField] of [['cpu_draw_submission_ms','cpu_draw_submission_ms'],['synchronized_draw_ms','draw_plus_readback_ms']]) {
          const samples=shot[field],summary=comparison.sample_summary[run.id][summaryField];
          assert.equal(samples.length,7);assert(samples.every(value=>Number.isFinite(value)&&value>0));
          const ordered=[...samples].sort((a,b)=>a-b);
          assert.equal(summary.count,7);near(summary.median,ordered[3]);near(summary.minimum,ordered[0]);near(summary.maximum,ordered[6]);
          near(summary.mean,samples.reduce((a,b)=>a+b)/samples.length);
        }
        assert(shot.synchronized_draw_ms.every((value,i)=>value>=shot.cpu_draw_submission_ms[i]));
      }
    }
    for(const comparison of data.comparisons) {
      const a=comparison.sample_summary.baseline.draw_plus_readback_ms.median;
      const b=comparison.sample_summary.final_candidate.draw_plus_readback_ms.median;
      near(comparison.final_vs_baseline.draw_plus_readback_median_ratio,b/a);
      near(comparison.final_vs_baseline.draw_plus_readback_median_difference_ms,b-a);
      near(comparison.final_vs_baseline.draw_plus_readback_median_percent_change,(b/a-1)*100);
    }
  }
  verify(cost);
  for(const [corrupt,pattern] of [
    [data=>{data.runs[2].shots[0].synchronized_draw_ms[0]+=10;},/timing summary/],
    [data=>{data.runs[2].shots[0].camera.height+=.01;},/timing view mismatch/],
    [data=>{data.runs[0].loaded_source_files[0].sha256='0'.repeat(64);},/cost input hash mismatch/],
    [data=>{data.runs[2].source_commit=data.runs[1].source_commit;},/timing candidate/],
  ]) {
    const changed=structuredClone(cost);corrupt(changed);assert.throws(()=>verify(changed),pattern);
  }
});
