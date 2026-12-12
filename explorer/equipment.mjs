import * as T from './vendor/three.module.min.js';

// Every physical size and adopted pose comes from the evidence manifest. The
// fractional trims, surface motifs and material colours below are schematic
// visual details, not extra measurements, optical responses or aging models.
const radians=value=>value*Math.PI/180;
const makeMaterial=(color,roughness=.7,metalness=.15)=>new T.MeshStandardMaterial({color,roughness,metalness});

function addMesh(parent,name,geometry,material) {
  const mesh=new T.Mesh(geometry,material);
  mesh.name=name; mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
  return mesh;
}
function box(parent,name,material,x,y,z,width,height,depth) {
  const mesh=addMesh(parent,name,new T.BoxGeometry(width,height,depth),material);
  mesh.position.set(x,y,z);
  return mesh;
}
function rod(parent,name,material,start,end,radius) {
  const a=new T.Vector3(...start), b=new T.Vector3(...end), direction=b.clone().sub(a);
  const mesh=addMesh(parent,name,new T.CylinderGeometry(radius,radius,direction.length(),10),material);
  mesh.position.copy(a).add(b).multiplyScalar(.5);
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize());
  return mesh;
}
function cylinder(parent,name,material,radius,height,x,y,z) {
  const mesh=addMesh(parent,name,new T.CylinderGeometry(radius,radius,height,32),material);
  mesh.position.set(x,y,z);
  return mesh;
}
function quad(parent,name,material,corners) {
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(corners.flat(),3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));
  geometry.setIndex([0,1,2,0,2,3]); geometry.computeVertexNormals();
  return addMesh(parent,name,geometry,material);
}

function television(model,ground) {
  const g=model.geometry, group=new T.Group();
  const metal=makeMaterial(0xb8b8b2,.47,.55), dark=makeMaterial(0x171b1c,.64), white=makeMaterial(0xdad7ca,.82);
  const y=g.tripod_height_m;
  for(let leg=0;leg<3;leg++) {
    const a=leg*2*Math.PI/3, x=Math.sin(a)*g.tripod_radius_m,z=Math.cos(a)*g.tripod_radius_m;
    const footY=ground(x,z);
    rod(group,'tv-tripod-leg-'+leg,metal,[0,y*.91,0],[x,footY,z],g.leg_radius_m);
    rod(group,'tv-tripod-brace-'+leg,metal,[0,y*.43,0],[x*.67,footY+(y*.91-footY)*.33,z*.67],g.leg_radius_m*.45);
    box(group,'tv-tripod-foot-'+leg,dark,x,footY+g.leg_radius_m*.4,z,g.leg_radius_m*4,g.leg_radius_m*.8,g.leg_radius_m*4);
  }
  cylinder(group,'tv-tripod-column',metal,g.leg_radius_m*1.35,y*.19,0,y*.905,0);
  box(group,'tv-camera-mount',dark,0,y,0,g.body_width_m*.7,g.body_height_m*.22,g.body_depth_m*.45);
  const head=new T.Group(); head.name='tv-camera-head'; head.position.y=y+g.body_height_m*.62; group.add(head);
  box(head,'tv-camera-body',white,0,0,0,g.body_width_m,g.body_height_m,g.body_depth_m);
  box(head,'tv-camera-front',metal,0,0,-g.body_depth_m*.502,g.body_width_m*.94,g.body_height_m*.94,g.body_depth_m*.015);
  box(head,'tv-camera-back',metal,0,0,g.body_depth_m*.504,g.body_width_m*.93,g.body_height_m*.91,g.body_depth_m*.018);
  const lens=cylinder(head,'tv-camera-lens',dark,g.lens_radius_m,g.lens_length_m,0,0,-g.body_depth_m/2-g.lens_length_m/2);
  lens.rotation.x=Math.PI/2;
  const glass=makeMaterial(0x35414b,.2,.3);
  const aperture=addMesh(head,'tv-camera-aperture',new T.CircleGeometry(g.lens_radius_m*.82,28),glass);
  aperture.rotation.y=Math.PI;
  aperture.position.set(0,0,-g.body_depth_m/2-g.lens_length_m*1.01);
  box(head,'tv-camera-top-panel',dark,0,g.body_height_m*.504,g.body_depth_m*.12,g.body_width_m*.59,g.body_height_m*.02,g.body_depth_m*.27);
  rod(head,'tv-pan-handle',metal,[g.body_width_m*.46,-g.body_height_m*.2,g.body_depth_m*.15],
    [g.body_width_m*.68,-g.body_height_m*.37,g.body_depth_m*1.2],g.leg_radius_m*.35);
  return group;
}

