import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {panelAppearance,panelTextures,panelTone} from '../explorer/panels.mjs';

test('panel textures are repeatable, seamed and nearly flat',()=>{
  const {tone,normal}=panelTextures(),size=panelAppearance.textureSize;
  assert.equal(tone.length,4*size*size);
  assert.deepEqual(panelTextures(),{tone,normal});
  const seam=Math.round(255*panelAppearance.seamTone);
  let seams=0;
  for(let k=0;k<tone.length;k+=4) {
    if(tone[k]===seam) seams++;
    assert.ok(tone[k]>=seam-1&&tone[k+3]===255);
    const [x,y,z]=[0,1,2].map(c=>normal[k+c]/127.5-1);
    assert.ok(Math.abs(Math.hypot(x,y,z)-1)<.02&&z>.98);
  }
  assert.ok(seams>size*4&&seams<size*size/10,`${seams} seam pixels`);
});

test('skin tones apply to the named source materials only',()=>{
  const glb=name=>{
    const file=readFileSync(new URL(`../explorer/assets/${name}`,import.meta.url));
    return JSON.parse(file.subarray(20,20+file.readUInt32LE(12))).materials.map(m=>m.name);
  };
  const names=glb('eagle-landed.glb');
  for(const prefix of Object.keys(panelAppearance.tones))
    assert.ok(names.some(n=>n.startsWith(prefix)),`${prefix} is in the model`);
  for(const name of names.filter(n=>/^blinn(1|9|1[02]|5|6|7|8)SG/.test(n)))
    assert.equal(panelTone(name),undefined,name);
});
