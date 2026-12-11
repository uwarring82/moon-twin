// Topocentric directions at Eagle in the renderer's east, up, south frame.
import {visibilityForGain} from './vision.mjs';
import {MakeTime, GeoMoon, GeoVector, Illumination, RotationAxis, Rotation_EQD_EQJ,
  RotateVector, SiderealTime, Vector, KM_PER_AU, C_AUDAY} from './vendor/astronomy-2.1.19.mjs';

export const RAD = Math.PI / 180;
// NASA Apollo 11 postflight trajectory reconstruction, vol. 1, table 7.1.
export const eagleTouchdown = Date.parse('1969-07-20T20:17:39.900Z');
export const radiusKm = {Sun:695700, Earth:6378.137, Mercury:2439.7, Venus:6051.8,
  Mars:3396.2, Jupiter:71492, Saturn:60268, Uranus:25559, Neptune:24764};
export const presets = {
  'Apollo 11 daylight':'1969-07-21T18:00:00Z',
  'Before Eagle touchdown':'1969-07-20T20:17:30Z',
  'Lunar night':'1969-08-10T00:00:00Z',
  'Total lunar eclipse':'2025-03-14T06:58:51Z',
};
const xyz = v => [v.x,v.y,v.z];
const scale = (v,k) => v.map(x=>x*k);
const add = (a,b) => a.map((v,i)=>v+b[i]);
const sub = (a,b) => a.map((v,i)=>v-b[i]);
export const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross = ([x,y,z],[a,b,c]) => [y*c-z*b,z*a-x*c,x*b-y*a];
const unit = v => scale(v,1/Math.hypot(...v));
const turn = (a,b,angle) => add(scale(a,Math.cos(angle)),scale(b,Math.sin(angle)));
const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));

function moonFrame(time) {
  const axis = RotationAxis('Moon',time), pole = xyz(axis.north);
  const ra = axis.ra*15*RAD, node = [-Math.sin(ra), Math.cos(ra), 0];
  const prime = turn(node,cross(pole,node),axis.spin*RAD);
  const equator = turn(prime,cross(pole,prime),23.47314*RAD);
  const up = turn(equator,pole,.67416*RAD);
  const east = cross(pole,equator), south = cross(east,up);
  return {up, project:v=>[dot(east,v),dot(up,v),dot(south,v)]};
}

// Uncovered fraction of the solar disc, using the apparent angular radii.
export function uncovered(sun, occulter, separation) {
  if (separation >= sun+occulter) return 1;
  if (separation <= Math.abs(occulter-sun)) return Math.max(0,1-(occulter/sun)**2);
  const angle = (a,b) => Math.acos(clamp((separation**2+a*a-b*b)/(2*separation*a),-1,1));
  const alpha = angle(sun,occulter), beta = angle(occulter,sun);
  const area = sun*sun*alpha + occulter*occulter*beta - separation*sun*Math.sin(alpha);
  return clamp(1-area/(Math.PI*sun*sun),0,1);
}

function observerAt(date) {
  const time=MakeTime(date), frame=moonFrame(time);
  return {time,frame,observer:add(xyz(GeoMoon(time)),scale(frame.up,1737.4/KM_PER_AU)),
    solar:xyz(GeoVector('Sun',time,true))};
}

function bodyAt(name, {time,frame,observer,solar}) {
  const geo=name==='Sun' ? solar : name==='Earth' ? [0,0,0] : xyz(GeoVector(name,time,true));
  const sight=sub(geo,observer), range=Math.hypot(...sight);
  const direction=frame.project(scale(sight,1/range));
  const light=name==='Sun' ? null : frame.project(unit(sub(solar,geo)));
  return {direction, distance:range*KM_PER_AU, radius:Math.asin(radiusKm[name]/(range*KM_PER_AU)),
    altitude:Math.asin(direction[1])/RAD, azimuth:(Math.atan2(direction[0],-direction[2])/RAD+360)%360,
    light, phase:light ? clamp((1-dot(light,direction))/2,0,1) : 1,
    magnitude:name==='Earth' || name==='Sun' ? null : Illumination(name,time).mag};
}

export function discAbove(offset,radius) {
  const limb = clamp(offset/radius,-1,1);
  return .5 + (Math.asin(limb)+limb*Math.sqrt(1-limb*limb))/Math.PI;
}

function solarLight(sun,earth) {
  const separation = Math.acos(clamp(dot(sun.direction,earth.direction),-1,1));
  const solarFraction = uncovered(sun.radius,earth.radius,separation);
  const above = discAbove(sun.altitude*RAD,sun.radius);
  const beam = solarFraction*(KM_PER_AU/sun.distance)**2;
  return {solarFraction, above, beam, sunlight:above*beam};
}

// Thermal history needs just the two discs that determine the direct solar beam.
export function solarAt(date) {
  const observer=observerAt(date), sun=bodyAt('Sun',observer);
  return {sun, ...solarLight(sun,bodyAt('Earth',observer))};
}

