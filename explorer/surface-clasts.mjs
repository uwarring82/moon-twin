import {applyLunarPhotometry} from './photometry.mjs';
import * as T from './vendor/three.module.min.js';

// Surface fragments, not enlarged dust grains. Their number by size follows a
// Surveyor 1 count; positions, shapes, tones and cast-shadow strength are
// illustrative. No source maps the stones at this site. Neither the
// terrain/contact surface nor the transported regolith mass is modified.
export const surfaceClastAppearance=Object.freeze({
  cellM:1,
  cellsAcross:9,
  // N(>D) = K * D^-S per square metre, D in millimetres: the revised Surveyor 1
  // fit of NASA SP-184, table 3-11 (5e5 per 100 m2, exponent -2.11, 1 mm and up).
  // Another mare site, standing in for Tranquility Base.
  K:5000,
  S:2.11,
  DminMm:4,
  DmaxMm:40,
  rangeFadeStartM:2.5,
  rangeFadeEndM:3.5,
  pixelFadeStart:.7,
  pixelFadeEnd:1.7,
  burialFraction:.30,
  normalSampleM:.004,
  shadowMaxLengthM:.25,
  shadowLiftM:.0007,
  shadowOpacity:.75,
});

// Beyond the fine layer's reach only the larger stones are resolved. The same law,
// drawn from 12 to 80 mm, fading in where the fine layer fades out.
export const middleClastAppearance=Object.freeze({
  ...surfaceClastAppearance,
  cellsAcross:21,
  DminMm:12,
  DmaxMm:80,
  rangeFadeInStartM:2.5,
  rangeFadeInEndM:3.5,
  rangeFadeStartM:8,
  rangeFadeEndM:10,
  seed:0x5eed,
});

const modulo=(value,period)=>((value%period)+period)%period;
const glslFloat=value=>value.toFixed(8);

