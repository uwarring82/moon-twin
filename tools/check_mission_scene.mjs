import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {loadTerrain,terrainObstruction} from '../explorer/terrain.js';
import {makeLander} from '../explorer/lander-exhibits.mjs';
import {makeRover} from '../explorer/rover-exhibits.mjs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url));
const sites=['change-4','chandrayaan-3','luna-17'];

test('archive previews are small, local derivatives with the original credit and rights',()=>{
  const rows=read('data/asset-provenance.tsv').toString().split('\n').map(line=>line.split('\t'));
  for(const site of sites) {
    const {artifacts}=JSON.parse(read('data/originals/'+site+'-artifacts.json'));
    for(const {media:m} of artifacts) {
      const thumb=m.path.replace(/\.[a-z]+$/,'-thumb.webp'), bytes=read(thumb);
      assert.equal(bytes.toString('ascii',8,12),'WEBP');
      assert.ok(bytes.length<16*1024,thumb);
      const row=rows.find(([path])=>path===thumb);
      assert.ok(row,thumb);
      assert.equal(row[1],createHash('sha256').update(bytes).digest('hex'));
      assert.deepEqual([row[2],row[4],row[6],row[7],row[8]],
        [m.credit,m.path,m.rights,m.terms,m.sha256+' '+m.path]);
    }
  }
});

test('a diagonal crest can hide the marker even when every grid crossing is clear',()=>{
  const terrain={x:[0,2],z:[0,1],ground:(x,z)=>1-Math.abs(x/2+z-1)};
  const eye={x:0,y:.9,z:0}, marker={x:2,y:.9,z:1};
  assert.ok(Math.abs(terrainObstruction(terrain,eye,marker)-.1)<1e-10);
  assert.ok(terrainObstruction(terrain,marker,eye)>0);
  assert.ok(terrainObstruction(terrain,eye,{...eye,y:2})<0);
});

test('Chang’e 4 marker is behind terrain from 141 m east and 141 m south in Walk mode',async t=>{
  t.mock.method(globalThis,'fetch',async url=>new Response(readFileSync(url)));
  const terrain=await loadTerrain('change-4');
  const marker={x:0,z:0,y:terrain.ground(0,0)+2};
  const eye={x:141,z:141,y:terrain.ground(141,141)+1.65};
  assert.ok(Math.abs(terrainObstruction(terrain,eye,marker)-1.112)<.001);
  assert.ok(terrainObstruction(terrain,{...eye,y:eye.y+200},marker)<0);
});

function parts(model,name,count) {
  const boxes=model.userData.parts.filter(p=>p.name===name).map(p=>p.bounds);
  assert.equal(boxes.length,count,name);
  for(const box of boxes) assert.ok(!box.isEmpty() && [...box.min,...box.max].every(Number.isFinite));
  return boxes;
}
for(const site of sites) test(site+' wheel assemblies and deployment hardware',()=>{
  const rover=makeRover(site), lander=makeLander(site);
  const lunokhod=site==='luna-17', n=lunokhod?8:6;
  const wheels=parts(rover,'drive-wheel',n);
  assert.equal(wheels.filter(w=>w.max.x<0).length,n/2);
  assert.equal(wheels.filter(w=>w.min.x>0).length,n/2);
  for(const [i,w] of wheels.entries())
    assert.ok(wheels.slice(i+1).every(other=>!w.intersectsBox(other)),'distinct drive wheels');
  const [tail]=parts(rover,'measuring-wheel',lunokhod?1:0);
  if(lunokhod) {
    assert.ok(wheels.every(w=>tail.min.z<w.min.z && !tail.intersectsBox(w)));
    const ramps=parts(lander,'ramp-set',2);
    assert.ok(ramps.some(b=>b.max.z<0) && ramps.some(b=>b.min.z>0),'opposite exits');
  } else if(site==='chandrayaan-3') {
    parts(lander,'ramp',1);
    parts(lander,'solar-array',3);
  } else {
    const rails=parts(lander,'ramp-rail',2);
    assert.ok(rails.some(b=>b.max.x<0) && rails.some(b=>b.min.x>0));
  }
});
