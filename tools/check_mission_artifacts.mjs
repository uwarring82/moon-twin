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

// Compare quantities as whole tokens in linked statements. A bare "23" in a
// date cannot support 23 measurements. Never use titles, URLs or source IDs.
function quantities(text) {
  const normalized=text.replace(/(?<=\d),(?=\d{3}\b)/g,'')
    .replace(/\b(\w+) (\d{1,2}), (\d{4})\b/g,'$2 $1 $3')
    .replace(/\bOct\b/g,'October')
    .replace(/\bmeters?\b/g,'m').replace(/\bnanoseconds?\b/g,'ns')
    .replace(/μGy per hour/g,'μGy/hour').replace(/\b(stops|discrete points)\b/g,'measurements')
    .replace(/\b(?:Yutu-2|Lunokhod 1)\b/g,''); // Vehicle names, not measurements.
  // Keep the entire date, range, stated precision, uncertainty and unit together.
  return normalized.match(/M\d+LR|\d{1,2}:\d{2} UTC|\d{1,2} [A-Z][a-z]+ \d{4}\b|[−-]?\d+(?:\.\d+)?(?:(?:–| ± )\d+(?:\.\d+)?)?(?: (?:μGy\/hour|km|cm|mm|nm|m|ns|K|°C|measurements|observations|lunar days)\b)?/gu)??[];
}

function checkNumbers(item,claims) {
  const statements=item.evidence.map(({href})=>claims.find(c=>c.id===href.split('#')[1]).statement);
  const supported=new Set(statements.flatMap(quantities));
  let prose=item.story+'\n'+item.note;
  for(const {text,locator} of item.image_readings??[]) {
    assert.ok(text.trim() && locator.trim() && prose.includes(text),item.id+' stale image reading: '+text);
    prose=prose.replace(text,' ');
  }
  for(const value of quantities(prose)) {
    assert.ok(supported.has(value),item.id+' unsupported quantity: '+value);
  }
}

test('figure checks reject wrong units, precision, dates, missing sources and stale image readings',()=>{
  const claims=read('data/knowledge/chandrayaan-3.json').claims;
  const items=read('data/originals/chandrayaan-3-artifacts.json').artifacts;
  const item=id=>items.find(a=>a.id===id);
  for(const [id,field,from,to] of [
    ['hop','story','30–40 cm','30–40 m'],
    ['reflector','story','94,503.40','94,503.4'],
    ['lander','note','23 August 2023','24 August 2023'],
    ['rover','story','23 stops','50 stops'],
    ['libs','story','500.95','500.9'],
    ['ilsa','story','25 August','26 August']
  ]) {
    const changed={...item(id),[field]:item(id)[field].replace(from,to)};
    assert.throws(()=>checkNumbers(changed,claims),/unsupported quantity|stale image reading/);
  }
  const lander=item('lander');
  const evidence=lander.evidence.filter(e=>!e.href.endsWith('#ch3-touchdown-time-disagreement'));
  assert.throws(()=>checkNumbers({...lander,evidence},claims),/unsupported quantity: 12:34 UTC/);
});

test('Vikram exhibits distinguish the landing time, hop distances, soil samples and published image width',()=>{
  const claims=read('data/knowledge/chandrayaan-3.json').claims;
  const items=read('data/originals/chandrayaan-3-artifacts.json').artifacts;
  const claim=id=>claims.find(c=>c.id===id);
  const coordinates=claim('ch3-landing-coordinates');
  assert.doesNotMatch(JSON.stringify(coordinates),/14:34/);
  assert.match(coordinates.statement,/published image.*1738 m.*halo/i);
  const time=claim('ch3-touchdown-time-disagreement');
  assert.match(time.statement,/12:34 UTC.*18:04.*UTC\+05:30.*14:34 UTC.*outlier/);
  assert.ok(time.evidence.some(e=>e.relation==='qualifies' && e.excerpt.includes('14:34 UTC')));
  const hop=claim('ch3-lander-hop');
  assert.match(hop.statement,/30–40 cm.*50 cm northwest/);
  assert.ok(hop.evidence.some(e=>e.excerpt.includes('30-40 cm')));
  assert.ok(hop.evidence.some(e=>e.excerpt.includes('50 cm') && e.excerpt.includes('northwest')));
  const rover=items.find(a=>a.id==='rover');
  assert.ok(rover.evidence.some(e=>e.href.endsWith('#ch3-apxs-highland-composition')));
});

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
      checkNumbers(item,claims);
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
