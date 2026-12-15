import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../explorer/vendor/three.module.min.js';
import {footprintList,addFootprints,footprintAppearance} from '../explorer/footprints.mjs';
import {boot} from '../explorer/regolith.mjs';

const site=JSON.parse(readFileSync(new URL('../data/sites/apollo11/site.json',import.meta.url)));
const list=footprintList(site.traverses);
const at=get=>{const [h,m,s]=get.split(':').map(Number);return Date.parse('1969-07-16T13:32:00Z')+((h*60+m)*60+s)*1000;};
// Distance from a print to the nearest mapped route leg of the same astronaut, scene x/z.
function offRoute(print) {
  let best=Infinity;
  for(const traverse of site.traverses.filter(t=>t.astronaut===print.astronaut))
    for(const segment of traverse.segments) for(let i=1;i<segment.east_north_m.length;i++) {
      const [ax,an]=segment.east_north_m[i-1],[bx,bn]=segment.east_north_m[i];
      const dx=bx-ax,dz=an-bn,px=print.x-ax,pz=print.z+an,length=dx*dx+dz*dz;
      const t=length?Math.max(0,Math.min(1,(px*dx+pz*dz)/length)):0;
      best=Math.min(best,Math.hypot(px-t*dx,pz-t*dz));
    }
  return best;
}

test('boot prints follow the mapped routes, in time order and within the moonwalk',()=>{
  // Apollo 11 geology team: impressions about 3 to 30 mm deep (assumptions register).
  assert(footprintAppearance.walkDepth>=.003&&footprintAppearance.walkDepth<=.03);
  assert(footprintAppearance.ribRelief<footprintAppearance.walkDepth,'ribs stay below the ground');
  assert(footprintAppearance.shadowAmbient<footprintAppearance.ambient,'a cast shadow is darker than open ground');
  assert.equal(boot.length,footprintAppearance.length);
  assert.equal(boot.ribs,footprintAppearance.ribs);
  const walked=list.filter(p=>!p.trampled),extra=list.filter(p=>p.trampled);
  assert(walked.length>1500&&walked.length<3000,walked.length+' route prints');
  assert(extra.length>300&&extra.length<4000,extra.length+' extra prints');
  const reach=footprintAppearance.trampleReach+footprintAppearance.trampleSpread*Math.SQRT2;
  for(const print of extra) assert(Math.hypot(print.x,print.z)<reach,'extra prints stay near the lander');
  assert.deepEqual(footprintList(site.traverses),list,'the same prints every time');
  for(let i=1;i<list.length;i++) assert(list[i].utcMs>=list[i-1].utcMs);
  assert(!list.some(p=>p.x<0&&p.x>-3.6&&Math.abs(p.z)<.8),'no print under the ladder');
  assert(list[0].utcMs>=at('109:24:15')&&list.at(-1).utcMs<=at('111:40:00'));
  for(const print of walked) assert(offRoute(print)<.2,'a print strays from its route');
  assert(!list.some(p=>p.astronaut==='LMP'&&p.utcMs<at('109:43:11')),'Aldrin leaves no print before reaching the surface');
});

test('prints appear with the clock, rest on the ground and give way to the Sandbox',()=>{
  const scene=new T.Scene(),ground=(x,z)=>.05*x-.02*z;
  const footprints=addFootprints(scene,{ground},site.traverses),mesh=scene.children[0];
  assert.equal(footprints.setTime(at('100:00:00')),false);
  assert.equal(footprints.stats.visible,0);
  footprints.setTime(at('109:50:00'));
  const early=footprints.stats.visible;
  assert(early>0&&early<list.length);
  assert.equal(footprints.setTime(at('109:50:00')),false,'no change, no upload');
  footprints.setTime(at('200:00:00'));
  assert.equal(footprints.stats.visible,list.length);
  footprints.setTime(at('109:50:00'));
  assert.equal(footprints.stats.visible,early,'rewinding removes later prints');
  const matrix=new T.Matrix4(),position=new T.Vector3();
  for(let i=0;i<mesh.instanceMatrix.count;i+=29) {
    mesh.getMatrixAt(i,matrix);position.setFromMatrixPosition(matrix);
    assert(Math.abs(position.y-ground(position.x,position.z)-footprintAppearance.lift)<1e-4);
    assert(matrix.determinant()>0,'front face up');
  }
  assert.equal(mesh.material.depthWrite,false);
  footprints.setVisible(false);
  assert.equal(footprints.stats.visible,0);
  footprints.dispose();assert.equal(scene.children.length,0);
});