function reflector(model,ground) {
  const g=model.geometry, group=new T.Group(), panel=new T.Group();
  const white=makeMaterial(0xdddcca,.65,.25), metal=makeMaterial(0xa6a7a5,.5,.5), black=makeMaterial(0x202426,.72);
  const tilt=radians(g.panel_tilt_deg);
  panel.name='lrrr-array-panel'; panel.rotation.x=-tilt;
  panel.position.y=g.lower_edge_height_m+Math.sin(tilt)*g.panel_depth_m/2+g.panel_thickness_m/2;
  group.add(panel);
  box(panel,'lrrr-panel',white,0,0,0,g.panel_width_m,g.panel_thickness_m,g.panel_depth_m);
  const rim=g.panel_thickness_m*.45;
  for(const x of [-1,1]) box(panel,'lrrr-side-frame',metal,x*(g.panel_width_m-rim)/2,g.panel_thickness_m*.58,0,rim,rim,g.panel_depth_m);
  for(const z of [-1,1]) box(panel,'lrrr-end-frame',metal,0,g.panel_thickness_m*.58,z*(g.panel_depth_m-rim)/2,g.panel_width_m,rim,rim);

  // Circular entrance apertures represent the 100 corner cubes. The three
  // tinted sectors are a geometric motif; no retroreflection is simulated.
  const count=g.rows*g.columns, depth=g.panel_thickness_m*.14, radius=g.cube_diameter_m/2;
  const holderGeometry=new T.CylinderGeometry(radius*1.07,radius*1.07,depth,16);
  const holders=new T.InstancedMesh(holderGeometry,black,count);
  holders.name='lrrr-corner-cube-holders'; holders.castShadow=holders.receiveShadow=true; panel.add(holders);
  const apertureGeometry=new T.CircleGeometry(radius,18); apertureGeometry.rotateX(-Math.PI/2);
  const apertures=new T.InstancedMesh(apertureGeometry,makeMaterial(0xa9bbc0,.18,.38),count);
  apertures.name='lrrr-corner-cubes'; apertures.userData.component='corner-cube-apertures';
  apertures.castShadow=apertures.receiveShadow=true; panel.add(apertures);
  const transform=new T.Object3D();
  for(let row=0;row<g.rows;row++) for(let col=0;col<g.columns;col++) {
    const i=row*g.columns+col;
    const x=(col-(g.columns-1)/2)*g.panel_width_m/(g.columns+1);
    const z=(row-(g.rows-1)/2)*g.panel_depth_m/(g.rows+1);
    transform.position.set(x,g.panel_thickness_m/2+depth/2,z); transform.updateMatrix(); holders.setMatrixAt(i,transform.matrix);
    transform.position.y=g.panel_thickness_m/2+depth+.0001; transform.updateMatrix(); apertures.setMatrixAt(i,transform.matrix);
  }
  holders.instanceMatrix.needsUpdate=apertures.instanceMatrix.needsUpdate=true;
  for(let sector=0;sector<3;sector++) {
    const face=new T.CircleGeometry(radius*.96,6,sector*2*Math.PI/3,2*Math.PI/3); face.rotateX(-Math.PI/2);
    const facets=new T.InstancedMesh(face,makeMaterial([0xc3ced0,0x748e9d,0x9aa9b5][sector],.24,.35),count);
    facets.name='lrrr-schematic-facet-'+sector; facets.receiveShadow=true;
    for(let i=0;i<count;i++) { apertures.getMatrixAt(i,transform.matrix); transform.matrix.elements[13]+=.0002; facets.setMatrixAt(i,transform.matrix); }
    facets.instanceMatrix.needsUpdate=true; panel.add(facets);
  }
  for(const xSign of [-1,1]) for(const zSign of [-1,1]) {
    const x=xSign*g.base_width_m/2,z=zSign*g.base_depth_m/2, bottom=ground(x,z);
    const local=new T.Vector3(xSign*g.panel_width_m*.42,-g.panel_thickness_m/2,zSign*g.panel_depth_m*.4);
    local.applyEuler(panel.rotation).add(panel.position);
    rod(group,'lrrr-support',metal,[x,bottom,z],local.toArray(),g.panel_thickness_m*.14);
    box(group,'lrrr-foot',white,x,bottom+g.panel_thickness_m*.12,z,g.panel_thickness_m*1.8,g.panel_thickness_m*.24,g.panel_thickness_m*1.8);
  }
  rod(group,'lrrr-carry-handle',metal,[-g.panel_width_m*.24,g.lower_edge_height_m,g.base_depth_m*.53],
    [g.panel_width_m*.24,g.lower_edge_height_m,g.base_depth_m*.53],g.panel_thickness_m*.16);
  return group;
}

