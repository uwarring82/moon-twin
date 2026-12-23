import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {skyAt,solarAt,moonFrame,initialObservation,timeMin,timeMax,RAD,radiusKm} from '../explorer/ephemeris.mjs';
import {globeSky} from '../explorer/globe-sky.mjs';
import {skyLunarRadiusM,earthAtmosphereScale,horizonSine} from '../explorer/sky.js';
import {siteFlightCeilingM} from '../explorer/site-scene.js';
import {loadTerrain} from '../explorer/terrain.js';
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

// Chosen bounds for the geometric check, not fitted extrema of the ephemeris.
const maxLon=8.5, maxLat=7.5, minDistanceKm=350000;
test('daily sub-Earth samples stay inside the Chang’e 4 libration and range bounds',()=>{
  for(let ms=timeMin;ms<=timeMax;ms+=86400000) {
    const {earth,earthDistanceKm}=globeSky(ms);
    if(!(Math.abs(earth.lon)<=maxLon && Math.abs(earth.lat)<=maxLat && earthDistanceKm>=minDistanceKm))
      assert.fail('Earth outside assumed bounds at '+new Date(ms).toISOString());
  }
});

test('the entire Earth stays behind the Chang’e 4 sky mask over the full flyover',async t=>{
  const site=JSON.parse(await readFile(new URL('../data/sites/change-4/site.json',import.meta.url),'utf8'));
  const {latitude_deg,longitude_east_deg}=sitePosition(site);
  const phi=latitude_deg*RAD, beta=maxLat*RAD;
  const separation=(Math.abs(longitude_east_deg)-maxLon)*RAD;
  assert.ok(separation>Math.PI/2 && separation<=Math.PI);
  // The longitude term is negative. Its maximum uses the closest longitude
  // and smallest cos(latitude). The latitude term peaks in the site's hemisphere.
  const centre=Math.asin(Math.abs(Math.sin(phi))*Math.sin(beta)+
    Math.cos(phi)*Math.cos(beta)*Math.cos(separation))/RAD;
  assert.ok(centre < -36);
  // For a far-side observer, surface parallax only lowers the centre and
  // increases the range. Include the rendered atmospheric shell as well.
  const limb=Math.asin(radiusKm.Earth*earthAtmosphereScale/minDistanceKm)/RAD;
  assert.equal(skyLunarRadiusM,site.coordinate_system.radius_m);
  assert.ok(siteViews['change-4'].height<=siteFlightCeilingM);
  const dip=-Math.asin(horizonSine(siteFlightCeilingM))/RAD;
  t.mock.method(globalThis,'fetch',async url=>new Response(await readFile(url)));
  const {x,z,heights}=await loadTerrain('change-4');
  // The mask follows camera position. Bound its tilt using the farthest
  // corner and the lowest ground height, even though they need not coincide.
  const span=axis=>Math.max(Math.abs(axis[0]),Math.abs(axis.at(-1)));
  const tilt=Math.atan2(Math.hypot(span(x),span(z)),skyLunarRadiusM+heights.reduce((a,b)=>Math.min(a,b)))/RAD;
  assert.ok(limb<1.06 && dip<4.36 && tilt<.12);
  assert.ok(centre+limb+dip+tilt < -30.6);
});