function randomFor(x,z,seed) {
  let state=(Math.imul(x,73856093)^Math.imul(z,19349663)^19690720^seed)>>>0;
  // Mix the cell address before generating features to avoid correlations
  // between the leading outputs of neighboring cells.
  state=Math.imul(state^(state>>>16),2246822507)>>>0;
  state=Math.imul(state^(state>>>13),3266489909)>>>0;
  state=(state^(state>>>16))>>>0;
  return ()=>(state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296;
}

function fragmentGeometry() {
  const geometry=new T.IcosahedronGeometry(1,0), position=geometry.attributes.position;
  let low=Infinity, high=-Infinity;
  for(let i=0;i<position.count;i++) {
    const x=position.getX(i), y=position.getY(i), z=position.getZ(i);
    // Copies of a shared corner get the same displacement.
    const radial=.90+.11*Math.sin(7*x+5*y-3*z);
    position.setXYZ(i,radial*x+.12*y,radial*y,radial*z-.09*x);
    const displacedY=position.getY(i);
    low=Math.min(low,displacedY);
    high=Math.max(high,displacedY);
  }

  // Make the true half-height equal to the instance's local Y scale.
  const mid=(high+low)/2, halfHeight=(high-low)/2;
  const corners=new Map();
  for(let i=0;i<position.count;i++) {
    position.setY(i,(position.getY(i)-mid)/halfHeight);
    const x=position.getX(i), y=position.getY(i), z=position.getZ(i);
    corners.set(`${x},${y},${z}`,[x,y,z]);
  }

  // Precompute squared coordinate differences so anisotropic shaping can
  // preserve the sampled diameter (the largest tip-to-tip distance).
  const points=[...corners.values()], spans=[];
  for(let i=0;i<points.length;i++) for(let j=0;j<i;j++) {
    spans.push((points[i][0]-points[j][0])**2,
      (points[i][1]-points[j][1])**2,(points[i][2]-points[j][2])**2);
  }
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return {geometry,spans};
}

const fadeGLSL=config=>`
  attribute float clastRadius;
  uniform vec3 clastEye;
  uniform float clastViewportHeight;

  float clastFade(vec3 worldCenter, float viewZ) {
    float rangeM=length(worldCenter-clastEye);
    float pixels=clastRadius*abs(projectionMatrix[1][1])*
      clastViewportHeight/max(.05,-viewZ);
    ${config.rangeFadeInEndM ? `float entering=smoothstep(${glslFloat(config.rangeFadeInStartM)},
      ${glslFloat(config.rangeFadeInEndM)},rangeM);` : 'float entering=1.;'}
    return entering*(1.-smoothstep(${glslFloat(config.rangeFadeStartM)},
      ${glslFloat(config.rangeFadeEndM)},rangeM))*
      smoothstep(${glslFloat(config.pixelFadeStart)},${glslFloat(config.pixelFadeEnd)},pixels);
  }
`;

export function addSurfaceClasts(scene,terrain,config=surfaceClastAppearance) {
  const side=config.cellsAcross;
  const minPower=config.DminMm**(-config.S), maxPower=config.DmaxMm**(-config.S);
  const powerSpan=minPower-maxPower;
  // Integrate the cumulative law over the retained diameter band, then round
  // once so every world cell occupies the same number of slots.
  const fragmentsPerCell=Math.round(config.cellM**2*config.K*powerSpan);
  const cellCount=side*side, capacity=cellCount*fragmentsPerCell;
  const slotFor=(x,z)=>modulo(z,side)*side+modulo(x,side);
  const suffix=config.seed ? '-middle' : '';
  const {geometry,spans}=fragmentGeometry();
  const radii=new T.InstancedBufferAttribute(new Float32Array(capacity),1)
    .setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('clastRadius',radii);
  const eye={value:new T.Vector3()}, viewport={value:720};
  const fadeUniforms={clastEye:eye,clastViewportHeight:viewport};
  // Disabled until the caller supplies the physical Sun direction.
  const sunDirection={value:new T.Vector3(0,-1,0)};

  const material=new T.MeshStandardMaterial({roughness:1,flatShading:true});
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,fadeUniforms);
    shader.vertexShader=fadeGLSL(config)+shader.vertexShader.replace(
      '#include <begin_vertex>',`#include <begin_vertex>
      vec4 clastWorldCenter=modelMatrix*instanceMatrix[3];
      float clastWeight=clastFade(clastWorldCenter.xyz,(viewMatrix*clastWorldCenter).z);
      // Collapse into the buried center rather than popping out of view.
      transformed*=clastWeight;`);
    applyLunarPhotometry(shader);
  };
  const mesh=new T.InstancedMesh(geometry,material,capacity);
  mesh.name='illustrative-fine-surface-clasts'+suffix;
  // The two layers compile different fade constants.
  material.customProgramCacheKey=()=>'clasts'+suffix;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.userData.evidence='World-anchored fragments with a Surveyor 1 size-frequency law; illustrative positions, shapes and shadows; no particle transport';
  mesh.userData.surfaceClastAppearance=config;
  mesh.castShadow=false;
  mesh.receiveShadow=true;
  mesh.visible=false;

  const shadowGeometry=new T.PlaneGeometry(1,1);
  shadowGeometry.setAttribute('clastRadius',radii);
  const shadowMaterial=new T.ShaderMaterial({
    uniforms:{...fadeUniforms,clastSun:sunDirection},
    transparent:true,
    blending:T.NormalBlending,
    depthTest:true,
    depthWrite:false,
    polygonOffset:true,
    polygonOffsetFactor:-1,
    polygonOffsetUnits:-1,
    toneMapped:false,
    vertexShader:fadeGLSL(config)+`
      uniform vec3 clastSun;
      varying vec2 shadowDisk;
      varying float shadowWeight;

      void main() {
        shadowDisk=position.xy*2.;
        vec4 center=modelMatrix*instanceMatrix[3];
        shadowWeight=clastFade(center.xyz,(viewMatrix*center).z);
        vec2 horizontalSun=clastSun.xz;
        float horizontalLength=length(horizontalSun);
        if(clastSun.y<=0. || horizontalLength<=0. || shadowWeight<=0.) {
          gl_Position=vec4(2.,2.,2.,1.);
          return;
        }

        vec3 axisY=(modelMatrix*instanceMatrix[1]).xyz;
        float halfHeight=length(axisY);
        vec3 normal=axisY/halfHeight;
        float burial=halfHeight*${glslFloat(config.burialFraction)};
        float protrusion=halfHeight-burial;
        // horizontalLength / clastSun.y is cot(solar elevation). Clamp
        // before dividing so a Sun just above the horizon stays finite.
        float maxLength=${glslFloat(config.shadowMaxLengthM)};
        // The tip reaches one protrusion times cot(elevation) beyond the stone's own edge.
        float shadowLength=clastRadius*.7+
          min(protrusion*horizontalLength,maxLength*clastSun.y)/clastSun.y;

        vec2 azimuth=-horizontalSun/horizontalLength;
        // Keep the anti-solar azimuth while laying the ellipse in the
        // local tangent plane. Its near tip starts at the clast anchor.
        vec3 away=normalize(vec3(normal.y*azimuth.x,
          -dot(normal.xz,azimuth),normal.y*azimuth.y));
        vec3 across=cross(normal,away);
        vec3 worldPoint=center.xyz+
          normal*(burial+${glslFloat(config.shadowLiftM)})+
          away*((position.x+.5)*shadowLength)+
          across*(shadowDisk.y*clastRadius*.65);
        gl_Position=projectionMatrix*viewMatrix*vec4(worldPoint,1.);
      }
    `,
    fragmentShader:`
      varying vec2 shadowDisk;
      varying float shadowWeight;

      void main() {
        // Narrower toward the tip, with a soft edge.
        float width=1.-.55*max(0.,shadowDisk.x);
        float mask=1.-smoothstep(.5,1.,length(vec2(shadowDisk.x,shadowDisk.y/width)));
        gl_FragColor=vec4(0.,0.,0.,mask*shadowWeight*${glslFloat(config.shadowOpacity)});
      }
    `,
  });
  const shadowMesh=new T.InstancedMesh(shadowGeometry,shadowMaterial,capacity);
  shadowMesh.name='illustrative-fine-surface-clast-shadows'+suffix;
  // Both passes use the same buried center, local Y axis, and fade radius.
  shadowMesh.instanceMatrix=mesh.instanceMatrix;
  shadowMesh.castShadow=false;
  shadowMesh.receiveShadow=false;
  shadowMesh.visible=false;
  shadowMesh.boundingSphere=new T.Sphere();
  scene.add(mesh,shadowMesh);

  const cells=new Array(cellCount), transform=new T.Object3D(), tint=new T.Color();
  const up=new T.Vector3(0,1,0), normal=new T.Vector3();
  const slope=new T.Quaternion(), yaw=new T.Quaternion();
  let initialized=false, disposed=false, refreshes=0, rebuiltCells=0;

  function populate(cellX,cellZ) {
    const slot=slotFor(cellX,cellZ), random=randomFor(cellX,cellZ,config.seed||0);
    const start=slot*fragmentsPerCell;
    for(let i=0;i<fragmentsPerCell;i++) {
      const x=(cellX+random())*config.cellM, z=(cellZ+random())*config.cellM;
      const diameterM=.001*(minPower-random()*powerSpan)**(-1/config.S);
      const sx=.85+.5*random(), sy=.60+.45*random(), sz=.8+.35*random();
      const sx2=sx*sx, sy2=sy*sy, sz2=sz*sz;
      let span2=0;
      for(let j=0;j<spans.length;j+=3)
        span2=Math.max(span2,sx2*spans[j]+sy2*spans[j+1]+sz2*spans[j+2]);
      const scale=diameterM/Math.sqrt(span2);

      const angle=2*Math.PI*random(), grey=.42+.22*random();
      const h=terrain.ground(x,z), d=config.normalSampleM;
      normal.set(-(terrain.ground(x+d,z)-terrain.ground(x-d,z))/(2*d),1,
        -(terrain.ground(x,z+d)-terrain.ground(x,z-d))/(2*d)).normalize();
      slope.setFromUnitVectors(up,normal);
      yaw.setFromAxisAngle(up,angle);
      transform.quaternion.copy(slope).multiply(yaw);
      transform.scale.set(sx*scale,sy*scale,sz*scale);
      // Seated vertically, so that a change of relief never moves a stone sideways.
      transform.position.set(x,h-config.burialFraction*transform.scale.y,z);
      transform.updateMatrix();
      mesh.setMatrixAt(start+i,transform.matrix);
      mesh.setColorAt(start+i,tint.setRGB(grey*1.015,grey,grey*.974));
      radii.setX(start+i,diameterM/2);
    }
    cells[slot]={x:cellX,z:cellZ};
  }

  function prepare(view,{terrainChanged=false}={}) {
    if(disposed) throw new Error('Surface clasts have been disposed');
    if(![view.x,view.z,view.height].every(Number.isFinite))
      throw new RangeError('Finite clast camera coordinates required');
    eye.value.set(view.x,terrain.ground(view.x,view.z)+view.height,view.z);
    const cx=Math.floor(view.x/config.cellM), cz=Math.floor(view.z/config.cellM), half=(side-1)/2;
    rebuiltCells=0;
    for(let z=cz-half;z<=cz+half;z++) for(let x=cx-half;x<=cx+half;x++) {
      const old=cells[slotFor(x,z)];
      if(!initialized||terrainChanged||!old||old.x!==x||old.z!==z) {
        populate(x,z);
        rebuiltCells++;
      }
    }
    if(rebuiltCells) {
      initialized=true;
      refreshes++;
      mesh.instanceMatrix.needsUpdate=true;
      mesh.instanceColor.needsUpdate=true;
      radii.needsUpdate=true;
      mesh.computeBoundingBox();
      mesh.computeBoundingSphere();
      // CPU culling must account for the vertex shader's maximum extension,
      // irrespective of the current Sun direction.
      shadowMesh.boundingSphere.copy(mesh.boundingSphere);
      shadowMesh.boundingSphere.radius+=config.shadowMaxLengthM+config.shadowLiftM+
        .0005*config.DmaxMm*(1+config.burialFraction);
    }
    const wasVisible=mesh.visible;
    // If all source centers are out of range, their shadows also fade out.
    mesh.visible=mesh.boundingBox.distanceToPoint(eye.value)<config.rangeFadeEndM;
    shadowMesh.visible=mesh.visible&&sunDirection.value.y>0;
    return rebuiltCells>0||wasVisible!==mesh.visible;
  }

  return {
    prepare,
    setViewport(heightInDrawingBufferPixels) {
      if(!Number.isFinite(heightInDrawingBufferPixels)||heightInDrawingBufferPixels<=0)
        throw new RangeError('Positive drawing-buffer height required');
      viewport.value=heightInDrawingBufferPixels;
    },
    setSun(x,y,z) {
      const length=Math.hypot(x,y,z);
      if(![x,y,z].every(Number.isFinite)||!Number.isFinite(length)||length===0)
        throw new RangeError('Finite nonzero Sun direction required');
      sunDirection.value.set(x/length,y/length,z/length);
      shadowMesh.visible=mesh.visible&&sunDirection.value.y>0;
    },
    get stats() {
      const stoneTriangles=capacity*geometry.attributes.position.count/3;
      const shadowTriangles=capacity*shadowGeometry.index.count/3;
      return {fragments:capacity,triangles:stoneTriangles+shadowTriangles,
        cells:cellCount,refreshes,rebuiltCells,visible:mesh.visible};
    },
    dispose() {
      if(disposed) return;
      scene.remove(mesh,shadowMesh);
      mesh.dispose();
      shadowMesh.dispose();
      geometry.dispose();
      shadowGeometry.dispose();
      material.dispose();
      shadowMaterial.dispose();
      disposed=true;
    },
  };
}
