import * as T from './vendor/three.module.min.js';

// Original, qualitative drawings of the unloaded platforms. Display units only.
// The references constrain silhouettes and deployment arrangements. The folds,
// finer fittings, colours, attitudes and relative dimensions are illustrative.
// No image textures or engineering meshes are taken from the sources.
const gold=0xeca939, amber=0x9f5823, bright=0xffd675, silver=0xbfced7,
  white=0xe6e6db, steel=0x667587, graphite=0x273342, black=0x111823;
const signs=[-1,1], halfPi=Math.PI/2;

// Build the detail once in model space. Keeping the colours on the vertices
// lets the whole exhibit, including all the cell dividers, draw in one call.
function workshop() {
  const positions=[], normals=[], colors=[], indices=[];
  const root=new T.Group();
  function add(parent,shape,color,x,y,z) {
    const mesh=new T.Mesh(shape,null);
    mesh.userData.tint=color;
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  function frame(parent,x,y,z) {
    const g=new T.Group();
    g.position.set(x,y,z);
    parent.add(g);
    return g;
  }
  const box=(g,c,x,y,z,w,h,d)=>add(g,new T.BoxGeometry(w,h,d),c,x,y,z);
  const drum=(g,c,x,y,z,t,b,h,n=20)=>add(g,new T.CylinderGeometry(t,b,h,n),c,x,y,z);
  const ball=(g,c,x,y,z,r)=>add(g,new T.SphereGeometry(r,20,12),c,x,y,z);
  function bar(g,c,a,b,r) {
    const start=new T.Vector3(...a), end=new T.Vector3(...b);
    const mid=start.clone().lerp(end,.5);
    const rod=drum(g,c,...mid.toArray(),r,r,start.distanceTo(end),8);
    rod.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize());
    return rod;
  }
  // An uneven faceted blanket breaks the specular highlights on large surfaces.
  function blanket(g,x,y,z,w,h,d) {
    const pieces=l=>Math.ceil(l*11);
    const geo=new T.BoxGeometry(w,h,d,pieces(w),pieces(h),pieces(d));
    const p=geo.attributes.position;
    for(let i=0;i<p.count;i++) {
      const a=p.getX(i), b=p.getY(i), c=p.getZ(i);
      // The coordinate hash displaces shared edges identically on every face.
      const f=.022*Math.sin(1024*Math.sin(a*143+b*287+c*701));
      p.setXYZ(i,a+f,b-f,c+f);
    }
    const flat=geo.toNonIndexed();
    flat.computeVertexNormals();
    return add(g,flat,gold,x,y,z);
  }
  // In local coordinates the cells face up.
  function array(g,x,y,z,w,d,tilt) {
    const wing=frame(g,x,y,z);
    wing.name='solar-array';
    wing.rotation.z=tilt;
    box(wing,silver,0,0,0,w,.04,d);
    box(wing,0x243760,0,.022,0,w-.035,.008,d-.035);
    for(let i=1;i<12;i++)
      box(wing,i%4?0x566898:silver,w*(i/12-.5),.027,0,i%4?.005:.014,.003,d-.04);
    for(let i=1;i<16;i++)
      box(wing,i%4?0x4a608d:0x9daabe,0,.027, d*(i/16-.5),w-.04,.003,i%4?.005:.011);
    for(const s of signs) box(wing,steel,0,-.034,s*d*.33,w,.028,.03);
  }
  function bell(g,x,y,z,r) {
    drum(g,steel,x,y+.85*r,z,.35*r,.5*r,r);
    drum(g,graphite,x,y,z,.42*r,r,1.5*r);
    drum(g,silver,x,y-.75*r,z,r,r,.1*r);
    drum(g,black,x,y-.81*r,z,.9*r,.9*r,.03*r);
  }
  function finish() {
    root.updateMatrixWorld();
    // Record named assemblies before flattening them into one draw call.
    root.userData.parts=[];
    root.traverse(m=>{
      if(m.name) root.userData.parts.push({name:m.name,bounds:new T.Box3().setFromObject(m)});
      if(!m.isMesh) return;
      const geo=m.geometry.applyMatrix4(m.matrixWorld);
      const {position,normal}=geo.attributes, offset=positions.length/3;
      const color=new T.Color(m.userData.tint);
      for(const value of position.array) positions.push(value);
      for(const value of normal.array) normals.push(value);
      for(let i=0;i<position.count;i++) colors.push(color.r,color.g,color.b);
      const count=geo.index?.count??position.count;
      for(let i=0;i<count;i++) indices.push(offset+(geo.index?geo.index.getX(i):i));
    });
    const combined=new T.BufferGeometry();
    for(const [key,values] of Object.entries({position:positions,normal:normals,color:colors}))
      combined.setAttribute(key,new T.Float32BufferAttribute(values,3));
    combined.setIndex(indices);
    const material=new T.MeshStandardMaterial({vertexColors:true,metalness:.27,roughness:.48});
    root.clear();
    root.add(new T.Mesh(combined,material));
    return root;
  }
  return {root,frame,box,drum,ball,bar,blanket,array,bell,finish};
}

