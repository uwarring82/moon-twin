import * as T from './vendor/three.module.min.js';

// Original schematic for a non-geographic inspection display. Dimensions below
// are ratios in arbitrary display units, not metres or recovered flight sizes.
// A 60 mm focal length is an optical specification, not a lens-barrel length.
const material=(name,color,roughness,metalness=0)=>{
  const result=new T.MeshStandardMaterial({color,roughness,metalness});
  result.name=name;
  return result;
};
function mesh(parent,name,geometry,finish,x=0,y=0,z=0) {
  const part=new T.Mesh(geometry,finish);
  part.name=name; part.position.set(x,y,z);
  parent.add(part);
  return part;
}
function box(parent,name,finish,width,height,depth,x=0,y=0,z=0) {
  return mesh(parent,name,new T.BoxGeometry(width,height,depth),finish,x,y,z);
}
function shell(parent,name,finish,width,height,depth,x,y,z) {
  const radius=Math.min(width,height)*.075,w=width/2,h=height/2;
  const outline=new T.Shape();
  outline.moveTo(-w+radius,-h); outline.lineTo(w-radius,-h);
  outline.quadraticCurveTo(w,-h,w,-h+radius); outline.lineTo(w,h-radius);
  outline.quadraticCurveTo(w,h,w-radius,h); outline.lineTo(-w+radius,h);
  outline.quadraticCurveTo(-w,h,-w,h-radius); outline.lineTo(-w,-h+radius);
  outline.quadraticCurveTo(-w,-h,-w+radius,-h);
  const bevel=radius*.25;
  const geometry=new T.ExtrudeGeometry(outline,{depth:depth-2*bevel,bevelEnabled:true,
    bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,steps:1,curveSegments:4});
  geometry.translate(0,0,-depth/2+bevel);
  return mesh(parent,name,geometry,finish,x,y,z);
}
function barrel(parent,name,finish,radius,depth,x,y,z) {
  const part=mesh(parent,name,new T.CylinderGeometry(radius,radius,depth,48),finish,x,y,z);
  part.rotation.x=Math.PI/2;
  return part;
}