function solarTexture() {
  // This repeating material is a schematic cell pattern, not a counted or
  // calibrated reproduction of the flown solar-cell layout.
  const width=192,height=32, data=new Uint8Array(width*height*4);
  for(let y=0;y<height;y++) for(let x=0;x<width;x++) {
    const edge=x%8===0||y%8===0, i=(y*width+x)*4;
    const c=edge?[73,77,82]:[27,39,62]; data.set([...c,255],i);
  }
  const texture=new T.DataTexture(data,width,height,T.RGBAFormat);
  texture.colorSpace=T.SRGBColorSpace; texture.needsUpdate=true;
  return texture;
}

function seismometer(model,ground) {
  const g=model.geometry, group=new T.Group(), hardware=new T.Group(), feet=[];
  hardware.name='psep-rigid-hardware'; group.add(hardware);
  const metal=makeMaterial(0xafaba2,.55,.42), gold=makeMaterial(0xbba56d,.68,.38), blanket=makeMaterial(0xc8b98d,.86,.18);
  // The thermal blanket follows the rendered terrain; neither its folds nor
  // the terrain seating are a measured deployment state.
  const sheet=new T.PlaneGeometry(g.blanket_width_m,g.blanket_depth_m,12,12);
  sheet.rotateX(-Math.PI/2);
  const position=sheet.attributes.position;
  for(let i=0;i<position.count;i++) {
    const x=position.getX(i),z=position.getZ(i);
    position.setY(i,ground(x,z)+.006+.004*(1+Math.sin(41*x+37*z)));
  }
  sheet.computeVertexNormals(); blanket.side=T.DoubleSide;
  addMesh(group,'psep-thermal-blanket',sheet,blanket);
  const baseHeight=g.sensor_height_m*.18;
  box(hardware,'psep-electronics-pallet',gold,0,baseHeight/2,0,g.base_width_m,baseHeight,g.base_depth_m);
  cylinder(hardware,'psep-seismometer',gold,g.sensor_radius_m,g.sensor_height_m,0,baseHeight+g.sensor_height_m/2,0);
  cylinder(hardware,'psep-sensor-lid',metal,g.sensor_radius_m*1.04,g.sensor_height_m*.035,0,baseHeight+g.sensor_height_m,0);
  const panelMaterial=makeMaterial(0xffffff,.48,.12); panelMaterial.side=T.DoubleSide; panelMaterial.map=solarTexture();
  const dz=(g.panel_bottom_separation_m-g.panel_top_separation_m)/2;
  const dy=Math.sqrt(g.panel_width_m**2-dz**2);
  group.userData.panelTiltFromVerticalDeg=Math.asin(dz/g.panel_width_m)*180/Math.PI;
  for(const sign of [-1,1]) {
    const zLow=sign*g.panel_bottom_separation_m/2,zHigh=sign*g.panel_top_separation_m/2;
    const yLow=g.lower_edge_height_m,yHigh=yLow+dy,L=g.panel_length_m;
    const corners=[[-L/2,yLow,zLow],[L/2,yLow,zLow],[L/2,yHigh,zHigh],[-L/2,yHigh,zHigh]];
    const wing=quad(hardware,'psep-solar-panel-'+sign,panelMaterial,corners);
    wing.userData.component='solar-panel'; wing.userData.length_m=L; wing.userData.width_m=g.panel_width_m;
    for(let k=0;k<4;k++) rod(hardware,'psep-panel-edge',metal,corners[k],corners[(k+1)%4],g.panel_width_m*.014);
    for(const split of [-1/6,1/6]) rod(hardware,'psep-panel-fold',metal,[L*split,yLow,zLow],[L*split,yHigh,zHigh],g.panel_width_m*.011);
    for(const side of [-1,1]) {
      const x=side*L*.4;
      rod(hardware,'psep-deployment-link',metal,[side*g.base_width_m*.4,baseHeight,sign*g.base_depth_m*.4],[x,yHigh,zHigh],g.panel_width_m*.011);
      feet.push([x,yLow,zLow]);
    }
  }
  const ax=g.base_width_m*.36,az=-g.base_depth_m*.26;
  rod(hardware,'psep-antenna-mast',metal,[ax,baseHeight,az],[ax,g.antenna_height_m,az],g.sensor_radius_m*.035);
  const antennaRadius=g.sensor_radius_m*.55;
  cylinder(hardware,'psep-antenna-hub',metal,antennaRadius*.24,g.sensor_height_m*.08,ax,g.antenna_height_m,az);
  for(let i=0;i<4;i++) {
    const angle=Math.PI*i/2;
    rod(hardware,'psep-antenna-element',metal,[ax,g.antenna_height_m,az],
      [ax+Math.cos(angle)*antennaRadius,g.antenna_height_m-g.sensor_height_m*.12,az+Math.sin(angle)*antennaRadius],g.sensor_radius_m*.018);
  }
  // Keep the published panel geometry rigid and upright. Raise only the rigid
  // assembly by the minimum vertex clearance over the display terrain; this
  // contact adjustment is not an observed equipment height or tilt. Blanket
  // vertices and the lower ends of support feet remain on the terrain.
  group.updateMatrixWorld(true);
  const point=new T.Vector3(); let lift=0;
  hardware.traverse(part=>{
    if(!part.isMesh) return;
    const positions=part.geometry.attributes.position;
    for(let i=0;i<positions.count;i++) {
      point.fromBufferAttribute(positions,i).applyMatrix4(part.matrixWorld);
      lift=Math.max(lift,ground(point.x,point.z)-point.y);
    }
  });
  hardware.position.y=lift;
  group.userData.terrainSeatingLiftM=lift;
  for(const [x,y,z] of feet) rod(group,'psep-panel-foot',metal,[x,ground(x,z),z],[x,y+lift,z],g.panel_width_m*.014);
  return group;
}

