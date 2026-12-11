// Footprint parameters, evidence and calibration limits: docs/assumptions.html#footprints
export const soilGrid={tile:.25, divisions:64};
const {tile,divisions:n}=soilGrid;
const step=tile/n, area=step*step;
export const material={thickness:.06, native:1500, packed:1800, loose:1300};
export const boot={length:.3302, width:.16, ribs:10, walkDepth:.017, scuffDepth:.025, closure:.82,
  walkShear:.55, scuffShear:.82, walkAirborne:.04, scuffAirborne:.16, walkRim:.39, scuffRim:.55};
const initialMass=material.thickness*material.native;
const key=(x,z)=>x+','+z;
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};

// Positive contact follows an approximate overshoe outline and its transverse ribs.
// Outside the sole the weights distribute displaced mass to the sides and toe.
function profile(e,ix,iz) {
  const x=ix*step-e.x,z=iz*step-e.z;
  if(e.fallout) {
    const w=1-(x*x+z*z)/(e.radius*e.radius);
    return [0,w>0?w*w:0];
  }
  const u=(x*e.cos+z*e.sin)/(boot.width/2)*e.side, v=(x*e.sin-z*e.cos)/(boot.length/2);
  const width=.94+.055*v-.12*Math.exp(-((v+.32)**2)/.08);
  const r=(Math.abs((u-.04*v)/Math.max(.5,width))**3.8+Math.abs(v)**3.8)**(1/3.8);
  const contact=smooth((1-r)/.095);
  if(contact) {
    const rib=smooth((Math.cos((v+.035*u*u)*Math.PI*boot.ribs)+.75)/1.5);
    return [contact*(.42+.58*rib)*(.89+.11*v*v),0];
  }
  const span=e.scuff?boot.scuffRim:boot.walkRim;
  const d=(r-1)/span;
  if(d<=0 || d>=1) return [0,0];
  const clods=1+.34*Math.sin(74*x+106*z)*Math.cos(119*x-39*z)
    +.22*Math.sin(335*x-167*z)*Math.cos(205*z+97*x);
  const forward=Math.max(0,Math.min(1,v));
  return [0,Math.sin(Math.PI*d)**2*clods*(1+(e.scuff?2.4:.75)*forward)];
}

function compressAndShear(height,mass,contact,scuff) {
  const room=Math.max(0,height-mass/material.packed);
  const demand=Math.max(0,height-material.thickness+contact*(scuff?boot.scuffDepth:boot.walkDepth));
  const compressed=Math.min(demand,boot.closure*contact*room);
  const density=mass/(height-compressed);
  const cut=Math.min(height-compressed,(demand-compressed)*(scuff?boot.scuffShear:boot.walkShear));
  return [compressed+cut,cut*density,compressed];
}

