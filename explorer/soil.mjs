// Exposed, fine-grained surface layer. SI units throughout.
import {discAbove, dot, RAD, solarAt, visibleSolarFraction} from './ephemeris.mjs';

const capacity = 6500;          // J m⁻² K⁻¹
const conductance = .045;       // W m⁻² K⁻¹ to a fixed 240 K reservoir
const emission = .95 * 5.670374419e-8;
const step = 5 * 60000;
const hour = 3600000;
const solarCache = new Map();

function sunlightAt(ms) {
  if(ms%step!==0) return solarAt(new Date(ms));
  if (!solarCache.has(ms)) {
    if (solarCache.size >= 1800) solarCache.delete(solarCache.keys().next().value);
    solarCache.set(ms, solarAt(new Date(ms)));
  }
  return solarCache.get(ms);
}

// Sample the DEM horizon along 48 bearings. Distances grow with the DEM spacing.
// Neighbours and the Sun use the scene frame (east, up, south).
export function samplePatch(terrain,x,z) {
  const ground=terrain.surveyGround ?? terrain.ground;
  const h = ground(x,z);
  const dx = ground(x+.5,z) - ground(x-.5,z);
  const dz = ground(x,z+.5) - ground(x,z-.5);
  const length = Math.hypot(dx,1,dz);
  const horizon = Array.from({length:48}, (_,i) => {
    const bearing = i*2*Math.PI/48, east = Math.sin(bearing), south = -Math.cos(bearing);
    let slope = 0;
    for (let d=1; d<15000; d*=1.24) {
      const px=x+d*east, pz=z+d*south;
      if (px<terrain.x[0] || px>terrain.x.at(-1) || pz<terrain.z[0] || pz>terrain.z.at(-1)) break;
      slope=Math.max(slope,(ground(px,pz)-h)/d);
    }
    return Math.atan(slope);
  });
  return {normal:[-dx/length,1/length,-dz/length],horizon};
}

export function absorbedFlux(patch,{sun,earth,beam,unoccultedBeam}) {
  const n=patch.horizon.length, index=sun.azimuth*n/360;
  const i=Math.floor(index), f=index-i;
  const ridge=(1-f)*patch.horizon[i%n]+f*patch.horizon[(i+1)%n];
  const irradiance=earth ? unoccultedBeam*visibleSolarFraction(sun,earth,ridge) :
    beam*discAbove(sun.altitude*RAD-ridge,sun.radius);
  // Central-ray incidence remains an approximation near a surface terminator.
  return 1361 * (1-.11) * irradiance * Math.max(0,dot(patch.normal,sun.direction));
}

// Implicit radiative cooling is stable through arbitrarily dim or abrupt eclipse steps.
function soilStep(previous,flux,dt) {
  let t=previous;
  for(let i=0;i<6;i++) {
    const residual=capacity*(t-previous)/dt + emission*t**4 + conductance*(t-240) - flux;
    t-=residual/(capacity/dt + 4*emission*t**3 + conductance);
  }
  return t;
}

// Track a closed population of tracer atoms. Use the same desorption law and
// effective return time as lunar_weather.py. Exact update at fixed temperature.
export function argonResidence(t) {
  return Math.exp(28000/(8.314462618*t))/((1.380649e-23/6.62607015e-34)*t);
}

export function argonStep(gasFraction,t,dt) {
  const release=1/argonResidence(t);
  const rate=release+1/300;
  return gasFraction + (release/rate-gasFraction)*(-Math.expm1(-rate*dt));
}

// Equivalent surface momentum flux for a stationary, locally balanced ballistic column.
// The closed tracer uses the illustrative 10¹⁴ atoms/m² inventory from lunar_weather.py.
export function argonPressurePa(gasFraction,gravity) {
  const particleMass=39.96238312*1.66053906660e-27;
  return 1e14*gasFraction*particleMass*gravity;
}

export function soilAt(ms,patch,{stepMs=step,warmupHours=48,initialTemperature=240}={}) {
  if (!Number.isFinite(ms) || !Number.isFinite(stepMs) || stepMs<1000 || stepMs>hour ||
      !Number.isInteger(6*hour/stepMs) ||
      !Number.isFinite(warmupHours) || warmupHours<6 || !Number.isFinite(initialTemperature) || initialTemperature<=0)
    throw new RangeError('Finite UTC, 1–3600 s step dividing six hours, positive temperature and at least six warm-up hours required');
  const gridEnd=Math.floor(ms/stepMs)*stepMs;
  const start=gridEnd-Math.ceil(warmupHours*hour/stepMs)*stepMs;
  let temperature=initialTemperature, gas=0;
  const history=[];
  if(start===gridEnd-6*hour) history.push([start,temperature]);
  function advance(time,dt) {
    const absorbed=absorbedFlux(patch,sunlightAt(time));
    temperature=soilStep(temperature,absorbed,dt);
    gas=argonStep(gas,temperature,dt);
    return absorbed;
  }
  let absorbed;
  for(let t=start+stepMs;t<=gridEnd;t+=stepMs) {
    absorbed=advance(t,stepMs/1000);
    if(t>=gridEnd-6*hour) history.push([t,temperature]);
  }
  if(ms>gridEnd) {
    const fraction=(ms-gridEnd)/stepMs;
    const firstTemp=history[0][1], nextTemp=history[1][1];
    history[0]=[ms-6*hour,firstTemp+fraction*(nextTemp-firstTemp)];
    absorbed=advance(ms,(ms-gridEnd)/1000);
    history.push([ms,temperature]);
  }
  return {temperature,gas,absorbed,history};
}
