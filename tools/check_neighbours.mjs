import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {usableLayers,renderNeighbours,loadNeighbours} from '../explorer/neighbours.mjs';
const config=JSON.parse(readFileSync(new URL('../data/neighbours.json',import.meta.url)));
function fakeSlot(){
  const slot={hidden:true,children:[],ownerDocument:{createElement:()=>({})},replaceChildren(){this.children=[]},append(x){this.children.push(x)}};
  return slot;
}
test('only the public human-vision prototype is shown today',()=>{
  assert.deepEqual(usableLayers(config).map(row=>row.id),['human-vision']);
  const slot=fakeSlot();
  assert.equal(renderNeighbours(slot,config),1);
  assert.equal(slot.hidden,false);
  assert.equal(slot.children[0].textContent,'Human vision model (research prototype, not used here)');
  assert.equal(slot.children[0].href,'https://github.com/uwarring82/human-vision-model');
});
test('private layers stay unavailable and hidden',()=>{
  const layers=config.layers.filter(row=>row.id!=='human-vision');
  assert.deepEqual(layers.map(row=>row.id),['technical','cultural']);
  assert(layers.every(row=>row.available===false));
  const slot=fakeSlot();
  assert.equal(renderNeighbours(slot,{layers}),0);
  assert.equal(slot.hidden,true);
});
test('all three entries appear when available, pinned and https',()=>{
  const layers=usableLayers({layers:config.layers.map(row=>({...row,available:true}))});
  assert.deepEqual(layers.map(row=>row.id),['technical','cultural','human-vision']);
  assert(config.layers.every(row=>/^[0-9a-f]{8}$/.test(row.pinned_commit)));
  assert.match(config.note,/private/);
});
test('missing and malformed entries leave the public prototype visible',()=>{
  const slot=fakeSlot();
  const humanVision=config.layers.find(row=>row.id==='human-vision');
  for(const layers of [[humanVision],[null,{...config.layers[0],available:true,url:''},humanVision]]){
    assert.equal(renderNeighbours(slot,{layers}),1);
    assert.equal(slot.hidden,false);
    assert.equal(slot.children[0].textContent,humanVision.label);
  }
});
test('no layer or a malformed config hides and clears the slot',()=>{
  for(const bad of [null,{},{layers:'x'},{layers:[null,{label:'x',url:'javascript:alert(1)'}]},{layers:[]}]){
    const slot=fakeSlot();
    renderNeighbours(slot,config);
    assert.equal(renderNeighbours(slot,bad),0);
    assert.equal(slot.hidden,true);
    assert.deepEqual(slot.children,[]);
  }
});
test('a failed load hides and clears previously shown links',async(t)=>{
  const slot=fakeSlot();
  renderNeighbours(slot,config);
  t.mock.method(globalThis,'fetch',async()=>{throw new Error('offline')});
  assert.equal(await loadNeighbours(slot),0);
  assert.equal(slot.hidden,true);
  assert.deepEqual(slot.children,[]);
});
