import * as T from './vendor/three.module.min.js';

// Original, dimensionless illustrations for the inspection viewer only.
// The references constrain the silhouette and major features. The detailing,
// colours, relative sizes and poses are artistic choices, with no site tie.
// No external photographs, trademarks or meshes are included in these models.
const silver=0xd6d9db, steel=0x8c99a3, dark=0x30363c, charcoal=0x161b23;
const gold=0xf8af41, bronze=0xb06a29, ivory=0xf8f2de, cell=0x283e74, lens=0x0d293c;
const sides=[-1,1], halfPi=Math.PI/2;

function group(parent,x,y,z) {
  const part=new T.Group();
  parent.add(part);
  part.position.set(x,y,z);
  return part;
}

// Keep solar cells, spokes and treads to one draw per geometry and finish.
// Bake each placement into the instance matrix once, with no per-frame work.
function parts() {
  const blocks=new T.BoxGeometry(), tubes=new T.CylinderGeometry(1,1,1,16);
  const root=new T.Group(), finishes=new Map();
  function add(parent,geo,color,x,y,z) {
    if(!finishes.has(color)) {
      const glazed=color===cell || color===lens;
      finishes.set(color,new T.MeshStandardMaterial({
        color, roughness:glazed ? .37 : .48, metalness:glazed ? .14 : .29
      }));
    }
    const mesh=new T.Mesh(geo,finishes.get(color));
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  function box(parent,color,x,y,z,w,h,d) {
    const mesh=add(parent,blocks,color,x,y,z);
    mesh.scale.set(w,h,d);
    return mesh;
  }
  function rod(parent,color,radius,a,b) {
    const start=new T.Vector3(...a), end=new T.Vector3(...b);
    const mid=start.clone().lerp(end,.5), direction=end.sub(start);
    const mesh=add(parent,tubes,color,mid.x,mid.y,mid.z);
    mesh.scale.set(radius,direction.length(),radius);
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize());
  }
  // Facets break the highlight on the two foil-wrapped chassis.
  function foil(color,y,w,h,d) {
    const geo=new T.BoxGeometry(w,h,d,12,4,16);
    const points=geo.attributes.position;
    for(let i=0;i<points.count;i++) {
      const a=points.getX(i), b=points.getY(i), c=points.getZ(i);
      const k=.009*Math.cos(135*a-48*b+54*c);
      points.setXYZ(i,a-k,b+k,c+k);
    }
    const foil=geo.toNonIndexed();
    foil.computeVertexNormals();
    add(root,foil,color,0,y,0);
  }
  function finish() {
    const batches=new Map(), exhibit=new T.Group();
    root.updateMatrixWorld(true);
    // Keep the extents of the real wheel assemblies after batching.
    exhibit.userData.parts=[];
    root.traverse(mesh=>{
      if(mesh.name) exhibit.userData.parts.push({name:mesh.name,bounds:new T.Box3().setFromObject(mesh)});
      if(!mesh.isMesh) return;
      const key=mesh.geometry.id+'-'+mesh.material.id;
      if(!batches.has(key)) batches.set(key,[]);
      batches.get(key).push(mesh);
    });
    for(const meshes of batches.values()) {
      const {geometry,material}=meshes[0];
      const draw=new T.InstancedMesh(geometry,material,meshes.length);
      meshes.forEach((mesh,i)=>draw.setMatrixAt(i,mesh.matrixWorld));
      exhibit.add(draw);
    }
    return exhibit;
  }
  return {root,add,box,rod,foil,finish};
}

function camera({rod},parent,x,y,z,r) {
  const tube=(color,radius,a,b)=>rod(parent,color,radius*r,[x,y,z+a*r],[x,y,z+b*r]);
  tube(steel,1,0,.4);
  tube(charcoal,.86,.4,1.05);
  tube(silver,.96,1.05,1.26);
  tube(lens,.71,1.26,1.29);
}

