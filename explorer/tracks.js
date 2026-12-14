import * as T from './vendor/three.module.min.js';
import {grainPosition,firstContact} from './footsteps.mjs';
import {makeRegolith} from './regolith.mjs';
import {makeSoilMesh} from './soil-mesh.js';
import {packetAppearance} from './surface-appearance.mjs';
import {applyLunarPhotometry} from './photometry.mjs';

export function addTracks(scene,terrain,surface,gravity) {
  const field=makeRegolith(), mesh=makeSoilMesh(scene,terrain,surface,field);
  let enabled=true;
  terrain.ground=(x,z)=>enabled?field.heightAt(x,z,terrain.surveyGround):terrain.surveyGround(x,z);
  const dustLimit=384, grains=[], transform=new T.Object3D();
  const dust=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
    new T.MeshStandardMaterial({color:0x9a958e,roughness:1}),dustLimit);
  dust.material.onBeforeCompile=applyLunarPhotometry;
  dust.instanceMatrix.setUsage(T.DynamicDrawUsage);
  dust.count=0; dust.receiveShadow=true; dust.frustumCulled=false;
  scene.add(dust);
  let seed=19690720;
  const random=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  function stamp(x,z,heading,side,scuff=false) {
    if(!enabled) return null;
    const impact=field.stamp(x,z,heading,side,scuff);
    mesh.mark(impact.changed);
    const sin=Math.sin(heading),cos=Math.cos(heading),count=scuff?78:18;
    for(let i=0;i<count && impact.airborneKg>0;i++) {
      const az=heading+(random()-.5)*(scuff?1.7:4);
      const speed=(.12+random()*.95)*(scuff?1:.58);
      const gx=x+(random()-.5)*.11+.10*sin, gz=z+(random()-.5)*.11-.10*cos;
      grains.push({x:gx,y:terrain.ground(gx,gz)+.008,z:gz,vx:speed*Math.sin(az),
        vz:-speed*Math.cos(az),vy:(.18+random()*.95)*(scuff?1:.6),
        ...packetAppearance(random()),age:0,kg:impact.airborneKg/count});
    }
    return impact;
  }
  function tick(dt) {
    if(!enabled) return false;
    if(!grains.length) return false;
    let active=0,drawn=0;
    for(const g of grains) {
      const end=g.age+dt, hit=firstContact(g,g.age,end,gravity,terrain.ground);
      if(hit) {
        mesh.mark(field.deposit(hit[0],hit[2],g.kg,g.depositRadiusM));
        continue;
      }
      g.age=end;grains[active++]=g;
      if(drawn>=dustLimit) continue;
      const [x,y,z]=grainPosition(g,g.age,gravity);
      transform.position.set(x,y,z);
      transform.scale.set(g.glyphRadiusM*1.25,g.glyphRadiusM*.8,g.glyphRadiusM);
      transform.rotation.set(g.age*4,g.vx*9,g.vz*5);
      transform.updateMatrix();dust.setMatrixAt(drawn++,transform.matrix);
    }
    grains.length=active;dust.count=drawn;
    dust.instanceMatrix.needsUpdate=true;
    return true;
  }
  return {stamp,tick,prepare:mesh.prepare,get count(){return field.count;},
    setEnabled(value) {
      enabled=Boolean(value); dust.visible=enabled; mesh.setEnabled(enabled);
    }};
}
