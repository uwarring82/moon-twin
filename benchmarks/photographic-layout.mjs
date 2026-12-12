import * as T from '../explorer/vendor/three.module.min.js';
import {createEquipmentModel} from '../explorer/equipment.mjs';

// Extract geometry from the very constructor used by the explorer. In
// particular, do not reproduce the renderer's pitch formula in this adapter.
export function extractLrrrLayoutFromModel(model,modelSpec) {
  if(modelSpec?.id!=='lrrr') throw new TypeError('The photographic adapter requires an LRRR model specification');
  const panel=model.getObjectByName('lrrr-array-panel'),body=model.getObjectByName('lrrr-panel'),apertures=model.getObjectByName('lrrr-corner-cubes');
  if(!panel||!body?.isMesh||!apertures?.isInstancedMesh||apertures.count!==modelSpec.geometry.rows*modelSpec.geometry.columns) {
    throw new RangeError('Production LRRR geometry is incomplete or inconsistent');
  }
  model.updateMatrixWorld(true);
  body.geometry.computeBoundingBox();
  const bounds=body.geometry.boundingBox,width=bounds.max.x-bounds.min.x,depth=bounds.max.z-bounds.min.z;
  if(!(width>0&&depth>0)) throw new RangeError('Production panel dimensions must be positive');
  const panelInverse=panel.matrixWorld.clone().invert();
  const apertureToPanel=new T.Matrix4().multiplyMatrices(panelInverse,apertures.matrixWorld);
  const instance=new T.Matrix4(),point=new T.Vector3(),features=[];
  for(let i=0;i<apertures.count;i++) {
    apertures.getMatrixAt(i,instance);
    point.set(0,0,0).applyMatrix4(instance).applyMatrix4(apertureToPanel);
    const row=Math.floor(i/modelSpec.geometry.columns),column=i%modelSpec.geometry.columns;
    features.push({id:`r${row}-c${column}`,row,column,model_uv:[(point.x-bounds.min.x)/width,(point.z-bounds.min.z)/depth],
      local_xyz_m:point.toArray(),aperture_plane_offset_m:point.y-bounds.max.y});
  }
  const panelCorners=[['panel-u0-v0',0,0],['panel-u1-v0',1,0],['panel-u1-v1',1,1],['panel-u0-v1',0,1]].map(([id,u,v])=>({
    id,model_uv:[u,v],local_xyz_m:[bounds.min.x+u*width,bounds.max.y,bounds.min.z+v*depth],
  }));
  return {panel_corners:panelCorners,features,
    panel_dimensions_m:{width,depth,top_face_height:bounds.max.y,nominal_width:modelSpec.geometry.panel_width_m,nominal_depth:modelSpec.geometry.panel_depth_m},
    aperture_count:apertures.count,
    extraction:'Production createEquipmentModel(lrrr), actual panel vertex bounds and corner-cube instance matrices, transformed into the panel frame.',
    coordinate_convention:'u increases with panel-local X, v with panel-local Z. Corner names specify image correspondence order, not a surveyed compass orientation.',
    projection_note:'The 2D operator drops panel-local Y. Raised entrance apertures and the picked visible frame edge need not be coplanar; unmodeled parallax is a shared systematic. A free homography removes camera pose and scale, so this check cannot establish panel dimensions, deployed attitude or absolute site registration.'};
}

export function extractProductionLrrrLayout(modelSpec) {
  const model=createEquipmentModel(modelSpec);
  try { return extractLrrrLayoutFromModel(model,modelSpec); }
  finally {
    const geometries=new Set(),materials=new Set();
    model.traverse(part=>{
      if(part.geometry) geometries.add(part.geometry);
      if(part.material) for(const material of Array.isArray(part.material)?part.material:[part.material]) materials.add(material);
    });
    for(const geometry of geometries) geometry.dispose();
    for(const material of materials) material.dispose();
  }
}
