import {RAD} from './ephemeris.mjs';

// XHIP subset. Three little-endian floats per star: J2000 RA, Dec (degrees), visual magnitude.
export async function loadStars() {
  const response=await fetch(new URL('./assets/stars-xhip.bin',import.meta.url));
  if(!response.ok) throw new Error('Could not load XHIP star catalogue');
  const data=new DataView(await response.arrayBuffer()), stars=[];
  if(!data.byteLength || data.byteLength%12) throw new Error('Incomplete XHIP star catalogue');
  for(let i=0;i<data.byteLength;i+=12) {
    const ra=data.getFloat32(i,true)*RAD, dec=data.getFloat32(i+4,true)*RAD;
    stars.push([Math.cos(dec)*Math.cos(ra),Math.cos(dec)*Math.sin(ra),Math.sin(dec),data.getFloat32(i+8,true)]);
  }
  return stars;
}
