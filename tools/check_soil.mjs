import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {absorbedFlux,argonPressurePa,argonResidence,argonStep,samplePatch,soilAt} from '../explorer/soil.mjs';
import {presets,skyAt,solarAt} from '../explorer/ephemeris.mjs';
import {grainPosition,makeStride} from '../explorer/footsteps.mjs';

const flat={normal:[0,1,0],horizon:Array(48).fill(0)};
const near=(a,b,tol=1e-10)=>assert.ok(Math.abs(a-b)<=tol,`${a} vs ${b}`);

test('terrain slope and surveyed ridges affect absorbed sunlight',()=>{
  const geometry={x:[-100,100],z:[-100,100]};
  const slope=samplePatch({...geometry,ground:x=>.2*x},0,0);
  near(slope.normal[0],-.2/Math.hypot(1,.2));
  near(slope.horizon[12],Math.atan(.2));
  near(slope.horizon[36],0);
  const ridge=samplePatch({...geometry,ground:x=>x>20&&x<50?8:0},0,0);
  const angle=.13;
  const light={beam:1,sun:{altitude:angle*180/Math.PI,radius:.00465,azimuth:90,direction:[Math.cos(angle),Math.sin(angle),0]}};
  assert(absorbedFlux(flat,light)>150);
  assert.equal(absorbedFlux(ridge,light),0);
  for(const date of Object.values(presets)) {
    const utc=new Date(date);
    near(solarAt(utc).sunlight,skyAt(utc).sunlight);
  }
});

test('the UTC eclipse cools the surface with finite lag and rewinds reproducibly',()=>{
  const at=t=>soilAt(Date.parse('2025-03-14T'+t+'Z'),flat);
  const before=at('04:30:00'), ingress=at('06:00:00'), middle=at('06:58:51'), late=at('08:15:00');
  const recovered=at('11:00:00');
  assert.equal(ingress.absorbed,0); assert.equal(late.absorbed,0);
  assert(before.absorbed>1000);
  assert(before.temperature>ingress.temperature && ingress.temperature>middle.temperature && middle.temperature>late.temperature);
  assert(recovered.temperature>late.temperature+100);
  assert.deepEqual(at('06:58:51'),middle);
  assert.equal(middle.history.at(-1)[0]-middle.history[0][0],6*3600000);
  assert.equal(middle.history.at(-1)[0],Date.parse(presets['Total lunar eclipse']));
  assert(middle.history.every((point,i,arr)=>!i || point[0]>arr[i-1][0]));
});

test('adsorbed tracer remains longer on cold grains, and both stores stay bounded',()=>{
  for(const t of [85,95,120,165,300,400]) {
    const release=1/argonResidence(t);
    const eq=release/(release+1/300);
    for(const initial of [0,.5,1]) {
      near(argonStep(initial,t,0),initial);
      const gas=argonStep(initial,t,120);
      assert(gas>=0 && gas<=1);
      near(argonStep(gas,t,180),argonStep(initial,t,300));
      near(argonStep(initial,t,1e7),eq);
    }
  }
  assert(argonResidence(95)>300 && argonResidence(300)<1e-6);
  const night=soilAt(Date.parse(presets['Lunar night']),flat);
  const day=soilAt(Date.parse(presets['Apollo 11 daylight']),flat);
  assert(day.temperature>night.temperature+100 && night.gas<day.gas && night.absorbed===0);
});

test('footfalls follow accepted metres, alternate, and reset cleanly at a waypoint',()=>{
  const trail=segments=>{
    const stride=makeStride(), marks=[];
    let z=0;
    for(const delta of segments) {stride.walk(0,z,0,z-delta,0,(...args)=>marks.push(args));z-=delta;}
    return marks;
  };
  const full=trail([2.5]), divided=trail([0,.1,.4,.7,.5,.8]);
  assert.equal(full.length,4); assert.deepEqual(full.map(p=>p[3]),[1,-1,1,-1]);
  full.forEach((p,i)=>p.forEach((v,j)=>near(divided[i][j],v)));
  const stride=makeStride(), marks=[];
  stride.walk(0,0,0,.2,0,()=>assert.fail());
  stride.reset();
  stride.walk(100,100,100,100.16,0,()=>assert.fail());
  stride.walk(100,100.16,100,100.5,0,(...p)=>marks.push(p));
  assert.equal(marks.length,1); near(marks[0][1],100.35);
});

test('kicked grains reach the predicted apex and fall through the launch height',()=>{
  const gravity=JSON.parse(readFileSync(new URL('../data/body.json',import.meta.url))).parameters.surface_gravity.value;
  const g={x:1,y:3,z:-2,vx:.6,vy:.81,vz:-.2};
  near(grainPosition(g,.5,gravity)[1],3+.81**2/(2*gravity));
  const [x,y,z]=grainPosition(g,1,gravity);
  near(y,3);near(x,1.6);near(z,-2.2);
  assert(grainPosition(g,1.01,gravity)[1]<3);
});

test('modeled equivalent Ar momentum flux scales with inventory and gravity',()=>{
  const gravity=JSON.parse(readFileSync(new URL('../data/body.json',import.meta.url))).parameters.surface_gravity.value;
  const full=argonPressurePa(1,gravity);
  near(full*1e12,10.75,.02);
  assert.equal(argonPressurePa(0,gravity),0);
  near(argonPressurePa(.5,gravity)/full,.5);
  near(argonPressurePa(1,gravity/2)/full,.5);
});

test('thermal discretization and initialization are exposed for sensitivity checks',()=>{
  const at=Date.parse('2025-03-14T06:58:51Z');
  const five=soilAt(at,flat), half=soilAt(at,flat,{stepMs:150000}), quarter=soilAt(at,flat,{stepMs:75000});
  // A numerical convergence check, not an observational temperature accuracy.
  assert(Math.abs(half.temperature-quarter.temperature)<Math.abs(five.temperature-half.temperature));
  assert(Math.abs(half.temperature-quarter.temperature)<2);
  const alternate=soilAt(at,flat,{warmupHours:96,initialTemperature:120});
  assert(Math.abs(five.temperature-alternate.temperature)<.1);
  const night=Date.parse('1969-08-10T00:00:00Z');
  assert(Math.abs(soilAt(night,flat).temperature-soilAt(night,flat,{warmupHours:720,initialTemperature:120}).temperature)<.1);
  for(const ms of [night,Date.parse('2025-03-14T07:00:00Z')]) {
    assert(Math.abs(soilAt(ms,flat).temperature-soilAt(ms-1,flat).temperature)<.001);
  }
  assert.throws(()=>soilAt(at,flat,{stepMs:0}),RangeError);
  assert.throws(()=>soilAt(at,flat,{warmupHours:1}),RangeError);
  assert.throws(()=>soilAt(at,flat,{stepMs:110000}),RangeError);
  const short=soilAt(at,flat,{warmupHours:6});
  assert.equal(short.history.at(-1)[0]-short.history[0][0],6*3600000);
});
