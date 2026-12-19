// Run with node --test tools/check_globe_sky.mjs tools/check_sky.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {globeSky} from '../explorer/globe-sky.mjs';
import {skyAt, RAD, radiusKm, timeMin, timeMax, uncovered} from '../explorer/ephemeris.mjs';

const near=(actual,expected,tolerance)=>assert.ok(Math.abs(actual-expected)<=tolerance,
  `expected ${expected} ± ${tolerance}, received ${actual}`);

test('geocentric illumination and waxing/waning orientation at USNO primary phases',()=>{
  // https://aa.usno.navy.mil/calculated/moon/phases?year=2026
  // The phases denote ecliptic longitude differences. Lunar latitude and
  // finite solar distance mean the lit fraction need not be exactly 0, ½ or 1.
  for (const [utc,fraction,side] of [
    ['2026-01-03T10:03:00Z',1,0],
    ['2026-01-10T15:48:00Z',.5,-1],
    ['2026-01-18T19:52:00Z',0,0],
    ['2026-01-26T04:47:00Z',.5,1],
  ]) {
    const globe=globeSky(Date.parse(utc));
    near(globe.fraction,fraction,.002);
    if (side) near(globe.sun.lon-globe.earth.lon,side*90,.5);
  }
});

test('globe subpoints reproduce the Explorer sky after applying lunar surface parallax',()=>{
  // check_sky.mjs compares this same surface frame with Horizons at Apollo 11.
  for (const [utc,lat,lon] of [
    ['1969-07-21T18:00:00Z',.67416,23.47314],
    ['2025-03-14T06:58:51Z',.67416,23.47314],
    ['2026-01-18T19:52:00Z',-45,175],
    ['2026-12-19T12:00:00Z',89,-75],
  ]) {
    const date=new Date(utc), globe=globeSky(+date);
    const {bodies}=skyAt(date,{latitude_deg:lat,longitude_east_deg:lon});
    for (const [name,key] of [['Earth','earth'],['Sun','sun']]) {
      const point=globe[key], distance=globe[key+'DistanceKm'];
      const delta=(point.lon-lon)*RAD, phi=point.lat*RAD, site=lat*RAD;
      const x=Math.cos(phi)*Math.cos(delta), east=Math.cos(phi)*Math.sin(delta), z=Math.sin(phi);
      const up=x*Math.cos(site)+z*Math.sin(site), south=x*Math.sin(site)-z*Math.cos(site);
      const local=[distance*east,distance*up-1737.4,distance*south];
      const body=bodies[name];
      local.forEach((value,i)=>near(value,body.distance*body.direction[i],1e-6));
      near(Math.sin(globe[key+'RadiusRad'])*distance,radiusKm[name],1e-8);
    }
  }
});

test('March 2025 total lunar eclipse still has a geometrically full phase',()=>{
  const {earth,sun,earthRadiusRad,sunRadiusRad,fraction}=globeSky(Date.parse('2025-03-14T06:58:51Z'));
  const separation=Math.acos(Math.sin(earth.lat*RAD)*Math.sin(sun.lat*RAD)+
    Math.cos(earth.lat*RAD)*Math.cos(sun.lat*RAD)*Math.cos((earth.lon-sun.lon)*RAD));
  assert.equal(uncovered(sunRadiusRad,earthRadiusRad,separation),0);
  assert.ok(fraction>.9999);
});

test('UTC bounds include the final fractional second of the supported years',()=>{
  for (const ms of [timeMin,0,timeMax+999]) assert.ok(Number.isFinite(globeSky(ms).fraction));
  for (const ms of [timeMin-1,timeMax+1000,NaN,null]) assert.throws(()=>globeSky(ms),RangeError);
});