// Cell grids are graphic motifs, not counts of flight cells.
function array({box},frame,w,h,cols,rows,edge) {
  box(frame,edge,0,0,0,w+.035,h+.035,.029);
  box(frame,steel,0,0,.015,w,h,.006);
  const dx=w/cols, dy=h/rows;
  for(let i=0;i<cols;i++) for(let j=0;j<rows;j++)
    box(frame,cell,(i+.5)*dx-w/2,(j+.5)*dy-h/2,.021,dx-.006,dy-.006,.008);
  for(const sign of sides) box(frame,edge,sign*w*.25,0,-.021,.02,h,.018);
}

function wheels({root,box,rod,add},kind) {
  const wire=kind==='lunokhod', compact=kind==='pragyan';
  const r=wire?.255:compact?.211:.236, w=wire?.163:compact?.133:.184;
  const zs=wire?[-.84,-.28,.28,.84]:[-.655,0,.655];
  const track=wire?.844:compact?.63:.693;
  const rim=new T.TorusGeometry(r*.93,wire?.009:.015,6,36);
  const drum=!wire && new T.CylinderGeometry(r*.89,r*.89,w*.98,32,1,true);
  for(const sign of sides) {
    const x=track*sign, hinge=x-sign*(w*.5+.058);
    for(const z of zs) {
      const hub=group(root,x,r,z);
      hub.name='drive-wheel';
      if(!wire) add(hub,drum,compact?steel:dark,0,0,0).rotation.z=halfPi;
      for(const s of sides) {
        add(hub,rim,silver,w*s*.5,0,0).rotation.y=halfPi;
        for(let i=0;i<(wire?12:6);i++) {
          const a=Math.PI*2*i/(wire?12:6);
          rod(hub,wire?steel:silver,wire?.006:.012,[s*w*.43,0,0],
            [s*w*.5,r*.92*Math.cos(a),r*.92*Math.sin(a)]);
        }
      }
      const n=wire?28:compact?16:20;
      for(let i=0;i<n;i++) {
        const a=i*2*Math.PI/n;
        box(hub,wire?steel:silver,0,(r-.01)*Math.cos(a),(r-.01)*Math.sin(a),
          w+.014,.02,wire?.012:.024).rotation.x=a;
      }
      rod(hub,wire?ivory:compact?bronze:steel,.067,[-w*.57,0,0],[w*.57,0,0]);
      rod(hub,compact?gold:silver,.047,[w*.57*sign,0,0],[w*.71*sign,0,0]);
      rod(root,dark,.044,[x,r,z],[hinge,r,z]);
      if(wire) rod(root,steel,.033,[hinge,r,z],[hinge*.74,.56,z*.85]);
    }
    if(!wire) {
      const pivot=[hinge,.495,.095], bogie=[hinge,.397,-.325];
      for(const [a,b] of [[pivot,[hinge,r,zs[2]]],[pivot,bogie],[bogie,[hinge,r,0]],[bogie,[hinge,r,zs[0]]]])
        rod(root,steel,.036,a,b);
      rod(root,compact?gold:silver,.062,pivot,[0,.495,.095]);
      rod(root,silver,.05,bogie,[hinge+.055*sign,.397,-.325]);
    }
  }
}