function flagTexture() {
  const width=380,height=200,data=new Uint8Array(width*height*4);
  const polygon=(x,y,points)=>{
    let inside=false;
    for(let i=0,j=points.length-1;i<points.length;j=i++) {
      const [xi,yi]=points[i],[xj,yj]=points[j];
      if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi) inside=!inside;
    }
    return inside;
  };
  const stars=[];
  for(let row=0;row<9;row++) for(let col=0;col<(row%2?5:6);col++) {
    const x=(2*col+(row%2?2:1))*.4/12, y=(row+1)*(7/13)/10;
    stars.push(Array.from({length:10},(_,i)=>{
      const a=i*Math.PI/5-Math.PI/2,r=i%2?.009:.022;
      return [x+Math.cos(a)*r/1.9,y+Math.sin(a)*r];
    }));
  }
  for(let y=0;y<height;y++) for(let x=0;x<width;x++) {
    const u=(x+.5)/width,v=(y+.5)/height;
    let c=Math.floor(v*13)%2?[232,229,213]:[164,41,46];
    if(u<.4&&v<7/13) c=stars.some(star=>polygon(u,v,star))?[232,229,213]:[27,49,82];
    // DataTexture has no DOM image flip: the top of the flag is texture v=1.
    data.set([...c,255],((height-1-y)*width+x)*4);
  }
  const texture=new T.DataTexture(data,width,height,T.RGBAFormat);
  texture.colorSpace=T.SRGBColorSpace; texture.needsUpdate=true;
  texture.userData={starCount:50,stripeCount:13,appearance:'schematic unfaded mission-era colours'};
  return texture;
}

