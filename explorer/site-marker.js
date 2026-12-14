import * as T from './vendor/three.module.min.js';

// A deliberately abstract reference cursor, in display metres. No instrument
// dimensions, materials, physical collision or shadow are inferred from it.
export function makeSiteMarker(scene,terrain) {
  const group=new T.Group();
  group.name='mapped-location-reference';
  const material=new T.MeshBasicMaterial({color:0x63d7ec,side:T.DoubleSide,toneMapped:false});
  const ring=new T.Mesh(new T.RingGeometry(.65,.72,40),material);
  ring.rotation.x=-Math.PI/2;
  ring.position.y=.06;
  const mast=new T.Mesh(new T.CylinderGeometry(.018,.018,1.8,8),material);
  mast.position.y=.9;
  const head=new T.Mesh(new T.OctahedronGeometry(.16),material);
  head.position.y=1.9;
  group.add(ring,mast,head);
  group.visible=false;
  scene.add(group);
  return (point,{compact=false}={})=>{
    group.visible=!!point;
    // Keep the source ring at its exact coordinate, but do not draw a tall
    // annotation through a rendered instrument or the flag cloth.
    mast.visible=head.visible=!compact;
    if(point) group.position.set(point.east_m,terrain.ground(point.east_m,-point.north_m),-point.north_m);
  };
}
