// Run with node --test tools/check_sky.mjs. See docs/solar-system.md for the Horizons queries.
import test from 'node:test';
import {adaptGain,visibilityForGain} from '../explorer/vision.mjs';
import assert from 'node:assert/strict';
import {skyAt, eclipseAt, findEclipse, presets, RAD, uncovered, dot, initialObservation, eyesURL} from '../explorer/ephemeris.mjs';

const near=(actual,expected,tolerance)=>assert.ok(Math.abs(actual-expected)<=tolerance,
  `expected ${expected} ± ${tolerance}, received ${actual}`);

test('Eagle touchdown uses the UTC boundary in either direction',()=>{
  const touchdown=Date.parse('1969-07-20T20:17:39.900Z');
  for (const [offset,present] of [[-1,false],[0,true],[1,true],[0,true],[-1,false]]) {
    assert.equal(skyAt(new Date(touchdown+offset)).eaglePresent,present);
  }
});

test('Apollo 11 topocentric azimuth, elevation and angular diameter against Horizons',()=>{
  const references=[
    ['1969-07-21T18:00:00Z','Sun',88.888877874,21.758337363,1889.002],
    ['1969-07-21T18:00:00Z','Earth',274.640780383,58.869443592,6863.463],
    ['2025-03-14T06:58:51Z','Sun',267.968540120,69.318117430,1924.490],
    ['2025-03-14T06:58:51Z','Earth',267.075662986,69.257449896,6580.152],
  ];
  for(const [date,id,az,el,diameterArcsec] of references) {
    const body=skyAt(new Date(date)).bodies[id];
    near(body.azimuth,az,.015); near(body.altitude,el,.015);
    near(2*body.radius/RAD*3600,diameterArcsec,2);
  }
});

test('night, day, celestial frame and finite solar disc visibility',()=>{
  const day=skyAt(new Date(presets['Apollo 11 daylight']));
  const night=skyAt(new Date(presets['Lunar night']));
  const total=skyAt(new Date(presets['Total lunar eclipse']));
  assert(day.sunlight>.9 && day.starVisibility===0);
  assert(night.sunlight===0 && night.earthlight>0 && night.starVisibility===1);
  assert(total.solarFraction===0 && total.sunlight===0 && total.refracted>0);
  for(const sky of [day,night,total]) {
    for(let i=0;i<3;i++) for(let j=0;j<3;j++) near(dot(sky.basis[i],sky.basis[j]),i===j?1:0,1e-10);
    for(const body of Object.values(sky.bodies)) near(Math.hypot(...body.direction),1,1e-10);
  }
  assert.equal(uncovered(.01,.02,0),0);assert.equal(uncovered(.01,.02,.031),1);
  assert(uncovered(.01,.02,.022)>0 && uncovered(.01,.02,.022)<1);
});

test('bidirectional search and geometric contacts against one-minute Horizons series',()=>{
  const event=findEclipse(Date.parse('2025-03-01T00:00:00Z'),1);
  const back=findEclipse(Date.parse('2025-03-15T00:00:00Z'),-1);
  const inside=eclipseAt(Date.parse(presets['Total lunar eclipse']));
  assert.equal(event.type,'Total');
  for(const [key,utc] of Object.entries({start:'04:42:18',totalStart:'05:56:28',
    peak:'07:10:00',totalEnd:'08:23:42',end:'09:37:57'})) {
    near(event[key],Date.parse('2025-03-14T'+utc+'Z'),60000);
    near(back[key],event[key],1000);near(inside[key],event[key],1000);
  }
  assert(findEclipse(event.peak,1).start>event.end);
  assert(findEclipse(event.peak,-1).end<event.start);
  const partial=findEclipse(Date.parse(presets['Apollo 11 daylight']),1);
  assert.equal(partial.type,'Partial');assert.equal(partial.totalStart,null);
  assert(partial.coverage>0 && partial.coverage<1);
});

test('exact UTC and target survive URL handoff, invalid inputs fall back',()=>{
  const {date,target}=initialObservation('?time=2025-03-14T06%3A58%3A51Z&target=Sun');
  assert.equal(date.toISOString(),'2025-03-14T06:58:51.000Z');assert.equal(target,'Sun');
  const nasa=new URL(eyesURL('home',date,600));
  const args=new URLSearchParams(nasa.hash.split('?')[1]);
  assert.equal(args.get('rate'),'600');assert.equal(Date.parse(args.get('time')),+date);
  for(const time of ['bad','2200-01-01T00:00:00Z','2025-05-01T00:00:00']) {
    assert.equal(+initialObservation('?time='+time).date,Date.parse(presets['Apollo 11 daylight']));
  }
});

test('display adaptation is frame-rate independent and stars emerge gradually',()=>{
  assert.equal(adaptGain(undefined,2800,0),2800);
  const halfway=adaptGain(1,2800,4);
  const later=adaptGain(halfway,2800,4);
  assert(halfway>1 && later>halfway && later<2800);
  near(later,adaptGain(1,2800,8),1e-8);
  assert(visibilityForGain(halfway)<visibilityForGain(later));
  assert.equal(adaptGain(later,2800,120),2800);
  const bright=adaptGain(2800,1,.1);
  assert(bright>=1 && bright<=1.5);
  assert.equal(adaptGain(bright,1,6),1);
});
