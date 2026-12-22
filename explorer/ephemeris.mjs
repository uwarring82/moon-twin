// Topocentric directions at Eagle in the renderer's east, up, south frame.
import {visibilityForGain} from './vision.mjs';
import {eagleHistoryAt, eagleTouchdown} from './history.mjs';
import {MakeTime, GeoMoon, GeoVector, Illumination, RotationAxis, Rotation_EQD_EQJ,
  RotateVector, SiderealTime, Vector, KM_PER_AU, C_AUDAY} from './vendor/astronomy-2.1.19.mjs';

export const RAD = Math.PI / 180;
export {eagleTouchdown};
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

export function moonFrame(time,position={longitude_east_deg:23.47314,latitude_deg:.67416}) {
  const axis = RotationAxis('Moon',time), pole = xyz(axis.north);
  const ra = axis.ra*15*RAD, node = [-Math.sin(ra), Math.cos(ra), 0];
  const prime = turn(node,cross(pole,node),axis.spin*RAD);
  const equator = turn(prime,cross(pole,prime),position.longitude_east_deg*RAD);
  const up = turn(equator,pole,position.latitude_deg*RAD);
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

function observerAt(date,position) {
  const time=MakeTime(date), frame=moonFrame(time,position);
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

// Area of the unit solar disc above y=minimumY and outside an opaque circular
// occulter. All lengths are in solar radii. Uniform radiance, a straight local
// horizon and angular-plane discs are the same approximations as uncovered().
// Integrating their intersection avoids multiplying two correlated area masks.
export function jointDiscFraction(occulterRadius, x, y, minimumY) {
  if (![occulterRadius,x,y,minimumY].every(Number.isFinite) || occulterRadius<0)
    throw new RangeError('Finite disc geometry and a nonnegative radius required');
  if (minimumY>=1) return 0;
  const separation=Math.hypot(x,y);
  if (minimumY<=-1) return uncovered(1,occulterRadius,separation);
  if (!occulterRadius || separation>=1+occulterRadius) return discAbove(-minimumY,1);
  if (occulterRadius>=separation+1) return 0;
  const lower=Math.max(-1,minimumY);
  const width=height=>{
    const half=Math.sqrt(Math.max(0,1-height*height));
    const squared=occulterRadius**2-(height-y)**2;
    if (squared<=0) return 2*half;
    const other=Math.sqrt(squared);
    const overlap=Math.max(0,Math.min(half,x+other)-Math.max(-half,x-other));
    return Math.max(0,2*half-overlap);
  };
  // Split at circle intersections and at the occulter's top and bottom; the
  // remaining square-root endpoint singularities are handled adaptively.
  const cuts=[lower,1,y-occulterRadius,y+occulterRadius];
  if (separation>0 && separation<1+occulterRadius && separation>Math.abs(1-occulterRadius)) {
    const a=(1-occulterRadius**2+separation**2)/(2*separation);
    const h=Math.sqrt(Math.max(0,1-a*a));
    cuts.push(a*y/separation+h*x/separation,a*y/separation-h*x/separation);
  }
  const edges=[...new Set(cuts.filter(v=>v>=lower && v<=1))].sort((a,b)=>a-b);
  function integrate(a,b,fa,fb,fm,whole,tolerance,depth) {
    const middle=(a+b)/2, left=width((a+middle)/2), right=width((middle+b)/2);
    const first=(middle-a)*(fa+4*left+fm)/6, second=(b-middle)*(fm+4*right+fb)/6;
    const delta=first+second-whole;
    if (!depth || Math.abs(delta)<=15*tolerance) return first+second+delta/15;
    return integrate(a,middle,fa,fm,left,first,tolerance/2,depth-1)+
      integrate(middle,b,fm,fb,right,second,tolerance/2,depth-1);
  }
  let area=0;
  for(let i=1;i<edges.length;i++) {
    const a=edges[i-1], b=edges[i], fa=width(a), fb=width(b), fm=width((a+b)/2);
    area+=integrate(a,b,fa,fb,fm,(b-a)*(fa+4*fm+fb)/6,1e-8*(b-a),22);
  }
  return clamp(area/Math.PI,0,1);
}

export function visibleSolarFraction(sun,earth,horizon=0) {
  const minimumY=(horizon-sun.altitude*RAD)/sun.radius;
  if (!earth) return discAbove(-minimumY,1);
  const cosine=clamp(dot(sun.direction,earth.direction),-1,1);
  const separation=Math.acos(cosine), sine=Math.sin(separation);
  if (separation>=sun.radius+earth.radius) return discAbove(-minimumY,1);
  // Positive y is increasing altitude, not a second local-frame rotation.
  const vertical=[0,1,0].map((v,i)=>v-sun.direction[1]*sun.direction[i]);
  const up=Math.hypot(...vertical)>1e-12 ? unit(vertical) : [1,0,0];
  const across=cross(up,sun.direction);
  const scale=sine>1e-14 ? separation/(sine*sun.radius) : 0;
  return jointDiscFraction(earth.radius/sun.radius,
    dot(earth.direction,across)*scale,dot(earth.direction,up)*scale,minimumY);
}

function solarLight(sun,earth) {
  const separation = Math.acos(clamp(dot(sun.direction,earth.direction),-1,1));
  const solarFraction = uncovered(sun.radius,earth.radius,separation);
  const above = discAbove(sun.altitude*RAD,sun.radius);
  const unoccultedBeam = (KM_PER_AU/sun.distance)**2;
  const beam = solarFraction*unoccultedBeam;
  return {solarFraction, above, beam, unoccultedBeam,
    sunlight:visibleSolarFraction(sun,earth)*unoccultedBeam};
}

// Thermal history needs just the two discs that determine the direct solar beam.
export function solarAt(date,position) {
  const observer=observerAt(date,position), sun=bodyAt('Sun',observer), earth=bodyAt('Earth',observer);
  return {sun, earth, ...solarLight(sun,earth)};
}

export function skyAt(date,position) {
  const observer=observerAt(date,position), {time,frame}=observer;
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
  const eagleState=eagleHistoryAt(+date);
  return {utcMs:+date, bodies, eaglePresent:eagleState.descentPresent, eagleState, solarFraction, sunlight, earthlight, refracted, gain, starVisibility,
    basis:[[1,0,0],[0,1,0],[0,0,1]].map(frame.project)};
}

export function initialObservation(search,defaultUTC=Object.values(presets)[0]) {
  const params = new URLSearchParams(search);
  const value = params.has('time') ? params.get('time') : defaultUTC;
  const date = new Date(value);
  // URL epochs always carry an explicit time zone. Input fields are explicitly UTC.
  const parts=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|[+-](\d{2}):(\d{2}))$/i.exec(value);
  const calendar=parts&&new Date(Date.UTC(+parts[1],+parts[2]-1,+parts[3]));
  const valid = !!parts && calendar.getUTCFullYear()===+parts[1] && calendar.getUTCMonth()===+parts[2]-1 && calendar.getUTCDate()===+parts[3]
    && +parts[4]<24 && +parts[5]<60 && +(parts[6]||0)<60 && +(parts[8]||0)<24 && +(parts[9]||0)<60
    && Number.isFinite(+date) && date.getUTCFullYear()>=1900 && date.getUTCFullYear()<=2100;
  const target = params.get('target');
  return {date:valid ? date : new Date(defaultUTC), rejectedTime:params.has('time')&&!valid, target:Object.hasOwn(radiusKm,target) ? target : 'Earth'};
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
  if(gap>=0) return null;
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
  const start=contact(-1), end=contact(1);
  const visibleIntervals=horizonIntervals(start,end,ms=>{
    const {sun}=alignment(ms);
    return sun.altitude*RAD+sun.radius;
  });
  return {start, totalStart:total?contact(-1,true):null, peak,
    totalEnd:total?contact(1,true):null, end, coverage,type:total?'Total':'Partial',
    visibleAtPeak:sun.altitude*RAD+sun.radius>0, visibleIntervals,
    visibilityReference:'Eagle reference-sphere horizon; terrain obstruction excluded'};
}

// Visibility is independent of geometric contacts. Five-minute brackets find
// horizon crossings, refined to 0.5 s; very short tangent intervals are outside
// this sampled visibility model's guarantee. The current finder uses Eagle.
export function horizonIntervals(start,end,upperLimbAt) {
  if(!Number.isFinite(start) || !Number.isFinite(end) || end<start)
    throw new RangeError('An ordered finite visibility interval is required');
  if(start===end) return [];
  const intervals=[];
  let previous=start, previousVisible=upperLimbAt(start)>0, opened=previousVisible?start:null;
  for(let time=Math.min(start+300000,end);time<=end;time=Math.min(time+300000,end)) {
    const visible=upperLimbAt(time)>0;
    if (visible!==previousVisible) {
      let a=previous,b=time;
      while(b-a>500) {
        const mid=(a+b)/2;
        if ((upperLimbAt(mid)>0)===previousVisible) a=mid; else b=mid;
      }
      const crossing=Math.round((a+b)/2);
      if (visible) opened=crossing;
      else {intervals.push({start:opened,end:crossing});opened=null;}
    }
    if (time===end) break;
    previous=time;previousVisible=visible;
  }
  if(opened!==null) intervals.push({start:opened,end});
  return intervals;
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
      if(event && event.visibleIntervals.length && (event.peak-ms)*Math.sign(sign)>1000 && event.start>=timeMin && event.end<=timeMax) return event;
    }
    if((step>0 && t>timeMax+DAY) || (step<0 && t<timeMin-DAY)) break;
    previous=current; current=next;
  }
  return null;
}
