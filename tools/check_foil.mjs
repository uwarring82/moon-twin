import assert from 'node:assert/strict';
import test from 'node:test';
import {foilAppearance,crinkleNormals} from '../explorer/foil.mjs';

test('foil normals are repeatable unit vectors facing outward',()=>{
  const data=crinkleNormals(),size=foilAppearance.textureSize;
  assert.equal(data.length,4*size*size);
  assert.deepEqual(data,crinkleNormals());
  let tilted=0;
  for(let k=0;k<data.length;k+=4) {
    const [x,y,z]=[0,1,2].map(c=>data[k+c]/127.5-1);
    assert.ok(Math.abs(Math.hypot(x,y,z)-1)<.02&&z>.7&&data[k+3]===255);
    if(Math.hypot(x,y)>.1) tilted++;
  }
  assert.ok(tilted>size*size/2,'most of the blanket is creased');
});