function flag(model,ground) {
  const g=model.geometry, group=new T.Group(), mast=new T.Group(); group.add(mast);
  const metal=makeMaterial(0xc2bdb2,.5,.5), yaw=radians(model.placement.yaw_deg);
  mast.name='flag-pole-and-cloth';
  mast.quaternion.setFromAxisAngle(new T.Vector3(-Math.sin(yaw),0,Math.cos(yaw)),radians(g.pole_tilt_west_deg));
  cylinder(mast,'flag-pole',metal,g.pole_radius_m,g.pole_height_m,0,g.pole_height_m/2,0);
  rod(mast,'flag-crossbar',metal,[0,g.pole_height_m,0],[g.crossbar_length_m,g.pole_height_m,0],g.pole_radius_m*.65);
  const cloth=new T.PlaneGeometry(g.cloth_width_m,g.cloth_height_m,56,20);
  const position=cloth.attributes.position;
  for(let i=0;i<position.count;i++) {
    const u=position.getX(i)/g.cloth_width_m+.5,v=.5-position.getY(i)/g.cloth_height_m;
    position.setXYZ(i,u*g.cloth_width_m,g.pole_height_m-v*g.cloth_height_m-
      g.cloth_height_m*.015*Math.sin(Math.PI*u)*Math.sin(Math.PI*v),
      g.fold_amplitude_m*Math.sin(14*Math.PI*u)*(1-Math.exp(-20*v)));
  }
  cloth.computeVertexNormals();
  const material=makeMaterial(0xffffff,.95,0); material.side=T.DoubleSide; material.map=flagTexture();
  const sheet=addMesh(mast,'flag-static-cloth',cloth,material);
  sheet.userData={animation:'none',appearance:'schematic folded cloth supported by crossbar; no wind model'};
  return group;
}

const constructors={'tv-camera':television,lrrr:reflector,psep:seismometer,flag};
const requiredParameters={
  'tv-camera':['body_width_m','body_height_m','body_depth_m','tripod_height_m','tripod_radius_m','leg_radius_m','lens_radius_m','lens_length_m'],
  lrrr:['panel_width_m','panel_depth_m','panel_thickness_m','rows','columns','cube_diameter_m','panel_tilt_deg','lower_edge_height_m','base_width_m','base_depth_m'],
  psep:['sensor_radius_m','sensor_height_m','base_width_m','base_depth_m','panel_length_m','panel_width_m','panel_top_separation_m','panel_bottom_separation_m','lower_edge_height_m','antenna_height_m','blanket_width_m','blanket_depth_m'],
  flag:['cloth_width_m','cloth_height_m','pole_height_m','pole_radius_m','crossbar_length_m','fold_amplitude_m','pole_tilt_west_deg'],
};