// Chang'e 4 terrain camera: mast, fore cameras and spectrometer,
// Yang et al., Extended Data Fig. 4: https://www.nature.com/articles/s41550-021-01530-w
// Side view, CNSA / Siyu Zhang / Kevin M. Gill:
// https://commons.wikimedia.org/wiki/File:ChangE-4,_Yutu-2.png
// Ding et al., six-wheel rocker-bogie: https://www.nature.com/articles/s41467-024-46233-8
function yutu(p) {
  const {root,box,rod,add}=p;
  wheels(p,'yutu');
  box(root,steel,0,.525,0,.92,.19,1.14);
  p.foil(silver,.764,1.04,.34,1.28);
  box(root,ivory,0,.95,0,1.068,.046,1.29);
  for(const sign of sides) {
    const wing=group(root,sign*1.12,.885,0);
    wing.rotation.order='ZXY';
    wing.rotation.z=sign*(sign===1?-.115:.026);
    wing.rotation.x=-halfPi;
    array(p,wing,1.1,1.06,8,7,gold);
    box(wing,gold,0,0,.028,.021,1.07,.008);
    box(wing,gold,0,0,.028,1.12,.018,.008);
    for(const z of [-.42,.42]) {
      rod(root,steel,.026,[sign*.496,.9,z],[sign*.625,sign===1?.94:.9,z]);
      box(root,ivory,sign*.383,1.021,z,.128,.109,.116);
      rod(root,silver,.014,[sign*.383,1.06,z],[sign*.383,1.19,z]);
    }
    camera(p,root,sign*.349,.793,.632,.059);
    for(const z of [-.46,-.2,.06,.32,.56])
      box(root,steel,sign*.521,.75,z,.026,.29,.023);
    // Two long rear radar elements.
    rod(root,steel,.012,[sign*.35,.7,-.61],[sign*.48,.86,-1.47]);
  }
  const spectrometer=group(root,-.16,.705,.671);
  spectrometer.rotation.x=.71;
  box(spectrometer,gold,0,0,0,.246,.199,.19);
  camera(p,spectrometer,0,0,.084,.071);
  box(root,ivory,.19,.77,.666,.232,.24,.055);
  // A shallow, concave dish on the aft deck.
  rod(root,steel,.045,[0,.967,-.287],[0,1.231,-.287]);
  const dish=group(root,0,1.273,-.287);
  dish.rotation.x=-.58;
  dish.rotation.y=.72;
  const bowl=new T.LatheGeometry([new T.Vector2(0,0),new T.Vector2(.116,.013),
    new T.Vector2(.227,.06),new T.Vector2(.227,.073),new T.Vector2(.116,.028),
    new T.Vector2(0,.015)],40);
  add(dish,bowl,ivory,0,0,0).rotation.x=halfPi;
  rod(dish,steel,.013,[0,0,0],[0,0,.16]);
  // Raised panorama head.
  rod(root,dark,.088,[0,.96,.366],[0,1.05,.366]);
  rod(root,gold,.045,[0,1.04,.366],[0,1.694,.366]);
  rod(root,steel,.013,[.053,1,.366],[.053,1.643,.366]);
  box(root,steel,0,1.667,.366,.16,.128,.141);
  box(root,ivory,0,1.754,.366,.547,.143,.172);
  for(const sign of sides) {
    box(root,gold,sign*.187,1.752,.375,.148,.157,.183);
    camera(p,root,sign*.187,1.752,.459,.067);
    camera(p,root,sign*.065,1.754,.447,.038);
  }
}

// ISRO, lander imager sequence "Rover rotation"
// https://www.isro.gov.in/ISRO_EN/Ch3_Video_Lunar_Orbit_Insertion.html
// ISRO, deployed rover: https://www.isro.gov.in/Chandrayaan3_Details.html
// Component diagram: https://commons.wikimedia.org/wiki/File:Chandrayaan-3_Rover.webp
function pragyan(p) {
  const {root,box,rod}=p;
  wheels(p,'pragyan');
  box(root,bronze,0,.49,0,.831,.16,1.29);
  p.foil(gold,.614,.892,.237,1.463);
  box(root,ivory,0,.737,0,.802,.018,1.378);
  box(root,silver,0,.751,0,.702,.017,.899);
  // The upright array is hinged along the long side of the chassis.
  const panel=group(root,.4,1.28,0);
  panel.rotation.y=halfPi;
  box(panel,steel,0,0,0,1.418,1.04,.025);
  array(p,group(panel,0,.126,.024),1.384,.721,14,4,gold);
  for(const z of [-.671,.671]) box(root,gold,.4,1.28,z,.043,1.016,.031);
  for(const sign of sides) {
    const z=sign*.494;
    rod(root,bronze,.031,[.4,.761,z-.103],[.4,.761,z+.103]);
    box(root,ivory,.419,1.808,sign*.606,.199,.025,.195);
    box(root,bronze,sign*.332,.617,.744,.173,.203,.053);
    box(root,gold,sign*.253,.766,.622,.155,.139,.129);
    camera(p,root,sign*.253,.763,.683,.064);
    for(const pos of [-.61,-.278,.278,.61]) {
      box(root,bronze,sign*.449,.619,pos,.013,.222,.024);
      box(root,steel,sign*.456,.696,pos,.013,.034,.034);
    }
    box(root,gold,sign*.319,.608,-.757,.191,.2,.107);
  }
  rod(root,gold,.031,[-.4,.779,-.113],[.4,.779,-.113]);
  box(root,steel,-.263,.756,.203,.182,.043,.171);
  for(let i=-3;i<=3;i++) box(root,bronze,0,.614+i*.026,.742,.411,.013,.009);
  box(root,dark,0,.573,-.749,.275,.211,.099);
  rod(root,steel,.089,[0,.573,-.761],[0,.573,-.856]);
}

