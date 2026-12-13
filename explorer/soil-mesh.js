import * as T from './vendor/three.module.min.js';
import {soilGrid,material} from './regolith.mjs';
import {surfaceUV} from './surface-appearance.mjs';

const {tile,divisions:n}=soilGrid, step=tile/n;
const windowSize=128;
const index=[];
for(let z=0;z<n;z++) for(let x=0;x<n;x++) {
  const j=z*(n+1)+x;
  index.push(j,j+n+1,j+1,j+1,j+n+1,j+n+2);
}
const indices=new T.Uint16BufferAttribute(index,1);

// Replace a square of the orbital mesh in both visible and shadow passes.
// The same local mesh now provides relief, depth, shading and shadow geometry.
export function makeSoilMesh(scene,terrain,surface,field) {
  const origin=new T.Vector2(), mask=new Uint8Array(windowSize**2);
  const enabled={value:true};
  const texture=new T.DataTexture(mask,windowSize,windowSize,T.RedFormat);
  texture.needsUpdate=true;
  const fine=surface.material.clone(), groundShader=surface.material.onBeforeCompile;
  function cut(shader) {
    shader.uniforms.tileMask={value:texture}; shader.uniforms.tileOrigin={value:origin};
    shader.uniforms.experimentEnabled=enabled;
    shader.vertexShader='varying vec2 tileXZ;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n tileXZ=position.xz;');
    shader.fragmentShader=`varying vec2 tileXZ; uniform vec2 tileOrigin; uniform sampler2D tileMask; uniform bool experimentEnabled;
      bool refined(vec2 uv) {
        ivec2 c=ivec2(floor(uv));
        return all(greaterThanEqual(c,ivec2(0))) && all(lessThan(c,ivec2(${windowSize}))) &&
          texelFetch(tileMask,c,0).r>.5;
      }\n`+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
      vec2 localTile=tileXZ/${tile}-tileOrigin;
      // Preserve coverage at the unchanged outer edge for multisampled silhouette pixels.
      vec2 guard=min(vec2(.04),fwidth(localTile)+.001);
      if(experimentEnabled && refined(localTile) && refined(localTile+vec2(guard.x,0.)) && refined(localTile-vec2(guard.x,0.)) &&
        refined(localTile+vec2(0.,guard.y)) && refined(localTile-vec2(0.,guard.y))) discard;`);
  }
  surface.material.onBeforeCompile=shader=>{groundShader(shader);cut(shader);};
  surface.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
  surface.customDepthMaterial.onBeforeCompile=cut;
  fine.onBeforeCompile=shader=>{
    groundShader(shader);
    shader.vertexShader='attribute float packing; varying float packedSoil;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n packedSoil=packing;');
    shader.fragmentShader='varying float packedSoil;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        float pressed=max(0.,packedSoil), loose=max(0.,-packedSoil);
        float aggregate=texture2D(soil,cropUV).r;
        diffuseColor.rgb*=(1.-.14*pressed-.08*loose)*(1.+.24*loose*surfaceDetailWeight*(aggregate-.5));`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor-=.15*pressed;')
      .replace('#include <normal_fragment_maps>',`vec3 reliefNormal=normal;
        #include <normal_fragment_maps>
        normal=normalize(mix(reliefNormal,normal,1.-.65*pressed+.4*loose));`);
  };
  const visible=new Map(), dirty=new Set();
  let initialized=false;
  function build(r) {
    const geo=new T.BufferGeometry(), count=(n+1)**2;
    const pos=new T.Float32BufferAttribute(new Float32Array(count*3),3), normals=pos.clone();
    const uv=new T.Float32BufferAttribute(new Float32Array(count*2),2);
    const base=new Float32Array(count), slopes=new Float32Array(count*2);
    for(let j=0;j<=n;j++) for(let i=0;i<=n;i++) {
      const k=j*(n+1)+i,x=(r.tx*n+i)*step,z=(r.tz*n+j)*step;
      base[k]=terrain.surveyGround(x,z);
      const normal=terrain.surveyNormal(x,z);
      slopes[k*2]=normal[0]/normal[1]; slopes[k*2+1]=normal[2]/normal[1];
      pos.setXYZ(k,x,base[k],z); uv.setXY(k,...surfaceUV(x,z));
    }
    const pack=new T.Float32BufferAttribute(new Float32Array(count),1);
    geo.setAttribute('position',pos.setUsage(T.DynamicDrawUsage));
    geo.setAttribute('normal',normals.setUsage(T.DynamicDrawUsage));
    geo.setAttribute('packing',pack.setUsage(T.DynamicDrawUsage));
    geo.setAttribute('uv',uv);geo.setIndex(indices);
    const mesh=new T.Mesh(geo,fine);mesh.castShadow=mesh.receiveShadow=true;
    scene.add(mesh);
    return {base,slopes,mesh};
  }
  function update(r,entry) {
    const {mesh,base,slopes}=entry, {height,mass,cover}=field.hydrate(r);
    const {position,normal,packing}=mesh.geometry.attributes;
    const value=(i,j)=>i>=0 && j>=0 && i<=n && j<=n ? height[j*(n+1)+i] : field.node(r.tx*n+i,r.tz*n+j)[0];
    for(let j=0;j<=n;j++) for(let i=0;i<=n;i++) {
      const k=j*(n+1)+i;
      position.setY(k,base[k]+height[k]);
      const nx=slopes[2*k]-(value(i+1,j)-value(i-1,j))/(2*step);
      const nz=slopes[2*k+1]-(value(i,j+1)-value(i,j-1))/(2*step);
      const len=Math.hypot(nx,1,nz); normal.setXYZ(k,nx/len,1/len,nz/len);
      const density=(material.thickness*material.native+mass[k])/(material.thickness+height[k]);
      const bulk=(density-material.native)/(density>=material.native ? material.packed-material.native : material.native-material.loose);
      // A thin loose coating can hide a densely packed substrate.
      const coating=Math.min(1,cover[k]/.0015);
      packing.setX(k,bulk*(1-coating)-coating);
    }
    position.needsUpdate=normal.needsUpdate=packing.needsUpdate=true;
    mesh.geometry.computeBoundingSphere();
  }
  function inside(r) {
    return r.tx>=origin.x && r.tz>=origin.y && r.tx<origin.x+windowSize && r.tz<origin.y+windowSize;
  }
  function prepare(view) {
    if(!enabled.value) return false;
    const x=Math.floor(view.x/(tile*16))*16-windowSize/2, z=Math.floor(view.z/(tile*16))*16-windowSize/2;
    const moved=!initialized || origin.x!==x || origin.y!==z;
    if(moved) {
      initialized=true;origin.set(x,z);mask.fill(0);
      for(const [r,entry] of visible) {
        if(!inside(r)) {
          scene.remove(entry.mesh);
          entry.mesh.geometry.setIndex(null); // Other tiles still use the shared index buffer.
          entry.mesh.geometry.dispose();visible.delete(r);
        }
        else mask[(r.tz-z)*windowSize+r.tx-x]=255;
      }
      for(const r of field.tiles.values()) if(inside(r) && !visible.has(r)) dirty.add(r);
      field.releaseOutside(x,z,windowSize);
    }
    const changed=moved || dirty.size>0;
    for(const r of dirty) {
      if(!inside(r)) continue;
      if(!visible.has(r)) {
        visible.set(r,build(r));mask[(r.tz-z)*windowSize+r.tx-x]=255;
      }
      update(r,visible.get(r));
    }
    if(changed) texture.needsUpdate=true;
    dirty.clear();
    return changed;
  }
  return {prepare,mark(records){for(const r of records) dirty.add(r);},
    setEnabled(value) {
      enabled.value=Boolean(value);
      for(const entry of visible.values()) entry.mesh.visible=enabled.value;
    }};
}