export function createEquipmentModel(model,{groundOffset=()=>0}={}) {
  if(!model||!constructors[model.id]) throw new TypeError('Unknown Apollo 11 equipment model');
  for(const key of requiredParameters[model.id]) {
    const value=model.geometry?.[key];
    if(!Number.isFinite(value)||(!key.includes('tilt')&&value<=0)) throw new RangeError('Invalid geometry parameter: '+model.id+'.'+key);
  }
  if(!Number.isFinite(model.placement?.yaw_deg)) throw new RangeError('Equipment display yaw must be explicit');
  if(model.id==='lrrr'&&(!Number.isInteger(model.geometry.rows)||!Number.isInteger(model.geometry.columns))) throw new RangeError('Reflector rows and columns must be integers');
  if(model.id==='psep'&&Math.abs(model.geometry.panel_bottom_separation_m-model.geometry.panel_top_separation_m)/2>=model.geometry.panel_width_m) throw new RangeError('Solar panel width cannot span the selected edges');
  const ground=(x,z)=>{
    const height=groundOffset(x,z);
    if(!Number.isFinite(height)) throw new RangeError('Equipment terrain height must be finite');
    return height;
  };
  const group=constructors[model.id](model,ground);
  group.name='apollo11-equipment-'+model.id;
  group.rotation.y=radians(model.placement.yaw_deg);
  Object.assign(group.userData,{featureId:model.id,artifactId:model.artifact_id,modelStatus:'approximate-reconstruction',
    geometry:structuredClone(model.geometry),poseSource:'data/models/apollo11-equipment/manifest.json',
    placement:structuredClone(model.placement)});
  return group;
}

export function makeEquipment(terrain,registry,manifest) {
  if(manifest?.schema_version!=='1.0.0'||!Array.isArray(manifest.models)||
    manifest.models.map(row=>row.id).sort().join(',')!==Object.keys(constructors).sort().join(',')||
    new Set(manifest.models.map(row=>row.artifact_id)).size!==manifest.models.length) {
    throw new TypeError('Expected the versioned four-model Apollo 11 equipment manifest');
  }
  const group=new T.Group(); group.name='apollo11-surface-equipment';
  const models=new Map(), artifactIds=new Map();
  for(const spec of manifest.models) {
    const artifact=registry.artifacts.find(row=>row.id===spec.artifact_id);
    const position=artifact?.position;
    if(!Number.isFinite(position?.local_east_m)||!Number.isFinite(position?.local_north_m)||
      position.mapped_feature?.id!==spec.id) throw new RangeError('Matching mapped equipment position is required: '+spec.id);
    const x=position.local_east_m,z=-position.local_north_m,base=terrain.ground(x,z),yaw=radians(spec.placement.yaw_deg);
    if(!Number.isFinite(base)) throw new RangeError('Equipment terrain anchor must be finite');
    const groundOffset=(localX,localZ)=>terrain.ground(x+localX*Math.cos(yaw)+localZ*Math.sin(yaw),z-localX*Math.sin(yaw)+localZ*Math.cos(yaw))-base;
    const model=createEquipmentModel(spec,{groundOffset});
    model.position.set(x,base,z); model.visible=false;
    group.add(model); models.set(spec.id,model); artifactIds.set(spec.id,spec.artifact_id);
  }
  let lastKey;
  function update(states) {
    const byId=new Map(states.map(state=>[state.id,state]));
    const visibleIds=[];
    let flagGeometry='unresolved';
    for(const [id,model] of models) {
      const state=byId.get(artifactIds.get(id));
      const visible=state?.surface_present===true&&(id!=='flag'||state.state==='standing-before-ascent');
      model.visible=visible;
      if(visible) visibleIds.push(id);
      if(id==='flag') flagGeometry=visible?'standing':state?.surface_present===false?'absent':'unresolved';
    }
    visibleIds.sort();
    const key=visibleIds.join(',')+'|'+flagGeometry,changed=key!==lastKey; lastKey=key;
    return {changed,visibleIds,flagGeometry};
  }
  return {group,models,update};
}
