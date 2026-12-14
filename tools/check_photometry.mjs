import assert from 'node:assert/strict';
import test from 'node:test';
import {LUNAR_PHOTOMETRY,hapkeReflectance,lunarRelative,lunarPhotometryGLSL,applyLunarPhotometry} from '../explorer/photometry.mjs';

const rad=degrees=>degrees*Math.PI/180;
// Geometry from incidence, emission and azimuth between the two planes.
const geometry=(i,e,psi)=>[Math.cos(rad(i)),Math.cos(rad(e)),
  Math.cos(rad(i))*Math.cos(rad(e))+Math.sin(rad(i))*Math.sin(rad(e))*Math.cos(rad(psi))];
const angles=[0,5,30,45,60,75,85,89.9];
const azimuths=[0,45,90,135,180];

test('site parameters are the recorded map cell',()=>{
  const {w,b,c,Bs0,hs,thetaBar}=LUNAR_PHOTOMETRY;
  assert.deepEqual([w,b,c,Bs0,hs,thetaBar],[.2224,.2543,.16,1.9933,.0597,23.657]);
});

test('the reference geometry keeps the previous Lambert brightness',()=>{
  assert.ok(Math.abs(lunarRelative(Math.cos(rad(30)),1,Math.cos(rad(30)))-Math.cos(rad(30)))<1e-12);
});

test('reflectance is finite, non-negative and reciprocal',()=>{
  for(const i of angles)for(const e of angles)for(const psi of azimuths) {
    const [mu0,mu,cosG]=geometry(i,e,psi);
    const forward=hapkeReflectance(mu0,mu,cosG),back=hapkeReflectance(mu,mu0,cosG);
    assert.ok(Number.isFinite(forward)&&forward>=0,`${i} ${e} ${psi}: ${forward}`);
    // Helmholtz reciprocity of I/F: r(i,e)/mu0 equals r(e,i)/mu.
    assert.ok(Math.abs(forward/mu0-back/mu)<=2e-6*Math.max(forward/mu0,1e-9),`reciprocity ${i} ${e} ${psi}`);
  }
});

test('opposition surge brightens ground seen along the sunlight',()=>{
  // Same incidence; looking down-Sun (phase 0) against looking across (90 degrees azimuth).
  const downSun=lunarRelative(...geometry(75,75,0)),across=lunarRelative(...geometry(75,75,90));
  const upSun=lunarRelative(...geometry(75,75,180));
  assert.ok(downSun>1.8*across,`${downSun} ${across}`);
  assert.ok(across>upSun*.8,`${across} ${upSun}`);
});

test('the shader patch replaces direct lighting once and fails loudly',()=>{
  const shader={fragmentShader:'a\n#include <lights_physical_pars_fragment>\nb'};
  applyLunarPhotometry(shader);
  assert.match(shader.fragmentShader,/#define RE_Direct RE_Direct_Lunar/);
  assert.ok(lunarPhotometryGLSL.includes('lunarRelative'));
  assert.throws(()=>applyLunarPhotometry({fragmentShader:'nothing'}),/missing/);
});
