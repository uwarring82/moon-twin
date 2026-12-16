import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {usableLayers,renderNeighbours,loadNeighbours} from '../explorer/neighbours.mjs';
const config=JSON.parse(readFileSync(new URL('../data/neighbours.json',import.meta.url)));
function fakeSlot(){
  const slot={hidden:true,children:[],ownerDocument:{createElement:()=>({})},replaceChildren(){this.children=[]},append(x){this.children.push(x)}};
  return slot;
}
test('private layers are not shown as published',()=>{
  assert.deepEqual(usableLayers(config),[]);
});
test('both layers appear when available, pinned and https',()=>{
  const layers=usableLayers({layers:config.layers.map(row=>({...row,available:true}))});
  assert.deepEqual(layers.map(row=>row.id),['technical','cultural']);
  assert(config.layers.every(row=>/^[0-9a-f]{8}$/.test(row.pinned_commit)));
  assert.match(config.note,/private/);
});
test('a missing layer is dropped and the other still shows',()=>{
  const slot=fakeSlot();
  assert.equal(renderNeighbours(slot,{layers:[{...config.layers[0],available:true},config.layers[1]]}),1);
  assert.equal(slot.hidden,false);
  assert.equal(slot.children[0].textContent,'Technical layer');
});
test('no layer, a malformed config or a failed load hides the slot',async()=>{
  for(const bad of [null,{},{layers:'x'},{layers:[null,{label:'x',url:'javascript:alert(1)'}]},{layers:[]}]){
    const slot=fakeSlot();
    assert.equal(renderNeighbours(slot,bad),0);
    assert.equal(slot.hidden,true);
  }
  const slot=fakeSlot();
  globalThis.fetch=async()=>{throw new Error('offline')};
  assert.equal(await loadNeighbours(slot),0);
  assert.equal(slot.hidden,true);
});
