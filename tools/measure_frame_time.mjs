// Phone-sized draw-time measurement of the production renderer. A desktop GPU
// stands in for the phone: the result compares trees and settings, it is not a
// frame rate measured on a device. Each frame ends with a one-pixel readPixels,
// which forces a CPU-GPU synchronisation: the times include that stall and are
// draw-plus-sync times, not what a phone's compositor would show.
// Usage: node tools/measure_frame_time.mjs LOOPBACK_SITE_URL [OUTPUT_JSON]
// Env: CHROME_BIN, MOON_CPU_THROTTLE (default 4), MOON_PIXEL_RATIO (default 3;
// the renderer caps it at 2), MOON_FRAMES (default 90).
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';

const [address,outputFile]=process.argv.slice(2);
assert(address,'Usage: node tools/measure_frame_time.mjs LOOPBACK_SITE_URL [OUTPUT_JSON]');
const base=new URL(address.endsWith('/')?address:address+'/');
assert(['localhost','127.0.0.1','[::1]'].includes(base.hostname),'Serve the reviewed checkout over loopback');
const throttle=Number(process.env.MOON_CPU_THROTTLE||4);
const ratio=Number(process.env.MOON_PIXEL_RATIO||3);
const frames=Number(process.env.MOON_FRAMES||90);
if(!Number.isInteger(frames)||frames<1) throw Error('MOON_FRAMES must be a positive whole number');
const size={width:390,height:844};
// Positions match the visitor cameras in tools/capture_visuals.mjs.
const views=[
  {id:'eagle',utc:'1969-07-21T18:00:00Z',camera:[-12.4,7.2,1.65,.7,-.5,1.9]},
  {id:'ground-eye',utc:'1969-07-21T18:00:00Z',camera:[-11.65,6.78,1.65,-11.15,5.75,0]},
  {id:'as11-40-5927',utc:'1969-07-21T04:26:29Z',camera:[13.31,5.79,1.30,0,0,2.1]},
  {id:'as11-40-5948',utc:'1969-07-21T04:38:35Z',camera:[3.6,35.6,1.30,.1,24,1.0]},
];

const profile=await mkdtemp(join(tmpdir(),'moon-time-'));
const chrome=spawn(process.env.CHROME_BIN||'chromium',[
  '--headless','--no-first-run','--disable-sync','--disable-extensions',
  '--disable-background-networking','--remote-debugging-port=0',
  '--remote-debugging-address=127.0.0.1','--user-data-dir='+profile,
  ...(process.platform==='darwin'?['--use-angle=metal']:['--use-angle=swiftshader','--enable-unsafe-swiftshader']),
  'about:blank'],{stdio:'ignore'});