export function makeRegolith() {
  const tiles=new Map(), resident=new Set();
  let count=0;
  function apply(record,e) {
    const {height,mass,cover}=record;
    const startX=record.tx*n,startZ=record.tz*n;
    for(let iz=Math.max(startZ,e.minZ);iz<=Math.min(startZ+n,e.maxZ);iz++) {
      for(let ix=Math.max(startX,e.minX);ix<=Math.min(startX+n,e.maxX);ix++) {
        const [contact,bank]=profile(e,ix,iz);
        const j=(iz-startZ)*(n+1)+ix-startX;
        if(contact) {
          const [drop,out]=compressAndShear(material.thickness+height[j],initialMass+mass[j],contact,e.scuff);
          height[j]-=drop; mass[j]-=out; cover[j]=Math.max(0,cover[j]-drop);
        } else if(bank) {
          const added=bank*e.deposit;
          height[j]+=added/material.loose; mass[j]+=added; cover[j]+=added/material.loose;
        }
      }
    }
  }
  function hydrate(record) {
    if(!record.height) {
      record.height=new Float32Array((n+1)**2);
      record.mass=new Float32Array((n+1)**2);
      record.cover=new Float32Array((n+1)**2);
      resident.add(record);
      for(const event of record.events) apply(record,event);
    }
    return record;
  }
  function node(ix,iz) {
    const tx=Math.floor(ix/n), tz=Math.floor(iz/n), record=tiles.get(key(tx,tz));
    if(!record) return [0,0];
    const j=(iz-tz*n)*(n+1)+ix-tx*n;
    hydrate(record);
    return [record.height[j],record.mass[j]];
  }
  function remember(e) {
    const changed=[];
    // Include both owners of an edge node and a one-cell halo for lighting normals.
    for(let tz=Math.floor((e.minZ-1)/n);tz<=Math.floor((e.maxZ+1)/n);tz++) {
      for(let tx=Math.floor((e.minX-1)/n);tx<=Math.floor((e.maxX+1)/n);tx++) {
        const id=key(tx,tz);
        let record=tiles.get(id);
        if(!record) { record={tx,tz,events:[]}; tiles.set(id,record); }
        record.events.push(e);
        if(record.height) apply(record,e);
        changed.push(record);
      }
    }
    return changed;
  }
  function stamp(x,z,heading,side,scuff=false) {
    const sin=Math.sin(heading),cos=Math.cos(heading);
    // Farthest point of the sole and redistribution kernel is within 0.30 m.
    const reach=.30, e={x,z,sin,cos,side,scuff,deposit:0,
      minX:Math.floor((x-reach)/step),maxX:Math.ceil((x+reach)/step),
      minZ:Math.floor((z-reach)/step),maxZ:Math.ceil((z+reach)/step)};
    let removed=0, bankWeight=0, voidLoss=0, depth=0;
    for(let iz=e.minZ;iz<=e.maxZ;iz++) for(let ix=e.minX;ix<=e.maxX;ix++) {
      const [contact,bank]=profile(e,ix,iz);
      if(contact) {
        const [height,mass]=node(ix,iz);
        const [drop,out,compressed]=compressAndShear(material.thickness+height,initialMass+mass,contact,scuff);
        depth=Math.max(depth,drop-height);
        removed+=out; voidLoss+=compressed;
      }
      bankWeight+=bank;
    }
    const airborneShare=scuff?boot.scuffAirborne:boot.walkAirborne;
    e.deposit=removed*(1-airborneShare)/bankWeight;
    const changed=remember(e);
    count++;
    return {changed, depth, displacedKg:removed*area, airborneKg:removed*area*airborneShare, voidLossM3:voidLoss*area};
  }
  function deposit(x,z,kg,radius) {
    if(kg<=0) return [];
    const e={fallout:true,x,z,radius,minX:Math.floor((x-radius)/step),maxX:Math.ceil((x+radius)/step),
      minZ:Math.floor((z-radius)/step),maxZ:Math.ceil((z+radius)/step)};
    let weight=0;
    for(let iz=e.minZ;iz<=e.maxZ;iz++) for(let ix=e.minX;ix<=e.maxX;ix++) weight+=profile(e,ix,iz)[1];
    e.deposit=kg/(weight*area);
    return remember(e);
  }
  function heightAt(x,z,base) {
    const tx=Math.floor(x/tile),tz=Math.floor(z/tile),record=tiles.get(key(tx,tz));
    if(!record) return base(x,z);
    const ix=Math.floor(x/step), iz=Math.floor(z/step);
    const u=x/step-ix,v=z/step-iz,j=(iz-tz*n)*(n+1)+ix-tx*n;
    const delta=hydrate(record).height;
    const vertex=(i,k)=>base((ix+i)*step,(iz+k)*step)+delta[j+i+k*(n+1)];
    return u+v<=1 ? (1-u-v)*vertex(0,0)+u*vertex(1,0)+v*vertex(0,1) :
      (u+v-1)*vertex(1,1)+(1-u)*vertex(0,1)+(1-v)*vertex(1,0);
  }
  function releaseOutside(minX,minZ,size) {
    for(const r of resident) if(r.tx<minX || r.tz<minZ || r.tx>=minX+size || r.tz>=minZ+size) {
      r.height=null; r.mass=null; r.cover=null; resident.delete(r);
    }
  }
  return {tiles,hydrate,node,stamp,deposit,heightAt,releaseOutside,get count(){return count;}};
}
