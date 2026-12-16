import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFile} from 'node:fs/promises';
import {displayScale,displayScaleGLSL,referenceWhite,logStrength} from '../explorer/display-scale.mjs';

test('relative brightness ramp: black, white, clipping, monotonicity and midtones',()=>{
  const ramp=[-1,0,.01,.1,.18,.5,1,2,100];
  for(const scale of ['linear','logarithmic']) {
    const mapped=ramp.map(x=>displayScale(x,scale));
    assert.equal(mapped[0],0);
    assert.equal(mapped[1],0);
    assert.equal(displayScale(referenceWhite,scale),1);
    assert.deepEqual(mapped.slice(-3),[1,1,1]);
    assert(mapped.every((value,i)=>!i || value>=mapped[i-1]));
    assert(mapped.slice(2,7).every((value,i)=>value>mapped[i+1]));
  }
  assert.equal(displayScale(.18),.18);
  assert(Math.abs(displayScale(.18,'logarithmic')-.6379982859432913)<1e-12);
  assert(Math.abs(displayScale(.01,'logarithmic')-Math.log(2)/Math.log(101))<1e-12);
  for(const x of [.01,.1,.18,.5]) assert(displayScale(x,'logarithmic')>displayScale(x));
});

test('shader uses the pure module constants and curve before display encoding',async()=>{
  assert.match(displayScaleGLSL,new RegExp(`referenceWhite = ${referenceWhite.toFixed(1)}`));
  assert.match(displayScaleGLSL,new RegExp(`logStrength = ${logStrength.toFixed(1)}`));
  assert.match(displayScaleGLSL,/log\(vec3\(1\.0\)\+logStrength\*x\)\/log\(1\.0\+logStrength\)/);
  const shader=await readFile(new URL('../explorer/display-comparison.js',import.meta.url),'utf8');
  assert.match(shader,/\$\{displayScaleGLSL\}/);
  assert(shader.indexOf('displayScale(colour,logarithmic)')<shader.indexOf('#include <colorspace_fragment>'));
  assert.match(shader,/type:T.HalfFloatType,colorSpace:T.LinearSRGBColorSpace/);
  assert.match(shader,/renderer.toneMapping=T.NoToneMapping/);
});