export function createHasselbladModel(manifest) {
  if(manifest?.schema_version!=='1.0.0'||manifest.id!=='hasselblad'||
    manifest.status!=='schematic-reference'||manifest.units!=='display-relative'||manifest.physical_scale_known!==false||
    manifest.position!==null||manifest.historical_state!==null||manifest.film_magazine_fitted!==false) {
    throw new TypeError('Hasselblad requires an unlocated, dimensionless reference manifest without a film magazine');
  }
  const g=manifest.geometry;
  const parameters=['body_width','body_height','body_depth','motor_width','motor_height','motor_depth',
    'lens_radius','lens_length','rear_window_width','rear_window_height'];
  if(parameters.some(key=>!Number.isFinite(g?.[key])||g[key]<=0)) {
    throw new RangeError('Hasselblad display proportions must be positive finite values');
  }
  if(g.rear_window_width>=g.body_width||g.rear_window_height>=g.body_height||
    g.lens_radius*2>=Math.min(g.body_width,g.body_height)) {
    throw new RangeError('Hasselblad reference openings must fit the body');
  }
  const group=new T.Group();
  group.name='apollo11-hasselblad-reference';
  Object.assign(group.userData,{modelStatus:'schematic-reference',units:'display-relative',
    locationKnown:false,filmMagazineFitted:false,physicalScaleKnown:false,
    manifest:'data/models/hasselblad/manifest.json',
    distinction:'silver lunar-surface HDC; not the black cabin HEC, TV camera or returned 16 mm DAC'});
  const silver=material('illustrative-silver-finish',0xbfc4c1,.42,.38);
  const trim=material('illustrative-bright-trim',0xe1e1d8,.3,.5);
  const dark=material('illustrative-black-controls',0x171b1b,.56,.14);
  const rubber=material('illustrative-lens-rings',0x262a29,.78,.02);
  const glass=material('opaque-optical-proxy',0x172b32,.18,.18);
  const plate=material('illustrative-register-glass',0x9caeaa,.32,.12);
  const by=g.motor_height/2, bottom=-g.body_height/2;
  shell(group,'hdc-silver-body',silver,g.body_width,g.body_height,g.body_depth,0,by,0);
  shell(group,'hdc-motor-drive',silver,g.motor_width,g.motor_height,g.motor_depth,0,bottom,-.025);
  // Body panels and oversized controls are original visual approximations of
  // source photographs. Their sizes, seams and exact positions are not surveyed.
  for(const sign of [-1,1]) {
    box(group,'hdc-side-panel-'+sign,trim,.012,g.body_height*.76,g.body_depth*.81,
      sign*(g.body_width/2+.009),by,.015);
    const side=barrel(group,'hdc-side-cover-'+sign,silver,g.body_height*.27,.025,
      sign*(g.body_width/2+.025),by+g.body_height*.1,-g.body_depth*.07);
    side.rotation.set(0,0,Math.PI/2);
    for(const z of [-.32,.32]) for(const y of [-.32,.32]) {
      const fastener=barrel(group,'hdc-panel-fastener',dark,.012,.014,
        sign*(g.body_width/2+.025),by+y*g.body_height,z*g.body_depth);
      fastener.rotation.set(0,0,Math.PI/2);
    }
  }
  box(group,'hdc-top-shoe',dark,g.body_width*.35,.035,g.body_depth*.32,0,by+g.body_height/2+.024,.035);
  box(group,'hdc-top-release',silver,g.body_width*.19,.053,g.body_depth*.18,0,by+g.body_height/2+.064,.035);
  const motorFront=-g.motor_depth/2-.035;
  box(group,'hdc-motor-front-panel',dark,g.motor_width*.79,g.motor_height*.72,.018,0,bottom,motorFront);
  const dial=barrel(group,'hdc-motor-control',dark,.072,.045,g.motor_width/2+.027,bottom,.07);
  dial.rotation.set(0,0,Math.PI/2);
  const button=barrel(group,'hdc-release-control',silver,.047,.045,-g.body_width/2-.025,by-g.body_height*.25,-g.body_depth*.25);
  button.rotation.set(0,0,Math.PI/2);

  const lens=new T.Group(); lens.name='hdc-biogon-lens-reference';
  lens.position.set(0,by,-g.body_depth/2); group.add(lens);
  const R=g.lens_radius,L=g.lens_length;
  barrel(lens,'hdc-lens-mount',trim,R*1.11,L*.10,0,0,-L*.04);
  barrel(lens,'hdc-lens-rear-ring',dark,R*1.04,L*.18,0,0,-L*.18);
  barrel(lens,'hdc-lens-barrel',dark,R*.87,L*.49,0,0,-L*.48);
  barrel(lens,'hdc-focus-ring',rubber,R*.98,L*.17,0,0,-L*.30);
  barrel(lens,'hdc-front-ring',dark,R*1.08,L*.15,0,0,-L*.81);
  for(let i=0;i<36;i++) {
    const a=2*Math.PI*i/36;
    const ridge=box(lens,'hdc-focus-ridge',rubber,R*.055,R*.075,L*.165,
      R*.98*Math.cos(a),R*.98*Math.sin(a),-L*.30);
    ridge.rotation.z=a-Math.PI/2;
  }
  // The glass is an opaque display surface; there is no camera ray-tracer or
  // claim that aperture appearance reproduces f/5.6 optics.
  const front=mesh(lens,'hdc-front-glass',new T.CircleGeometry(R*.79,48),glass,0,0,-L*.895);
  front.rotation.y=Math.PI;
  const rim=mesh(lens,'hdc-lens-mouth',new T.RingGeometry(R*.79,R*1.08,48),rubber,0,0,-L*.9);
  rim.rotation.y=Math.PI;
  for(const sign of [-1,1]) {
    box(lens,'hdc-lens-adjustment-tab',dark,R*.18,R*.24,L*.11,sign*R*.88,sign*R*.76,-L*.72);
  }

  // No magazine is attached: the inspected reference shows the exposed rear
  // interface, not a fabricated final lunar resting configuration.
  const rear=g.body_depth/2+.018,W=g.rear_window_width,H=g.rear_window_height;
  box(group,'hdc-rear-interface',dark,g.body_width*.86,g.body_height*.91,.025,0,by,rear);
  const window=box(group,'hdc-reseau-window-reference',plate,W,H,.012,0,by,rear+.018);
  window.userData.evidence='Réseau at the rear film plane is supported; window dimensions and cross positions are schematic';
  for(const sign of [-1,1]) {
    box(group,'hdc-rear-interface-rail',trim,W+.07,.025,.018,0,by+sign*(H/2+.025),rear+.027);
    box(group,'hdc-rear-interface-rail',trim,.025,H+.07,.018,sign*(W/2+.025),by,rear+.027);
  }
  for(let row=0;row<5;row++) for(let col=0;col<5;col++) {
    const x=(col-2)*W*.18,y=by+(row-2)*H*.18;
    const length=(row===2&&col===2?.045:.025)*g.body_width;
    box(group,'hdc-schematic-reseau-cross',dark,length,.004,.002,x,y,rear+.026);
    box(group,'hdc-schematic-reseau-cross',dark,.004,length,.002,x,y,rear+.027);
  }
  group.updateMatrixWorld(true);
  return group;
}
