import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {skyAt,solarAt,moonFrame,initialObservation} from '../explorer/ephemeris.mjs';
import {siteViews,sitePosition} from '../explorer/site-selection.mjs';
import {MakeTime} from '../explorer/vendor/astronomy-2.1.19.mjs';

test('Apollo frame and sky retain the original coordinate defaults exactly',()=>{
  const date=new Date(siteViews.apollo11.utc), position={longitude_east_deg:23.47314,latitude_deg:.67416};
  assert.deepEqual(skyAt(date),skyAt(date,position));
  assert.deepEqual(solarAt(date),solarAt(date,position));
  assert.equal(initialObservation('').date.toISOString(),date.toISOString());
});

for(const id of ['change-4','chandrayaan-3','luna-17']) test(id+' frame, daylight start and shared solar geometry',async()=>{
  const site=JSON.parse(await readFile(new URL('../data/sites/'+id+'/site.json',import.meta.url),'utf8'));
  const position=sitePosition(site), date=new Date(siteViews[id].utc), sky=skyAt(date,position);
  for(const query of ['', '?time=invalid', '?time=2019-01-03T12:00:00']) {
    assert.equal(+initialObservation(query,siteViews[id].utc).date,+date);
  }
  assert.ok(sky.bodies.Sun.altitude>0,'chosen mission UTC must be in daylight');
  assert.deepEqual(sky.bodies.Sun,solarAt(date,position).sun);
  assert.notDeepEqual(sky.bodies.Sun.direction,skyAt(date).bodies.Sun.direction);
  const frame=moonFrame(MakeTime(date),position);
  const up=frame.project(frame.up);
  assert.ok(Math.abs(up[0])<1e-12 && Math.abs(up[1]-1)<1e-12 && Math.abs(up[2])<1e-12);
  // Orthogonal local frames preserve angles between celestial directions.
  const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0);
  const basis=[[1,0,0],[0,1,0],[0,0,1]].map(frame.project);
  for(let i=0;i<3;i++) for(let j=0;j<3;j++) assert.ok(Math.abs(dot(basis[i],basis[j])-(i===j?1:0))<1e-12);
  if(id==='change-4') assert.ok(sky.bodies.Earth.altitude<0,'farside Earth below horizon');
});
