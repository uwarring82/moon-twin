import {discAbove} from '../../explorer/ephemeris.mjs';
import {MakeTime,GeoMoon,GeoVector,RotationAxis,KM_PER_AU} from '../../explorer/vendor/astronomy-2.1.19.mjs';
import {CONSTANTS as C,range} from './regolith-column.mjs';
const RAD=Math.PI/180,clamp=x=>Math.max(-1,Math.min(1,x));
const xyz=v=>[v.x,v.y,v.z],dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const turn=(a,b,t)=>a.map((v,i)=>v*Math.cos(t)+b[i]*Math.sin(t));
// Inputs degrees; outputs radians. Numeric time is seconds, Unix UTC in dated
// mode. Periodic t=0 is noon at longitude zero. Central-ray projected cosine.
export function createForcing({mode='periodic',latitude=0,longitude=0,slope=0,slopeAzimuth=0,declination=0,period=C.P}={}){
  if(!['periodic','dated'].includes(mode))throw new RangeError('Unknown forcing mode');
  range(latitude,-90,90);range(longitude,-180,360);range(slope,0,90);range(slopeAzimuth,0,360);range(declination,-90,90);range(period,1);
  const lat=latitude*RAD,lon=longitude*RAD,s=slope*RAD,az=slopeAzimuth*RAD;
  return time=>{
    const seconds=time instanceof Date?+time/1000:time;range(seconds,-8.64e12,8.64e12,'time');
    let east,up,north,distanceAu=1,subsolarLatitude=declination*RAD;
    if(mode==='periodic'){
      const h=2*Math.PI*seconds/period+lon,d=declination*RAD;
      east=-Math.cos(d)*Math.sin(h);up=Math.sin(lat)*Math.sin(d)+Math.cos(lat)*Math.cos(d)*Math.cos(h);
      north=Math.cos(lat)*Math.sin(d)-Math.sin(lat)*Math.cos(d)*Math.cos(h);
    }else{
      const t=MakeTime(new Date(seconds*1000)),axis=RotationAxis('Moon',t),pole=xyz(axis.north),ra=axis.ra*15*RAD;
      const node=[-Math.sin(ra),Math.cos(ra),0],prime=turn(node,cross(pole,node),axis.spin*RAD);
      const equator=turn(prime,cross(pole,prime),lon),vertical=turn(equator,pole,lat),e=cross(pole,equator),south=cross(e,vertical);
      const moon=xyz(GeoMoon(t)),sun=xyz(GeoVector('Sun',t,true));
      const sight=sun.map((v,i)=>v-moon[i]-vertical[i]*1737.4/KM_PER_AU);distanceAu=Math.hypot(...sight);
      const direction=sight.map(v=>v/distanceAu);east=dot(e,direction);up=dot(vertical,direction);north=-dot(south,direction);
      const geocentric=sun.map((v,i)=>v-moon[i]);subsolarLatitude=Math.asin(clamp(dot(pole,geocentric)/Math.hypot(...geocentric)));
    }
    const sunAltitude=Math.asin(clamp(up)),sunAzimuth=(Math.atan2(east,north)+2*Math.PI)%(2*Math.PI);
    const cosine=up*Math.cos(s)+Math.sin(s)*(north*Math.cos(az)+east*Math.sin(az));
    return {incidentOnSurface:C.solarFlux/distanceAu**2*discAbove(sunAltitude,Math.asin(695700/(distanceAu*KM_PER_AU)))*Math.max(0,cosine),
      incidence:Math.acos(clamp(cosine)),sunAltitude,sunAzimuth,distanceAu,subsolarLatitude};
  };
}
