import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {selectSite,siteViews,sitePosition,siteLimits} from '../explorer/site-selection.mjs';
import {loadTerrain} from '../explorer/terrain.js';
import {loadSite} from '../explorer/site-data.mjs';

const json=async path=>JSON.parse(await readFile(new URL('../'+path,import.meta.url),'utf8'));
const metadata=await json('data/terrain/grids.json');

test('only the four site ids are accepted; Apollo is the unchanged default',()=>{
  for(const query of ['', '?site=apollo11','?site=unknown','?site=toString','?site=../luna-17']) assert.equal(selectSite(query),'apollo11');
  for(const id of Object.keys(siteViews)) assert.equal(selectSite('?site='+id),id);
  assert.equal(siteViews.apollo11.utc,'1969-07-21T18:00:00Z');
  assert.equal(siteViews['luna-17'].walk,false);
});

test('site records supply their own positions, equipment and visible limitations',async()=>{
  for(const id of ['change-4','chandrayaan-3','luna-17']) {
    const site=await json('data/sites/'+id+'/site.json');
    assert.deepEqual(sitePosition(site),{latitude_deg:site.registration.latitude_deg,longitude_east_deg:site.registration.longitude_east_deg});
    assert.match(siteLimits(id,site),/registration unvalidated/);
    assert.match(siteLimits(id,site),/No accuracy claimed/);
    assert.match(siteLimits(id,site),/DTM|SLDEM2015/);
  }
});

test('terrain layouts, relative heights, orientation and Apollo fallback with synthetic posts',async t=>{
  const requested=[];
  t.mock.method(globalThis,'fetch',async url=>{
    const file=String(url).split('/').at(-1); requested.push(file);
    if(file==='grids.json') return {ok:true,json:async()=>metadata};
    if(file==='site.json') return {ok:true,json:()=>json(String(url).split('/data/')[1].replace(/^/,'data/'))};
    const meta=Object.values(metadata.grids).find(grid=>grid.file===file);
    assert.ok(meta);
    const bytes=new ArrayBuffer(meta.width*meta.height*2), data=new DataView(bytes);
    for(let j=0;j<meta.height;j++) for(let i=0;i<meta.width;i++) {
      // East rises; north rises. Centre height is 10 m, to detect unwanted rebasing.
      const h=10+(i-(meta.width-1)/2)*meta.spacing_m*.01-(j-(meta.height-1)/2)*meta.spacing_m*.02;
      data.setInt16(2*(j*meta.width+i),Math.round(h/meta.metres_per_dn),true);
    }
    return {ok:true,arrayBuffer:async()=>bytes};
  });
  const apollo=await loadTerrain();
  assert.deepEqual((await loadTerrain('apollo11')).heights,apollo.heights);
  assert.deepEqual((await loadTerrain('unknown')).heights,apollo.heights);
  for(const id of ['change-4','chandrayaan-3','luna-17']) {
    requested.length=0;
    const terrain=await loadTerrain(id), meta=metadata.grids[id+'-regional'];
    assert.equal(terrain.x[0],-meta.half_width_m);
    assert.equal(terrain.z.at(-1),meta.half_width_m);
    assert.equal(terrain.ground(0,0),10);
    assert.ok(terrain.ground(100,0)>terrain.ground(-100,0));
    assert.ok(terrain.ground(0,-100)>terrain.ground(0,100));
    assert.ok(terrain.heights.every(Number.isFinite));
    assert.ok(terrain.heights.length<=apollo.heights.length,'vertex budget no larger than Apollo');
    assert.ok(!requested.some(file=>file.startsWith('apollo')));
    assert.equal(requested.includes(id+'-close.i16'),id!=='luna-17');
    const site=await loadSite(id);
    assert.deepEqual(site.equipment.map(point=>point.id),['lander']);
  }
});
