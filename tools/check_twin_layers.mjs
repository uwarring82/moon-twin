import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import {swatchCode,twinReview} from '../explorer/twin-layers.mjs';
import {readFileSync} from 'node:fs';
import {reviews,twinData} from '../explorer/mission-context.mjs';
import {displayScale} from '../explorer/display-scale.mjs';
import {usableLayers} from '../explorer/neighbours.mjs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const json=path=>JSON.parse(read(path));
const earthPin=json('docs/earth-routes.json');

test('the guide, dialog and evidence manifest agree on every exhibit',()=>{
  const manifest=json('knowledge/manifest.json');
  const pages=read('docs/mission-artifacts.html');
  for(const item of manifest.mission_archive.artifacts) {
    assert.equal(reviews[item.site][item.id],item.review_summary);
    const article=pages.split('id="'+item.site+'-'+item.id+'"')[1].split('</article>')[0];
    assert.ok(article.includes(item.review_summary));
  }
  assert.equal(Object.values(reviews).flatMap(Object.keys).length,manifest.mission_archive.artifacts.length);
});

test('each comparison joins two public records and attributes its interpretation',()=>{
  assert.deepEqual(twinData,json('docs/layers.json'));
  assert.equal(twinData.version,2);
  const html=read('docs/layers.html');
  const seen=new Set(),routes=new Set();
  for(const {id,theme,moon,earth,sources,body,question} of twinData.pairs) {
    assert.ok(!seen.has(id) && /^[a-z-]+$/.test(id));
    seen.add(id);
    assert.ok(twinData.themes[theme] && body && question && sources.length>=2);
    assert.ok(reviews[moon.site][moon.artifact]);
    assert.ok(earthPin.routes.includes(earth.record));
    assert.ok(earth.find.selector.startsWith('#nmNote ') && earth.find.text);
    const artifact=json('data/originals/'+moon.site+'-artifacts.json').artifacts.find(x=>x.id===moon.artifact);
    assert.equal(moon.find.selector,'#record-text');
    assert.ok(moon.find.text && artifact.story.includes(moon.find.text),id);
    assert.ok(!json('data/neighbours.json').layers.some(row=>row.id===theme));
    assert.ok(html.includes('surface.html?site='+moon.site+'&amp;artifact='+moon.artifact+'"'));
    assert.ok(html.includes('earth-twin/#place/point-nemo/'+earth.record+'"'));
    for(const source of sources) {
      assert.equal(new URL(source.url).protocol,'https:');
      assert.ok(source.label);
    }
    for(const key of [moon.site+'/'+moon.artifact,earth.record]) {
      assert.ok(!routes.has(key),'ambiguous default comparison '+key);
      routes.add(key);
    }
  }
  assert.deepEqual(new Set(twinData.pairs.map(p=>p.theme)),new Set(['perception','instruments','stories']));
  const {layers}=json('data/neighbours.json');
  for(const row of layers.filter(r=>!r.available)){
    assert.ok(!html.includes(row.url) && !JSON.stringify(twinData).includes(row.url));
  }
  const prototype=layers.find(r=>r.available);
  for(const changed of [{available:undefined},{available:'true'},{pinned_commit:''}]){
    assert.equal(usableLayers({layers:[{...prototype,...changed}]}).length,0);
  }
});

test('the perception exercise uses the lunar reference scale, including black and white',()=>{
  for(const x of [0,.01,.05,.5,1]){
    assert.equal(displayScale(x,'linear'),x);
    assert.ok(Math.abs(displayScale(x,'logarithmic')-Math.log(1+100*x)/Math.log(101))<1e-12);
  }
});

test('comparison status agrees in the queue, manifest, field guide and browser',()=>{
  const queue=read('knowledge/review-queue.md').split('## Editorial comparisons (')[1];
  const html=read('docs/layers.html');
  const manifest=json('knowledge/manifest.json');
  for(const item of twinData.pairs){
    const status=item.review_status;
    assert.deepEqual(manifest.comparisons.find(p=>p.id===item.id).review_status,status);
    assert.equal(queue.includes('[`'+item.id+'`]'),status.state==='human-review-pending');
    const card=html.split('<section id="'+item.id+'"')[1].split('</section>')[0];
    assert.ok(card.includes(twinReview(status)));
  }
  assert.equal(twinReview({state:'human-reviewed',reviewer:'J. Smith',date:'2026-12-01'}),'Human review by J. Smith on 2026-12-01.');
  assert.equal(twinReview({state:'not-recorded'}),'Human review status was not recorded.');
});

test('sRGB encoding follows both curves, with no transfer applied to the printed values',()=>{
  for(const [x,expected] of [[0,[0,0]],[.05,[63,167]],[.5,[188,238]],[1,[255,255]]]){
    assert.deepEqual(['linear','logarithmic'].map(scale=>swatchCode(displayScale(x,scale))),expected);
  }
  assert.equal(swatchCode(.0031308),10);
});

test('Point Nemo accepts every destination at the pinned Earth Twin revision',
  {skip:!process.env.EARTH_TWIN_DIR},()=>{
    const bytes=execFileSync('git',['-C',process.env.EARTH_TWIN_DIR,'show',earthPin.commit+':'+earthPin.path]);
    assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),earthPin.blob);
    const routes=runInNewContext(bytes.toString()+'\nNemoData',{}, {timeout:1000});
    assert.deepEqual([...routes.pages,...routes.photos],earthPin.routes);
    for(const {earth} of twinData.pairs){
      const hash='#place/point-nemo/'+earth.record;
      assert.equal(routes.link(earth.record),hash);
      assert.equal(routes.route(hash).id,earth.record);
    }
    assert.equal(routes.route('#place/point-nemo/missing'),null);
});