// CNSA / Thomas Appéré, 4 January 2019, and CNSA / CLEP (Yutu-2 PCAM).
// https://www.planetary.org/space-images/view-of-change-4-lander-from-1
// https://www.planetary.org/space-images/change-4-lander-as-seen-from
function change4({root,frame,box,drum,bar,blanket,array,bell}) {
  drum(root,amber,0,1.44,0,1.2,1.2,1.13,8).rotation.y=Math.PI/8;
  bell(root,0,.68,0,.3);
  for(let i=0;i<8;i++) {
    const side=frame(root,0,0,0);
    side.rotation.y=i*Math.PI/4;
    blanket(side,0,1.44,1.11,.88,1.1,.07);
    for(const y of [.93,1.98]) box(side,bright,0,y,1.16,.88,.04,.025);
    if(i%2) {
      box(side,graphite,0,1.5,1.166,.54,.48,.035);
      for(const s of signs) box(side,steel,.26*s,1.5,1.19,.015,.47,.014);
      for(const s of signs) {
        bell(side,.09*s,.94,1.19,.079);
        drum(side,steel,.31*s,1.84,1.19,.082,.082,.15).rotation.x=halfPi;
        drum(side,black,.31*s,1.84,1.27,.065,.065,.02).rotation.x=halfPi;
      }
    } else {
      if(i!==0) box(side,graphite,0,1.59,1.164,.79,.53,.04);
      const foot=[0,.09,1.83];
      drum(side,gold,0,.05,1.83,.19,.15,.08);
      bar(side,silver,foot,[0,1.17,1.13],.044);
      bar(side,amber,[0,.37,1.65],[0,1.2,1.11],.069);
      for(const s of signs) bar(side,bright,[.45*s,.9,.87],[0,.36,1.66],.023);
    }
  }
  for(const s of signs) {
    bar(root,steel,[s,1.9,0],[1.4*s,1.9,0],.043);
    array(root,1.92*s,1.78,0,1.3,1.75,-.21*s);
    array(root,.78*s,2.095,0,.48,1.04,-.23*s);
    // Two narrow rails, each with a change in slope, below the transfer frame.
    const x=.46*s;
    bar(root,steel,[x,1.92,1.15],[x,.52,1.54],.035);
    bar(root,steel,[x,.9,.94],[x,.52,1.8],.026);
    box(root,steel,x,.52,1.65,.21,.054,.48);
    const rail=frame(root,x,.525,1.88);
    rail.name='ramp-rail';
    rail.rotation.x=.52;
    box(rail,silver,0,0,.5,.21,.038,1.04);
    for(const t of signs) {
      box(rail,white,t*.093,.027,.5,.024,.044,1.04);
      for(let i=0;i<13;i++) box(rail,graphite,t*.056,.021,.075*i+.04,.02,.007,.026);
    }
  }
  box(root,graphite,0,.54,1.59,1.04,.052,.065);
  box(root,white,0,2.02,.04,.94,.045,1.85);
  for(const s of signs) box(root,steel,s*.4,2.06,0,.045,.045,1.83);
  drum(root,silver,-.34,2.28,-.73,.027,.035,.49);
  box(root,white,-.34,2.54,-.73,.24,.14,.12);
  for(const x of [-.4,-.28]) drum(root,graphite,x,2.54,-.65,.047,.047,.06).rotation.x=halfPi;
  drum(root,bright,.12,2.2,-.92,.06,.085,.38);
  drum(root,white,.12,2.76,-.92,.009,.012,.84);
  const dish=frame(root,.55,2.2,-.72);
  dish.rotation.x=-.76;
  drum(dish,white,0,0,0,.22,.07,.095);
  bar(dish,steel,[0,0,0],[0,.16,0],.018);
}

