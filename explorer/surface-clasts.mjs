import {applyLunarPhotometry} from './photometry.mjs';
import * as T from './vendor/three.module.min.js';

// Small, partly embedded surface fragments, not enlarged dust grains. Their
// abundance, shapes, locations and display finish are illustrative. No source
// supplies a mapped clast inventory or an areal size distribution for this site.
// The measured terrain/contact and transported regolith mass are not modified.
export const surfaceClastAppearance=Object.freeze({
  cellM:1,
  cellsAcross:9,
  fragmentsPerCell:48,
  commonRadiusM:[.001,.0045],
  uncommonRadiusM:[.0045,.0075],
  uncommonFraction:.04,
  rangeFadeStartM:2.5,
  rangeFadeEndM:3.5,
  pixelFadeStart:.7,
  pixelFadeEnd:1.7,
  burialFraction:.30,
  normalSampleM:.004,
});

const config=surfaceClastAppearance, side=config.cellsAcross;
const cellCount=side*side, capacity=cellCount*config.fragmentsPerCell;
const modulo=(value,period)=>((value%period)+period)%period;
const slotFor=(x,z)=>modulo(z,side)*side+modulo(x,side);

function randomFor(x,z) {
  let state=(Math.imul(x,73856093)^Math.imul(z,19349663)^19690720)>>>0;
  // Mix the cell address before generating any features: neighbouring cells
  // must not share the correlated leading outputs of an unmixed small seed.
  state=Math.imul(state^(state>>>16),2246822507)>>>0;
  state=Math.imul(state^(state>>>13),3266489909)>>>0;
  state=(state^(state>>>16))>>>0;
  return ()=>(state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296;
}

function fragmentGeometry() {
  const geometry=new T.IcosahedronGeometry(1,0), position=geometry.attributes.position;
  for(let i=0;i<position.count;i++) {
    const x=position.getX(i), y=position.getY(i), z=position.getZ(i);
    // Copies of a shared corner get the same displacement. Per-instance
    // anisotropic scales and orientation provide further silhouette variation.
    const radial=.90+.11*Math.sin(7*x+5*y-3*z);
    position.setXYZ(i,radial*x+.12*y,radial*y,radial*z-.09*x);
  }
  geometry.computeVertexNormals();
  geometry.computeBoundingBox(); geometry.computeBoundingSphere();
  return geometry;
}

export function addSurfaceClasts(scene,terrain) {
  const geometry=fragmentGeometry();
  const radii=new T.InstancedBufferAttribute(new Float32Array(capacity),1).setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('clastRadius',radii);
  const eye={value:new T.Vector3()}, viewport={value:720};
  const material=new T.MeshStandardMaterial({roughness:1,flatShading:true});
  material.onBeforeCompile=shader=>{
    shader.uniforms.clastEye=eye;
    shader.uniforms.clastViewportHeight=viewport;
    shader.vertexShader=`attribute float clastRadius;
      uniform vec3 clastEye;
      uniform float clastViewportHeight;\n`+shader.vertexShader.replace(
      '#include <begin_vertex>',`#include <begin_vertex>
      vec4 clastWorldCenter=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
      vec4 clastViewCenter=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
      float clastRange=length(clastWorldCenter.xyz-clastEye);
      float clastPixels=clastRadius*abs(projectionMatrix[1][1])*clastViewportHeight/max(.05,-clastViewCenter.z);
      float clastWeight=(1.-smoothstep(${config.rangeFadeStartM},${config.rangeFadeEndM},clastRange))*
        smoothstep(${config.pixelFadeStart},${config.pixelFadeEnd},clastPixels);
      // Collapse into an already buried centre, avoiding an abrupt opacity
      // cut or stochastic screen-door pattern during camera movement.
      transformed*=clastWeight;`);
    applyLunarPhotometry(shader);
  };
  const mesh=new T.InstancedMesh(geometry,material,capacity);
  mesh.name='illustrative-fine-surface-clasts';
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.userData.evidence='Illustrative world-anchored fragments; no measured inventory, abundance, photometry or particle transport';
  mesh.userData.surfaceClastAppearance=config;
  // The scene shadow map/bias cannot resolve millimetre clasts. They receive
  // existing scene shadows and real directional illumination, but do not add
  // incorrectly oversized cast shadows or trigger a depth pass on every move.
  mesh.castShadow=false; mesh.receiveShadow=true;
  mesh.visible=false;
  scene.add(mesh);

  const cells=new Array(cellCount), transform=new T.Object3D(), tint=new T.Color();
  const up=new T.Vector3(0,1,0), normal=new T.Vector3(), slope=new T.Quaternion(), yaw=new T.Quaternion();
  let initialized=false, disposed=false, refreshes=0, rebuiltCells=0;

  function populate(cellX,cellZ) {
    const slot=slotFor(cellX,cellZ), random=randomFor(cellX,cellZ);
    const start=slot*config.fragmentsPerCell;
    for(let i=0;i<config.fragmentsPerCell;i++) {
      const x=(cellX+random())*config.cellM, z=(cellZ+random())*config.cellM;
      const uncommon=random()<config.uncommonFraction, u=random();
      const bounds=uncommon?config.uncommonRadiusM:config.commonRadiusM;
      const radius=bounds[0]+(bounds[1]-bounds[0])*(uncommon?u:u**1.5);
      const sx=radius*(.85+.5*random()), sy=radius*(.40+.35*random()), sz=radius*(.8+.35*random());
      const angle=2*Math.PI*random(), grey=.26+.15*random();
      const h=terrain.ground(x,z), d=config.normalSampleM;
      normal.set(-(terrain.ground(x+d,z)-terrain.ground(x-d,z))/(2*d),1,
        -(terrain.ground(x,z+d)-terrain.ground(x,z-d))/(2*d)).normalize();
      slope.setFromUnitVectors(up,normal); yaw.setFromAxisAngle(up,angle);
      transform.quaternion.copy(slope).multiply(yaw);
      transform.scale.set(sx,sy,sz);
      transform.position.set(x,h-config.burialFraction*sy,z);
      transform.updateMatrix();
      mesh.setMatrixAt(start+i,transform.matrix);
      mesh.setColorAt(start+i,tint.setRGB(grey*1.015,grey,grey*.974));
      radii.setX(start+i,geometry.boundingSphere.radius*Math.max(sx,sy,sz));
    }
    cells[slot]={x:cellX,z:cellZ};
  }

  function prepare(view,{terrainChanged=false}={}) {
    if(disposed) throw new Error('Surface clasts have been disposed');
    if(![view.x,view.z,view.height].every(Number.isFinite)) throw new RangeError('Finite clast camera coordinates required');
    eye.value.set(view.x,terrain.ground(view.x,view.z)+view.height,view.z);
    const cx=Math.floor(view.x/config.cellM), cz=Math.floor(view.z/config.cellM), half=(side-1)/2;
    rebuiltCells=0;
    for(let z=cz-half;z<=cz+half;z++) for(let x=cx-half;x<=cx+half;x++) {
      const old=cells[slotFor(x,z)];
      if(!initialized||terrainChanged||!old||old.x!==x||old.z!==z) {
        populate(x,z);rebuiltCells++;
      }
    }
    if(rebuiltCells) {
      initialized=true;refreshes++;
      mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=radii.needsUpdate=true;
      mesh.computeBoundingBox();mesh.computeBoundingSphere();
    }
    const wasVisible=mesh.visible;
    // Conservative box rejection avoids submitting the whole detail pool in
    // distant/aerial views. Fine visibility still uses each instance's range.
    mesh.visible=mesh.boundingBox.distanceToPoint(eye.value)<config.rangeFadeEndM;
    return rebuiltCells>0||wasVisible!==mesh.visible;
  }

  return {
    prepare,
    setViewport(heightInDrawingBufferPixels) {
      if(!Number.isFinite(heightInDrawingBufferPixels)||heightInDrawingBufferPixels<=0)
        throw new RangeError('Positive drawing-buffer height required');
      viewport.value=heightInDrawingBufferPixels;
    },
    get stats() {
      return {fragments:capacity,triangles:capacity*geometry.attributes.position.count/3,
        cells:cellCount,refreshes,rebuiltCells,visible:mesh.visible};
    },
    dispose() {
      if(disposed) return;
      scene.remove(mesh);geometry.dispose();material.dispose();disposed=true;
    },
  };
}
