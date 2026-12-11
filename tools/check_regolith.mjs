import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {boot,material,makeRegolith,soilGrid} from '../explorer/regolith.mjs';
import {firstContact,grainPosition} from '../explorer/footsteps.mjs';

const n=soilGrid.divisions, step=soilGrid.tile/n;
const near=(a,b,tol)=>assert.ok(Math.abs(a-b)<=tol,`${a} vs ${b} ± ${tol}`);
const flat=()=>0;

function budget(field) {
  let kg=0,dense=0,loose=0,area=0,minHeight=0,maxHeight=0,freshCompaction=0;
  for(const record of field.tiles.values()) {
    const {height,mass}=field.hydrate(record);
    // Edge nodes also appear in adjacent mesh tiles. Count each global column once.
    for(let j=0;j<n;j++) for(let i=0;i<n;i++) {
      const k=j*(n+1)+i,h=height[k],m=mass[k];
      const density=(material.thickness*material.native+m)/(material.thickness+h);
      assert(density>=material.loose-.01 && density<=material.packed+.01);
      if(h<0) area+=step**2;
      if(density>material.native) {
        // On the first load, removal takes mass at the density just reached by compression.
        freshCompaction+=(material.thickness-material.thickness*material.native/density)*step**2;
      }
      if(density>material.native+1) dense++;
      if(density<material.native-1) loose++;
      kg+=m*step**2;minHeight=Math.min(minHeight,h);maxHeight=Math.max(maxHeight,h);
    }
  }
  return {kg,dense,loose,area,minHeight,maxHeight,freshCompaction};
}

test('a fresh step compresses the bed, raises loose margins and balances mass with airborne packets',()=>{
  const field=makeRegolith(), press=field.stamp(-.25,0,.7,-1);
  const a=budget(field);
  assert(a.dense>0 && a.loose>0 && a.maxHeight>0 && press.voidLossM3>0);
  near(a.minHeight,-press.depth,1e-8);
  near(a.freshCompaction,press.voidLossM3,1e-9);
  assert(press.depth>.003 && press.depth<.030); // Ordinary-print range in SP-214, p. 49.
  near(a.area,65*.0254**2,.005); // Flat sole reference, 65 square inches.
  near(a.kg+press.airborneKg,0,1e-7);
  const landingX=.503, landingZ=-.499;
  field.deposit(landingX,landingZ,press.airborneKg,.022);
  near(budget(field).kg,0,1e-7);
  assert(field.heightAt(landingX,landingZ,flat)>0);
});

test('overlapping scuffs have finite settlement and survive unloading and revisiting tiles',()=>{
  const field=makeRegolith();
  const first=field.stamp(0,0,0,1,true), second=field.stamp(0,0,0,1,true);
  assert(second.displacedKg<first.displacedKg && second.voidLossM3<first.voidLossM3);
  assert(second.depth>=first.depth && second.depth<=.025);
  const third=field.stamp(-.028,.02,.4,-1,true);
  const all=[first,second,third];
  for(const p of all) field.deposit(-.25,.25,p.airborneKg,.025);
  near(budget(field).kg,0,2e-7);
  const height=field.heightAt(-.014,.016,flat);
  field.releaseOutside(400,400,128);
  assert([...field.tiles.values()].every(r=>!r.mass && !r.height));
  near(field.heightAt(-.014,.016,flat),height,1e-10);
  near(budget(field).kg,0,2e-7);
  for(const r of field.tiles.values()) {
    const neighbour=field.tiles.get((r.tx+1)+','+r.tz);
    if(!neighbour) continue;
    for(let j=0;j<=n;j++) {
      near(r.height[j*(n+1)+n],neighbour.height[j*(n+1)],1e-9);
      near(r.mass[j*(n+1)+n],neighbour.mass[j*(n+1)],1e-8);
    }
  }
});

test('walking and flying grains sample the deformed triangles across tile boundaries',()=>{
  const field=makeRegolith(),base=(x,z)=>.18*x-.07*z;
  const ground=(x,z)=>field.heightAt(x,z,base);
  near(ground(-.1,.2),base(-.1,.2),1e-10);
  field.stamp(0,0,0,1);
  const left=ground(-1e-9,0),right=ground(1e-9,0);
  near(left,right,1e-8);assert(right<base(0,0)-.005);
  const g={x:-.005,y:.035,z:0,vx:.01,vy:.22,vz:0},gravity=1.62;
  const hit=firstContact(g,0,30,gravity,ground);
  assert(hit);near(hit[1],ground(hit[0],hit[2]),1e-5);
  let splitHit;
  for(let t=0;t<1 && !splitHit;t+=.011) splitHit=firstContact(g,t,t+.011,gravity,ground);
  near(splitHit[0],hit[0],1e-6);
  assert.equal(firstContact(g,0,.03,gravity,ground),null);
  assert(grainPosition(g,.03,gravity)[1]>ground(g.x,g.z));
});

test('documented physical and grid parameters match the active soil model',()=>{
  const page=readFileSync(new URL('../docs/assumptions.html',import.meta.url),'utf8');
  const documented=new Map([...page.matchAll(/<data id="param-(\w+)" value="([^"]+)"/g)].map(m=>[m[1],Number(m[2])]));
  const adopted={...boot,...material,...soilGrid};
  assert.equal(documented.size,Object.keys(adopted).length);
  for(const [name,value] of Object.entries(adopted)) assert.equal(documented.get(name),value,name);
});
