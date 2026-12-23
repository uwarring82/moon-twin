import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reviews,twinData} from '../explorer/mission-context.mjs';
import {displayScale} from '../explorer/display-scale.mjs';
import {usableLayers} from '../explorer/neighbours.mjs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const json=path=>JSON.parse(read(path));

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
  assert.equal(twinData.version,1);
  const html=read('docs/layers.html');
  const seen=new Set(),routes=new Set();
  for(const {id,layer,moon,earth,sources,body,question} of twinData.pairs) {
    assert.ok(!seen.has(id) && /^[a-z-]+$/.test(id));
    seen.add(id);
    assert.ok(twinData.layers[layer] && body && question && sources.length>=2);
    assert.ok(reviews[moon.site][moon.artifact]);
    assert.match(earth.record,/^[a-z-]+$/);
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
  assert.deepEqual(new Set(twinData.pairs.map(p=>p.layer)),new Set(['human-vision','technical','cultural']));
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
