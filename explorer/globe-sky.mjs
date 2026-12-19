import {dot, moonFrame, RAD, radiusKm, timeMin, timeMax} from './ephemeris.mjs';
import {GeoMoon, GeoVector, KM_PER_AU, MakeTime} from './vendor/astronomy-2.1.19.mjs';

// UTC Unix milliseconds. Use the same J2000 vectors and lunar rotation as skyAt,
// but take the view from the Moon's centre, without a surface observer's parallax.
// Earth and Sun subpoints are degrees north and east, longitudes in [-180,180].
export function globeSky(ms) {
  if (!Number.isFinite(ms) || ms < timeMin || ms >= timeMax+1000)
    throw new RangeError('Expected UTC milliseconds in 1900–2100');
  const time=MakeTime(new Date(ms));
  const moon=GeoMoon(time), solar=GeoVector('Sun',time,true);
  const earth=[-moon.x,-moon.y,-moon.z];
  const sun=[solar.x-moon.x,solar.y-moon.y,solar.z-moon.z];
  const frame=moonFrame(time,{latitude_deg:0,longitude_east_deg:0});
  function subpoint(vector) {
    const [east,prime,south]=frame.project(vector);
    return {lat:Math.atan2(-south,Math.hypot(prime,east))/RAD,lon:Math.atan2(east,prime)/RAD};
  }
  const earthAU=Math.hypot(...earth), sunAU=Math.hypot(...sun);
  const earthDistanceKm=earthAU*KM_PER_AU, sunDistanceKm=sunAU*KM_PER_AU;
  // Orthographic illuminated fraction as seen from Earth's centre, before
  // eclipse attenuation. Disc radii below are angles at the Moon's centre.
  const cosine=dot(earth,sun)/(earthAU*sunAU);
  return {
    earth:subpoint(earth), sun:subpoint(sun),
    fraction:Math.max(0,Math.min(1,(1+cosine)/2)),
    earthDistanceKm, sunDistanceKm,
    earthRadiusRad:Math.asin(radiusKm.Earth/earthDistanceKm),
    sunRadiusRad:Math.asin(radiusKm.Sun/sunDistanceKm),
  };
}