export function skyAt(date) {
  const observer=observerAt(date), {time,frame}=observer;
  const bodies=Object.fromEntries(Object.keys(radiusKm).map(name=>[name,bodyAt(name,observer)]));
  const earth = bodies.Earth, sun = bodies.Sun;
  const emission = time.AddDays(-earth.distance/(KM_PER_AU*C_AUDAY));
  const gst = SiderealTime(emission)*15*RAD;
  const greenwich = RotateVector(Rotation_EQD_EQJ(emission),new Vector(Math.cos(gst),Math.sin(gst),0,emission));
  earth.prime = frame.project(xyz(greenwich));
  earth.pole = frame.project(xyz(RotationAxis('Earth',emission).north));
  const {solarFraction, above, sunlight} = solarLight(sun,earth);
  const phaseAngle = Math.acos(2*earth.phase-1);
  const earthlight = earth.altitude <= 0 ? 0 : .367*(radiusKm.Earth/earth.distance)**2 *
    (Math.sin(phaseAngle)+(Math.PI-phaseAngle)*Math.cos(phaseAngle))/Math.PI;
  // Display adaptation is deliberately bounded. Direct light sources retain their relative strengths.
  // Illustrative atmospheric transmission during occultation; it has no effect on contact times.
  const refracted = above * 2e-5 * (1-solarFraction)**4;
  const gain = Math.min(2800,1/Math.max(.00001,sunlight+earthlight+refracted)**.85);
  const starVisibility = visibilityForGain(gain);
  return {bodies, eaglePresent: +date >= eagleTouchdown, solarFraction, sunlight, earthlight, refracted, gain, starVisibility,
    basis:[[1,0,0],[0,1,0],[0,0,1]].map(frame.project)};
}

export function initialObservation(search) {
  const params = new URLSearchParams(search);
  const value = params.get('time') || Object.values(presets)[0];
  const date = new Date(value);
  // URL epochs always carry an explicit time zone. Input fields are explicitly UTC.
  const valid = /(?:Z|[+-]\d\d:\d\d)$/i.test(value) && date.getUTCFullYear()>=1900 && date.getUTCFullYear()<=2100;
  const target = params.get('target');
  return {date:valid ? date : new Date(Object.values(presets)[0]), target:Object.hasOwn(radiusKm,target) ? target : 'Earth'};
}

export function eyesURL(path,date,rate=0) {
  return 'https://eyes.nasa.gov/apps/solar-system/#/'+path+'?rate='+rate+'&time='+encodeURIComponent(date.toISOString().replace('Z','+00:00'));
}

const HOUR=3600000, DAY=24*HOUR;
export const timeMin=Date.UTC(1900,0,1), timeMax=Date.UTC(2101,0,1)-1000;

function alignment(ms) {
  const observer=observerAt(new Date(ms));
  const sun=bodyAt('Sun',observer), earth=bodyAt('Earth',observer);
  const separation=Math.acos(clamp(dot(sun.direction,earth.direction),-1,1));
  return {sun,earth,separation,gap:separation-sun.radius-earth.radius};
}

function eventAround(left,right) {
  // Closest approach, even if the brightest part of the solar disc is hidden for hours.
  while(right-left>400) {
    const a=left+(right-left)/3, b=right-(right-left)/3;
    if(alignment(a).separation<alignment(b).separation) right=b;
    else left=a;
  }
  const peak=Math.round((left+right)/2000)*1000;
  const {sun,earth,separation,gap}=alignment(peak);
  if(gap>=0 || sun.altitude+sun.radius/RAD<=0) return null;
  function contact(sign,internal=false) {
    let inside=peak, outside=peak+sign*8*HOUR;
    while(Math.abs(outside-inside)>500) {
      const t=(inside+outside)/2;
      const a=alignment(t);
      const gap=internal ? a.separation-(a.earth.radius-a.sun.radius) : a.gap;
      if(gap<0) inside=t; else outside=t;
    }
    return Math.round((inside+outside)/2000)*1000;
  }
  const coverage=1-uncovered(sun.radius,earth.radius,separation);
  const total=coverage===1;
  return {start:contact(-1), totalStart:total?contact(-1,true):null, peak,
    totalEnd:total?contact(1,true):null, end:contact(1), coverage,type:total?'Total':'Partial'};
}

export function eclipseAt(ms) {
  return alignment(ms).gap<0 ? eventAround(ms-8*HOUR,ms+8*HOUR) : null;
}

export function findEclipse(ms,sign) {
  // Bracket full-Moon alignments on daily samples, then resolve the site-specific
  // minimum and limb contacts. A brief grazing event can fall between daily samples.
  const step=Math.sign(sign)*DAY;
  let t=ms-step, previous=alignment(t-step).separation, current=alignment(t).separation;
  for(let i=0;i<735;i++,t+=step) {
    const next=alignment(t+step).separation;
    if(current<=previous && current<next && current<20*RAD) {
      const event=eventAround(t-DAY,t+DAY);
      if(event && (event.peak-ms)*Math.sign(sign)>1000 && event.start>=timeMin && event.end<=timeMax) return event;
    }
    if((step>0 && t>timeMax+DAY) || (step<0 && t<timeMin-DAY)) break;
    previous=current; current=next;
  }
  return null;
}
