import * as T from './vendor/three.module.min.js';
import {loadTerrain,terrainObstruction} from './terrain.js';
import {makeSky} from './sky.js';
import {makeDisplayComparison,displayComparisonSupported} from './display-comparison.js';

export const siteFlightCeilingM=5000;

export async function makeSiteScene(canvas,id,site,settings) {
  // The full globe stays below the sky mask even at the flight ceiling.
  // See docs/assumptions.html#change4-earth and tools/check_site_frames.mjs.
  const [terrain,drawSky]=await Promise.all([
    loadTerrain(id),makeSky(new T.TextureLoader(),{includeEarth:id!=='change-4'})
  ]);
  const renderer=new T.WebGLRenderer({canvas,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.autoClear=false;
  // These views have no automatic gain: exposure stays 1 with the comparison on or off.
  const renderComparison=makeDisplayComparison(renderer);
  let displayScale='off';
  canvas.dataset.displayScale=displayScale;
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(51,1,.1,20000);
  const {x,z,heights,normals}=terrain, vertices=new Float32Array(heights.length*3), indices=[];
  for(let j=0;j<z.length;j++) for(let i=0;i<x.length;i++) {
    const k=j*x.length+i;
    vertices.set([x[i],heights[k],z[j]],3*k);
    if(i<x.length-1 && j<z.length-1) indices.push(k,k+x.length,k+1,k+1,k+x.length,k+x.length+1);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(vertices,3));
  geometry.setAttribute('normal',new T.BufferAttribute(normals,3));
  geometry.setIndex(indices);
  scene.add(new T.Mesh(geometry,new T.MeshLambertMaterial({color:0x888888})));
  const sun=new T.DirectionalLight(0xffffff,1), earth=new T.DirectionalLight(0xaabbff,0);
  scene.add(sun,sun.target,earth,earth.target);
  // Annotations have no physical size or shadow claim.
  const points=new T.BufferGeometry();
  points.setAttribute('position',new T.Float32BufferAttribute(site.equipment.flatMap(point=>
    [point.east_m,terrain.ground(point.east_m,-point.north_m)+2,-point.north_m]),3));
  scene.add(new T.Points(points,new T.PointsMaterial({color:0x00ffff,size:8,sizeAttenuation:false})));
  canvas.dataset.site=id;
  canvas.dataset.equipmentVisible=site.equipment.map(point=>point.id).join(',');
  canvas.dataset.terrainTriangles=indices.length/3;
  canvas.dataset.apolloLayers='off';
  // Project the same annotation as the cyan point. Never assign the rover
  // an invented position, or let a label obscure the navigation controls.
  const label=document.querySelector('#lander-label');
  const anchor=new T.Vector3().fromBufferAttribute(points.attributes.position,0);
  const projected=new T.Vector3();
  function positionLabel() {
    projected.copy(anchor).project(camera);
    const left=(projected.x+1)*canvas.clientWidth/2, top=(1-projected.y)*canvas.clientHeight/2;
    const minTop=document.querySelector('#site-limit-summary').offsetHeight+80;
    const inside=Math.abs(projected.z)<=1 && left>76 && left<canvas.clientWidth-76 &&
      top>minTop && top<canvas.clientHeight-64;
    const obscured=inside && terrainObstruction(terrain,camera.position,anchor)>0;
    if(label.dataset.obscured!==String(obscured)) {
      label.dataset.obscured=String(obscured);
      if(obscured) label.setAttribute('aria-description','Behind terrain');
      else label.removeAttribute('aria-description');
    }
    label.style.visibility=inside && (!obscured || top>minTop+20)?'visible':'hidden';
    label.style.left=left+'px';
    label.style.top=top+'px';
  }
  let sky,dirty=true,heading=0,pitch=0,mode='fly',height=settings.height;
  const held=new Set(), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function orient() {
    camera.rotation.set(pitch,heading,0,'YXZ'); dirty=true;
  }
  function lookAt(target) {
    camera.lookAt(target);
    const angles=new T.Euler().setFromQuaternion(camera.quaternion,'YXZ');
    heading=angles.y; pitch=angles.x; dirty=true;
  }
  function position() {
    camera.position.x=clamp(camera.position.x,x[0],x.at(-1));
    camera.position.z=clamp(camera.position.z,z[0],z.at(-1));
    camera.position.y=terrain.ground(camera.position.x,camera.position.z)+height;
    dirty=true;
  }
  function start() {
    mode='fly'; height=settings.height;
    document.querySelector('#site-travel').value=mode;
    camera.position.set(settings.distance,0,settings.distance); position();
    lookAt(new T.Vector3(0,terrain.ground(0,0),0));
  }
  canvas.addEventListener('pointerdown',event=>{
    canvas.focus(); canvas.setPointerCapture(event.pointerId);
    lastPointer=[event.clientX,event.clientY];
  });
  let lastPointer;
  canvas.addEventListener('pointermove',event=>{
    if(canvas.hasPointerCapture(event.pointerId) && lastPointer) {
      heading-=(event.clientX-lastPointer[0])*.004;
      pitch=clamp(pitch-(event.clientY-lastPointer[1])*.004,-1.55,1.55); orient();
    }
    lastPointer=[event.clientX,event.clientY];
  });
  canvas.addEventListener('pointerup',()=>{lastPointer=null;});
  canvas.addEventListener('keydown',event=>{
    if(['KeyW','KeyA','KeyS','KeyD','KeyE','KeyQ'].includes(event.code)) {
      held.add(event.code); event.preventDefault();
    }
  });
  window.addEventListener('keyup',event=>held.delete(event.code));
  window.addEventListener('blur',()=>held.clear());
  canvas.addEventListener('blur',()=>held.clear());
  for(const button of document.querySelectorAll('[data-key]')) {
    button.addEventListener('pointerdown',event=>{
      button.setPointerCapture(event.pointerId); held.add(button.dataset.key); event.preventDefault();
    });
    for(const name of ['pointerup','pointercancel','lostpointercapture']) button.addEventListener(name,()=>held.delete(button.dataset.key));
  }
  const resize=new ResizeObserver(()=>{
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
    camera.aspect=canvas.clientWidth/canvas.clientHeight; camera.updateProjectionMatrix(); dirty=true;
  });
  resize.observe(canvas);
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault(); renderer.setAnimationLoop(null);
    document.body.dataset.sceneState='unavailable';
    const status=document.querySelector('#status'); status.hidden=false; status.textContent='Graphics connection lost. Reload to restart.';
  });
  let previous=performance.now();
  renderer.setAnimationLoop(now=>{
    const dt=Math.min(.05,(now-previous)/1000); previous=now;
    if(held.size) {
      const speed=(mode==='walk'?2:Math.max(20,height*.5))*dt;
      const forward=Number(held.has('KeyW'))-Number(held.has('KeyS'));
      const right=Number(held.has('KeyD'))-Number(held.has('KeyA'));
      camera.position.x+=(-Math.sin(heading)*forward+Math.cos(heading)*right)*speed;
      camera.position.z+=(-Math.cos(heading)*forward-Math.sin(heading)*right)*speed;
      if(mode==='fly') height=clamp(height+(Number(held.has('KeyE'))-Number(held.has('KeyQ')))*speed,2,siteFlightCeilingM);
      position();
    }
    if(!dirty || !sky) return;
    renderer.clear();
    drawSky(renderer,camera,sky,height,sky.starVisibility);
    renderer.clearDepth(); renderComparison(scene,camera,displayScale); positionLabel(); dirty=false;
  });
  start();
  return {
    start,
    displayComparisonSupported: displayComparisonSupported(renderer),
    setDisplayScale(value) { displayScale=value; canvas.dataset.displayScale=value; dirty=true; },
    travel(value) {
      mode=settings.walk && value==='walk'?'walk':'fly';
      height=mode==='walk'?1.65:settings.height;
      position();
      // Keep the heading but lift the gaze from the flyover to the local horizon.
      if(mode==='walk') { pitch=0; orient(); }
    },
    visit(point) {
      if(!point) return;
      camera.position.set(point.east_m+settings.distance,0,-point.north_m+settings.distance); position();
      lookAt(new T.Vector3(point.east_m,terrain.ground(point.east_m,-point.north_m),-point.north_m));
    },
    aim(name) { lookAt(camera.position.clone().add(new T.Vector3(...sky.bodies[name].direction))); },
    setSky(value) {
      sky=value;
      sun.position.fromArray(sky.bodies.Sun.direction); sun.intensity=2.5*sky.sunlight;
      earth.position.fromArray(sky.bodies.Earth.direction); earth.intensity=2.5*sky.earthlight;
      dirty=true;
    },
  };
}