// Lavochkin Association photo in Murphy, Fig. 18: https://arxiv.org/pdf/1309.6294#page=14
// Armael, museum model: https://commons.wikimedia.org/wiki/File:Lunokhod_1_moon_rover_(MMA_2011)_(1).JPG
// Museum of Cosmonautics display model (hinged solar lid and wire wheels):
// https://um.mos.ru/exhibits/maket-samohodnogo-apparata-lunohod-1/
// Reflector detail, Currie & Torre, slide 4:
// https://physics.umd.edu/nglr/Currie_Torre_School_Web_%20201910.pdf#page=4
function lunokhod(p) {
  const {root,box,rod,add}=p;
  wheels(p,'lunokhod');
  box(root,steel,0,.52,0,1.151,.18,1.591);
  for(let i=-4;i<=4;i++) rod(root,dark,Math.abs(i)===4?.059:.042,[i*.119,.52,.79],[i*.119,.52,.801]);
  for(const sign of sides) {
    for(let i=-5;i<=5;i++) rod(root,dark,.047,[sign*.568,.52,i*.132],[sign*.579,.52,i*.132]);
    const rail=sign*.652;
    rod(root,steel,.024,[rail,.525,-.696],[rail,.525,.696]);
    for(const z of [-.514,.514]) rod(root,silver,.024,[rail,.525,z],[sign*.719,1.114,z]);
  }
  add(root,new T.CylinderGeometry(1.015,.681,.695,48),silver,0,.893,0);
  add(root,new T.CylinderGeometry(1.054,1.032,.065,48),ivory,0,1.261,0);
  add(root,new T.SphereGeometry(1,40,16,0,2*Math.PI,0,halfPi),ivory,0,1.293,0).scale.y=.107;
  for(let i=0;i<32;i++) {
    const a=2*Math.PI*i/32;
    box(root,steel,1.042*Math.sin(a),1.249,1.042*Math.cos(a),.058,.061,.041).rotation.y=a;
  }
  // Lid with a circular solar array, folded back over its hinge.
  const lid=group(root,0,1.242,-.97);
  lid.rotation.x=-.925;
  const disk=group(lid,0,1.044,0);
  add(disk,new T.CylinderGeometry(1.031,1.033,.052,48),ivory,0,0,0).rotation.x=halfPi;
  add(disk,new T.CylinderGeometry(1,1,.01,48),steel,0,0,.03).rotation.x=halfPi;
  for(let i=-9;i<=9;i++) for(let j=-9;j<=9;j++) {
    if(Math.hypot(i,j)<9.55) box(disk,(i*7+j*3)%5===0?0x2d4d8c:cell,.101*i,.101*j,.038,.097,.097,.01);
  }
  rod(root,steel,.061,[-.298,1.242,-.97],[.298,1.242,-.97]);
  for(const sign of sides) {
    camera(p,root,sign*.174,1.032,.881,.097);
    rod(root,steel,.026,[sign*.443,.704,.526],[sign*.696,1.251,1.113]);
    rod(root,steel,.029,[sign*.445,1.228,.803],[sign*.696,1.251,1.113]);
    rod(root,dark,.073,[sign*.876,.939,0],[sign*1.001,.939,0]);
    rod(root,silver,.052,[sign*.986,.939,0],[sign*1.049,.939,0]);
    rod(root,steel,.011,[sign*.719,1.137,-.571],[sign*1.119,.764,-1.228]);
    rod(root,steel,.015,[sign*.874,1.065,.271],[sign*1.284,.651,.533]);
    rod(root,steel,.026,[sign*.146,.519,-.724],[sign*.116,.13,-1.149]);
    for(const z of [-.351,.351]) rod(root,dark,.034,[sign*.719,1.143,z],[sign*.932,1.143,z]);
  }
  // Lower apron and the trailing measuring wheel, see p. 18:
  // https://media.suub.uni-bremen.de/bitstream/elib/453/1/00103022-1.pdf#page=18
  box(root,ivory,-.394,.362,.828,.137,.262,.024).rotation.x=.332;
  const tail=group(root,0,.129,-1.15);
  tail.name='measuring-wheel';
  rod(tail,steel,.023,[-.144,0,0],[.144,0,0]);
  add(tail,new T.TorusGeometry(.098,.014,6,24),steel,0,0,0).rotation.y=halfPi;
  for(let j=0;j<12;j++) {
    const angle=j*Math.PI/6;
    rod(tail,steel,.006,[0,.09*Math.cos(angle),.09*Math.sin(angle)],
      [0,.129*Math.cos(angle),.129*Math.sin(angle)]);
  }
  for(let j=0;j<4;j++) {
    const y=.098*Math.cos(j*Math.PI/4), z=.098*Math.sin(j*Math.PI/4);
    rod(tail,steel,.007,[0,-y,-z],[0,y,z]);
  }
  // The French reflector sits on the projecting tray, opposite the boom.
  const tray=group(root,-.696,1.344,1.118);
  tray.rotation.x=-.726;
  box(tray,ivory,0,0,0,.554,.262,.111);
  box(tray,dark,0,0,.057,.509,.219,.009);
  const prism=new T.CylinderGeometry(.059,.059,.02,3);
  for(const sign of sides) for(let i=-3;i<=3;i++) {
    const aperture=add(tray,prism,0xaccce4,i*.061,sign*.05,.072);
    aperture.rotation.x=halfPi;
    if((i%2===0)===(sign===1)) aperture.rotateY(Math.PI);
  }
  rod(root,dark,.078,[.696,1.213,1.113],[.696,1.601,1.113]);
  const boom=group(root,.696,1.601,1.113);
  boom.rotation.z=.87;
  rod(boom,bronze,.031,[0,0,0],[0,.993,0]);
  for(let i=0;i<13;i++) {
    const y=i*.078;
    rod(boom,i>8?dark:ivory,.089-i*.003,[0,y,0],[0,y+.021,0]);
  }
  rod(root,ivory,.063,[.62,1.601,1.113],[.771,1.601,1.113]);
  rod(root,steel,.043,[.618,1.251,1.113],[.782,1.251,1.113]);
  rod(root,steel,.023,[.688,1.245,1.103],[.516,1.232,.766]);
  rod(root,steel,.019,[-.695,1.24,.461],[-.695,1.951,.461]);
  for(let i=0;i<8;i++) add(root,new T.CylinderGeometry(.103-.011*(i+1),.103-.011*i,.065,16),
    i%2?dark:ivory,-.695,1.446+.065*i,.461);
}

export function makeRover(siteId) {
  const p=parts();
  switch(siteId) {
    case 'change-4': yutu(p); break;
    case 'chandrayaan-3': pragyan(p); break;
    case 'luna-17': lunokhod(p); break;
    default: throw new RangeError('Unknown rover site: '+siteId);
  }
  const exhibit=p.finish();
  exhibit.name=siteId+'-rover';
  return exhibit;
}
