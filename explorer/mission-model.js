import * as T from './vendor/three.module.min.js';
import {makeLander} from './lander-exhibits.mjs';
import {makeRover} from './rover-exhibits.mjs';

// A separate turntable in arbitrary display units. It knows neither the
// terrain frame nor the observing clock. Only render on demand.
export function makeTurntable(canvas,site) {
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
  const camera=new T.PerspectiveCamera(32,1,.01,100);
  const scene=new T.Scene();
  scene.add(new T.HemisphereLight(0xfffaf0,0xb7c9e8,1.7));
  for(const [color,power,x,y,z] of [[0xffedcb,2.4,4,5,3],[0xc5deff,2.1,-3,3,-4]]) {
    const light=new T.DirectionalLight(color,power);
    light.position.set(x,y,z);
    scene.add(light);
  }

  let yaw,elevation,zoom,model;
  const pointers=new Map();
  function draw() {
    if(!model || !canvas.clientWidth || !canvas.clientHeight) return;
    camera.aspect=canvas.clientWidth/canvas.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
    const halfAngle=Math.atan(Math.tan(T.MathUtils.degToRad(camera.fov/2))*Math.min(1,camera.aspect));
    const distance=1.09/Math.sin(halfAngle)/zoom;
    camera.position.setFromSphericalCoords(distance,Math.PI/2-elevation,yaw);
    camera.lookAt(0,0,0);
    renderer.render(scene,camera);
  }
  function change(dx=0,dy=0,factor=1) {
    yaw+=dx;
    elevation=T.MathUtils.clamp(elevation+dy,-1.53,1.53);
    zoom=T.MathUtils.clamp(zoom*factor,.65,2.6);
    draw();
  }
  function adjust(action) {
    if(action==='reset') {
      const platform=site==='luna-17' && model?.name==='lander';
      yaw=platform ? .83 : .59;
      elevation=platform ? .47 : .32;
      zoom=1;
      draw();
    } else if(action==='left' || action==='right') change(action==='left'?-.32:.32);
    else if(action==='up' || action==='down') change(0,action==='up' ? .24 : -.24);
    else if(action==='in' || action==='out') change(0,0,action==='in'?1.2:1/1.2);
  }
  canvas.addEventListener('keydown',event=>{
    const action=new Map([['ArrowLeft','left'],['ArrowRight','right'],['ArrowUp','up'],
      ['ArrowDown','down'],['+','in'],['=','in'],['-','out'],['Home','reset']]).get(event.key);
    if(action) {event.preventDefault();adjust(action);}
  });
  canvas.addEventListener('pointerdown',event=>{
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId,event);
  });
  canvas.addEventListener('lostpointercapture',event=>pointers.delete(event.pointerId));
  canvas.addEventListener('pointermove',event=>{
    const prev=pointers.get(event.pointerId);
    if(!prev) return;
    pointers.set(event.pointerId,event);
    if(pointers.size===1) change((prev.clientX-event.clientX)*.01,(event.clientY-prev.clientY)*.01);
    if(pointers.size===2) {
      const other=[...pointers.values()].find(p=>p.pointerId!==event.pointerId);
      const span=p=>Math.max(1,Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY));
      change(0,0,span(event)/span(prev));
    }
  });
  canvas.addEventListener('wheel',event=>{
    event.preventDefault();
    change(0,0,Math.exp(-event.deltaY*.001));
  },{passive:false});

  // Keep the two small illustrations for this site in a single context.
  const models=new Map();
  function show(id) {
    if(!models.has(id)) {
      const group=id==='lander'?makeLander(site):makeRover(site);
      const bounds=new T.Box3().setFromObject(group);
      const center=bounds.getCenter(new T.Vector3());
      // A box diagonal over-estimates the radius of the wide arrays and
      // opposed ramps. Fit the actual vertices, including instanced wheels.
      let radius=0;
      const p=new T.Vector3(),instance=new T.Matrix4(),transform=new T.Matrix4();
      group.traverse(mesh=>{
        if(!mesh.isMesh) return;
        const positions=mesh.geometry.attributes.position;
        for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++) {
          transform.copy(mesh.matrixWorld);
          if(mesh.isInstancedMesh) {
            mesh.getMatrixAt(i,instance);
            transform.multiply(instance);
          }
          for(let j=0;j<positions.count;j++) {
            p.fromBufferAttribute(positions,j).applyMatrix4(transform);
            radius=Math.max(radius,p.distanceTo(center));
          }
        }
      });
      const base=new T.Group();
      base.name=id;
      base.add(group);
      group.position.sub(center);
      base.scale.setScalar(1/radius);
      models.set(id,base);
    }
    if(model) scene.remove(model);
    model=models.get(id);
    scene.add(model);
    adjust('reset');
  }
  new ResizeObserver(draw).observe(canvas);
  return {show,adjust};
}
