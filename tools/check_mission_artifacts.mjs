import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {Box3} from '../explorer/vendor/three.module.min.js';
import {makeLander} from '../explorer/lander-exhibits.mjs';
import {makeRover} from '../explorer/rover-exhibits.mjs';

const root=new URL('../',import.meta.url);
const bytes=path=>readFileSync(new URL(path,root));
const read=path=>JSON.parse(bytes(path));
const provenance=bytes('data/asset-provenance.tsv').toString().split('\n').map(line=>line.split('\t'));

test('script-free guide matches the same records as the explorer',()=>{
  execFileSync('python3',['-B','tools/build_mission_guide.py','--check'],{cwd:root});
});
for(const site of ['change-4','chandrayaan-3','luna-17']) {
  test(site+' records point to licensed local assets and site-specific claim anchors',()=>{
    const data=read('data/originals/'+site+'-artifacts.json');
    assert.equal(data.site,site);
    const claims=read('data/knowledge/'+site+'.json').claims;
    const ids=data.artifacts.map(a=>a.id);
    assert.deepEqual(ids.slice(0,2),['lander','rover']);
    assert.equal(new Set(ids).size,ids.length);
    for(const item of data.artifacts) {
      assert.match(item.id,/^[a-z0-9-]+$/);
      assert.ok(item.title && item.alt && item.story && item.note && item.evidence.length);
      if(['lander','rover'].includes(item.id)) assert.ok(item.modelNote && item.modelContext);
      const m=item.media;
      assert.match(m.path,/^explorer\/assets\/[a-z0-9-]+\.(jpg|webp|svg|png)$/);
      const raw=bytes(m.path);
      assert.equal(raw.length,m.bytes);
      assert.equal(createHash('sha256').update(raw).digest('hex'),m.sha256);
      assert.match(m.source,/^https:\/\//);
      if(!m.path.endsWith('.svg')) {
        assert.match(m.download,/^https:\/\//);
        assert.ok(Number.isFinite(Date.parse(m.retrieved_utc)));
      }
      const row=provenance.find(([path])=>path===m.path);
      assert.deepEqual(row.slice(1,8),[m.sha256,m.credit,item.title,m.download??m.source,m.processing,m.rights,m.terms]);
      for(const {href} of item.evidence) {
        const [file,id]=href.split('#');
        const claim=claims.find(c=>c.id===id);
        assert.ok(claim,href);
        assert.equal(file,'knowledge/entities/'+claim.entity_id+'.html');
        assert.ok(bytes(file).toString().includes('id="'+id+'"'));
      }
      for(const {href} of item.links) {
        if(href.startsWith('https://')) continue;
        const url=new URL(href,root);
        assert.equal(url.pathname,new URL('surface.html',root).pathname);
        const other=url.searchParams.get('site'), artifact=url.searchParams.get('artifact');
        if(other==='apollo11') assert.equal(artifact,'lrrr');
        else assert.ok(read('data/originals/'+other+'-artifacts.json').artifacts.some(a=>a.id===artifact));
      }
    }
  });
  test(site+' illustration geometry is finite and independent of terrain and UTC',()=>{
    for(const make of [makeLander,makeRover]) {
      const group=make(site);
      const box=new Box3().setFromObject(group);
      assert.ok(!box.isEmpty() && [...box.min,...box.max].every(Number.isFinite));
      let meshes=0;
      group.traverse(mesh=>{
        if(!mesh.isMesh) return;
        meshes++;
        const {attributes,index}=mesh.geometry;
        for(const a of Object.values(attributes)) assert.ok(a.array.every(Number.isFinite));
        if(index) assert.ok(index.array.every(i=>i<attributes.position.count));
        if(mesh.isInstancedMesh) assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
      });
      assert.ok(meshes>0 && meshes<=40);
    }
  });
}