// ISRO, Chandrayaan-3 Lander Module views and labelled lander drawing.
// https://www.isro.gov.in/Chandrayaan3_Details.html
function vikram({root,frame,box,drum,ball,bar,blanket,array,bell}) {
  box(root,silver,0,.96,0,2.21,.12,2.05);
  blanket(root,0,1.51,0,1.76,1.06,1.82);
  box(root,white,0,2.056,0,1.84,.045,1.86);
  drum(root,gold,0,2.16,-.1,.48,.48,.19);
  ball(root,0xf5bd40,0,2.23,-.1,.48).scale.y=.69;
  drum(root,amber,0,2.57,-.1,.078,.078,.04);
  for(const s of signs) {
    array(root,1.044*s,1.5,-.025,1.09,1.81,-s*1.27);
    box(root,amber,.94*s,1.25,0,.148,.52,1.78);
    for(const t of signs) {
      const foot=[1.54*s,.13,1.52*t];
      drum(root,graphite,foot[0],.076,foot[2],.163,.163,.15);
      drum(root,steel,foot[0],.15,foot[2],.15,.15,.025);
      bar(root,silver,foot,[s*1.01,1,t],.052);
      bar(root,gold,[1.35*s,.43,1.34*t],[s*1.01,1,t],.061);
      bar(root,bright,foot,[s*.44,.955,.92*t],.023);
      bar(root,bright,foot,[s*1.08,.955,.4*t],.023);
      bell(root,s*.55,.646,t*.57,.208);
      box(root,graphite,s*.78,1.83,t*.96,.17,.13,.12);
      drum(root,steel,s*.78,1.83,t*1.04,.056,.056,.07).rotation.x=halfPi;
      box(root,amber,s*.65,2.12,t*.65,.17,.094,.16);
    }
    for(let i=0;i<3;i++) {
      box(root,steel,.62*s,1.18+.21*i,.97,.16,.12,.17);
      drum(root,black,.62*s,1.18+.21*i,1.07,.05,.05,.048).rotation.x=halfPi;
    }
    bar(root,gold,[s*.45,.96,1],[s*.45,2,1],.035);
    bar(root,bright,[s*.4,2.08,.6],[0,2.61,.64],.025);
  }
  box(root,steel,0,2.61,.64,.34,.044,.2);
  ball(root,silver,.086,2.64,.64,.061);
  drum(root,graphite,-.08,2.725,.64,.018,.02,.21);
  const back=frame(root,0,1.51,-1.075);
  back.rotation.y=halfPi;
  array(back,0,0,0,1.09,1.69,-1.25);
  // Hinged rover bay and the lighter extension at its foot.
  const ramp=frame(root,0,.94,1.02);
  ramp.name='ramp';
  ramp.rotation.x=.465;
  for(let i=0;i<2;i++) {
    box(ramp,i?steel:graphite,0,0,.5+i,.91,.05,.99);
    for(const s of signs) {
      box(ramp,silver,.42*s,.033,.5+i,.04,.056,.99);
      for(let k=0;k<8;k++) box(ramp,white,.31*s,.028,.06+i+k*.122,.148,.01,.018);
    }
  }
  box(ramp,gold,0,.06,.53,.355,.12,.36);
  box(ramp,silver,0,.032,1,.95,.05,.054);
}

// LROC (NASA / GSFC / ASU), orbital view, artist's drawing and rover panorama.
// https://www.lroc.im-ldi.com/images/402
function luna17({root,frame,box,drum,ball,bar,bell}) {
  drum(root,steel,0,.695,0,.84,.84,.89);
  bell(root,0,.35,0,.34);
  for(const s of signs) {
    for(const t of signs) {
      const x=.77*s,z=.78*t;
      ball(root,white,x,.718,z,.53);
      drum(root,steel,x,.718,z,.535,.535,.027);
      const foot=[s*1.29,.073,t*1.47];
      drum(root,silver,foot[0],.045,foot[2],.173,.206,.083);
      bar(root,steel,foot,[x,1.29,z],.05);
      bar(root,silver,foot,[x,.24,0],.023);
      bar(root,silver,foot,[0,.31,z],.023);
      ball(root,silver,x,.785,1.368*t,.185);
      bar(root,graphite,[x,.785,1.38*t],[x,1.29,1.2*t],.02);
    }
    drum(root,silver,.87*s,.691,0,.41,.41,1.31).rotation.x=halfPi;
    for(const t of signs)
      drum(root,steel,.87*s,.691,t*.31,.418,.418,.04).rotation.x=halfPi;
    box(root,white,s*.77,1.28,0,.36,.078,2.69);
    box(root,steel,0,1.219,s*.84,1.99,.11,.08);
    bar(root,steel,[1.29*s,.7,0],[1.29*s,1.43,0],.033);
    ball(root,graphite,1.29*s,1.45,0,.053);
    // Opposed pairs of ramps gave the rover two possible exits.
    const end=frame(root,0,1.27,s*1.33);
    end.rotation.y=s<0?Math.PI:0;
    const ramps=frame(end,0,0,0);
    ramps.name='ramp-set';
    ramps.rotation.x=.417;
    for(const t of signs) {
      const x=.77*t;
      box(ramps,steel,x,0,1.525,.37,.045,3.05);
      for(const d of signs) box(ramps,silver,x+.164*d,.022,1.525,.035,.063,3.05);
      for(let i=0;i<25;i++) box(ramps,white,x,.03,.067+i*.12,.308,.018,.035);
      bar(ramps,graphite,[x-.19,.01,1.52],[x+.19,.01,1.52],.032);
    }
  }
  drum(root,graphite,0,1.214,0,.546,.546,.083);
  drum(root,silver,0,1.26,0,.32,.32,.04);
}

export function makeLander(siteId) {
  const w=workshop();
  switch(siteId) {
    case 'change-4': change4(w); break;
    case 'chandrayaan-3': vikram(w); break;
    case 'luna-17': luna17(w); break;
    default: throw new RangeError('No lander exhibit for '+siteId);
  }
  return w.finish();
}