let socket,counter=0,fatal;
const pending=new Map(),errors=[];
chrome.on('error',error=>{fatal=error;});
async function until(get,description,limit=60000) {
  const end=Date.now()+limit;
  while(Date.now()<end) {
    if(fatal) throw fatal;
    if(chrome.exitCode!==null) throw Error('Chromium exited '+chrome.exitCode);
    const result=await get(); if(result)return result;
    await delay(100);
  }
  throw Error('Timed out: '+description);
}
function command(method,params={}) {
  const id=++counter;
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timed out'));},180000);
    pending.set(id,message=>{clearTimeout(timer);message.error?reject(Error(message.error.message)):resolve(message.result);});
    socket.send(JSON.stringify({id,method,params}));
  });
}
async function run(expression) {
  const reply=await command('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(reply.exceptionDetails) throw Error(reply.exceptionDetails.exception?.description||reply.exceptionDetails.text);
  return reply.result.value;
}

try {
  const port=await until(async()=>{try{return(await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0];}catch(error){if(error.code!=='ENOENT')throw error;}},'debug port');
  const pages=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  socket=new WebSocket(pages.find(page=>page.type==='page').webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  socket.onmessage=({data})=>{
    const message=JSON.parse(data),waiter=pending.get(message.id);
    if(waiter){pending.delete(message.id);waiter(message);}
    if(message.method==='Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description||message.params.exceptionDetails.text);
  };
  await Promise.all(['Page.enable','Runtime.enable','Network.enable'].map(method=>command(method)));
  // The phone is emulated before the scene is built: the scene reads the
  // pointer type while it loads.
  await command('Emulation.setDeviceMetricsOverride',{...size,deviceScaleFactor:ratio,mobile:true});
  await command('Emulation.setTouchEmulationEnabled',{enabled:true});
  await command('Page.navigate',{url:new URL('index.html',base).href});
  await until(()=>run(`document.readyState==='complete'&&location.href===${JSON.stringify(new URL('index.html',base).href)}`),'document');
  await command('Emulation.setCPUThrottlingRate',{rate:throttle});
  const setup=await run(`(async()=>{
    document.documentElement.innerHTML='<head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;background:#000;overflow:hidden}canvas{display:block;width:100vw;height:100vh}</style></head><body><canvas id="capture"></canvas></body>';
    const base=${JSON.stringify(base.href)};
    const [{loadTerrain},{makeScene},{skyAt},{artifactStateAt},registry,manifest]=await Promise.all([
      import(base+'explorer/terrain.js'),import(base+'explorer/scene.js'),import(base+'explorer/ephemeris.mjs'),import(base+'explorer/history.mjs'),
      fetch(base+'data/missions/artifacts.json').then(r=>r.json()),fetch(base+'data/models/apollo11-equipment/manifest.json').then(r=>r.json())]);
    const started=performance.now(),terrain=await loadTerrain(),canvas=document.querySelector('canvas');
    const world=await makeScene(canvas,terrain,{artifactRegistry:registry,equipmentManifest:manifest});
    world.resize(${size.width},${size.height});
    window.timing={terrain,world,skyAt,artifactStateAt,registry,canvas};
    const gl=canvas.getContext('webgl2'),debug=gl.getExtension('WEBGL_debug_renderer_info');
    return{scene_build_ms:Math.round(performance.now()-started),coarse_pointer:matchMedia('(pointer: coarse)').matches,
      device_pixel_ratio:devicePixelRatio,buffer:[canvas.width,canvas.height],
      renderer:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):null};
  })()`);
  assert(setup.coarse_pointer,'the phone pointer emulation must be active');
  const results=[];
  for(const view of views) {
    results.push({id:view.id,...await run(`(async()=>{
      const {terrain,world,canvas,skyAt,artifactStateAt,registry}=timing,shot=${JSON.stringify(view)};
      const sky=skyAt(new Date(shot.utc));
      world.setArtifactStates(artifactStateAt(Date.parse(shot.utc),registry));world.adapt(sky,120);
      world.setEvidence({experiment:false,orbitalImagery:false});
      const [x0,z0,height,tx,tz,targetHeight]=shot.camera,heading=Math.atan2(tx-x0,z0-tz);
      const pitch=Math.atan2(terrain.ground(tx,tz)+targetHeight-terrain.ground(x0,z0)-height,Math.hypot(tx-x0,tz-z0));
      const at=(x,z)=>({x,z,height,heading,pitch,zoom:1});
      const gl=canvas.getContext('webgl2'),pixel=new Uint8Array(4);
      // One pixel read back marks completion of the frame.
      const complete=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
      for(let i=0;i<5;i++){world.draw(at(x0,z0),sky);complete();}
      // Walk forward and back at 1.2 m/s sampled at 30 frames/s.
      const total=[],submit=[],half=${frames}/2;
      for(let i=0;i<${frames};i++) {
        const step=.04*(i<half?i:${frames}-i);
        const start=performance.now();
        world.draw(at(x0+Math.sin(heading)*step,z0-Math.cos(heading)*step),sky);
        const submitted=performance.now();complete();
        submit.push(submitted-start);total.push(performance.now()-start);
        await new Promise(requestAnimationFrame);
      }
      const at_=(list,q)=>+[...list].sort((a,b)=>a-b)[Math.min(list.length-1,Math.floor(q*list.length))].toFixed(2);
      return{median_ms:at_(total,.5),p90_ms:at_(total,.9),max_ms:at_(total,1),submit_median_ms:at_(submit,.5)};
    })()`)});
  }
  assert.deepEqual(errors,[],'browser errors');
  const report={measured_utc:new Date().toISOString(),viewport:size,cpu_throttle:throttle,frames,setup,
    scope:'draw plus one-pixel readback at phone size, '+(process.platform==='darwin'?'on the host GPU':'in software rendering (SwiftShader)')+'; not a device frame rate',views:results};
  if(outputFile) await writeFile(outputFile,JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report));
} finally {
  socket?.close();
  if(chrome.pid&&chrome.exitCode===null&&chrome.signalCode===null) {
    const gone=new Promise(done=>chrome.once('exit',done));
    chrome.kill();
    const force=setTimeout(()=>chrome.kill('SIGKILL'),5000);
    await gone;clearTimeout(force);
  }
  await rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:200})
    .catch(error=>console.error('Browser profile not removed: '+error.message));
}
