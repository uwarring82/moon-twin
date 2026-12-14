// Reproducible visual review frames from the production terrain, renderer and
// historical resolver. These visitor cameras are not reconstructed Apollo
// photographic stations and the frames do not establish physical accuracy.
// Usage: node tools/capture_visuals.mjs LOOPBACK_SITE_URL OUTPUT_DIRECTORY [SHOT_IDS]
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdir,mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';

const [address,outputDirectory,onlyShots]=process.argv.slice(2);
assert(address&&outputDirectory,'Usage: node tools/capture_visuals.mjs LOOPBACK_SITE_URL OUTPUT_DIRECTORY [COMMA_SEPARATED_SHOT_IDS]');
const base=new URL(address.endsWith('/')?address:address+'/');
assert(['localhost','127.0.0.1','[::1]'].includes(base.hostname),'Serve the reviewed checkout over loopback');
const output=resolve(outputDirectory),profile=await mkdtemp(join(tmpdir(),'moon-visual-'));
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const startedAt=new Date().toISOString();
const synchronousCost=process.env.MOON_MEASURE_COST==='1';
const harness={path:'tools/capture_visuals.mjs',sha256:digest(await readFile(new URL(import.meta.url)))};
await mkdir(output,{recursive:true});
const chrome=spawn(process.env.CHROME_BIN||'chromium',[
  '--headless','--no-first-run','--disable-sync','--disable-extensions',
  '--disable-background-networking','--remote-debugging-port=0',
  '--remote-debugging-address=127.0.0.1','--user-data-dir='+profile,
  ...(process.platform==='darwin'?['--use-angle=metal']:['--use-angle=swiftshader','--enable-unsafe-swiftshader']),
  'about:blank'],{stdio:'ignore'});
let socket,counter=0,fatal;
const pending=new Map(),errors=[],sourceRequests=new Map();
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
    const timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timed out'));},90000);
    pending.set(id,message=>{clearTimeout(timer);message.error?reject(Error(message.error.message)):resolve(message.result);});
    socket.send(JSON.stringify({id,method,params}));
  });
}
async function run(expression) {
  const reply=await command('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(reply.exceptionDetails) throw Error(reply.exceptionDetails.exception?.description||reply.exceptionDetails.text);
  return reply.result.value;
}
const utc='1969-07-21T18:00:00Z';
const shots=[
  {id:'eagle-overview',width:1280,height:800,camera:[-12.4,7.2,1.65,.7,-.5,1.9]},
  {id:'ground-eye',width:1280,height:800,camera:[-11.65,6.78,1.65,-11.15,5.75,0]},
  {id:'ground-close',width:1280,height:800,camera:[-11.95,7.15,.32,-11.65,6.78,0]},
  {id:'psep',width:1280,height:800,camera:[-1.925,30.823,1.3,.675,28.123,.60]},
  {id:'psep-sunlit',width:1280,height:800,camera:[3.275,30.823,1.3,.675,28.123,.60]},
  {id:'tv-camera',width:1280,height:800,camera:[-14.426,-17.1,1.45,-15.826,-19,1.07],zoom:1.6},
  {id:'tv-camera-side',width:1280,height:800,camera:[-13.426,-19.9,1.45,-15.826,-19,1.07],zoom:1.6},
  {id:'reflector',width:1280,height:800,camera:[-2.606,22.56,1.1,-1.606,21.36,.22],zoom:1.8},
  {id:'sandbox-footprint',width:1280,height:800,camera:[-11.95,7.15,.55,-11.65,6.78,0],experiment:true},
  {id:'eagle-mobile',width:390,height:844,camera:[-12.4,7.2,1.65,.7,-.5,1.9]},
  {id:'psep-mobile',width:390,height:844,camera:[-1.925,30.823,1.3,.675,28.123,.60]},
  {id:'psep-tablet',width:820,height:1180,mobile:true,camera:[-1.925,30.823,1.3,.675,28.123,.60]},
  {id:'eagle-return-desktop',width:1280,height:800,camera:[-12.4,7.2,1.65,.7,-.5,1.9]},
  // Second-pass cameras. The macro view resolves the adopted crop, while the
  // walking/grazing views test its transition to subpixel material appearance.
  {id:'soil-macro',width:1280,height:800,camera:[-11.78,6.94,.13,-11.65,6.78,0]},
  {id:'soil-grazing',width:1280,height:800,camera:[-11.95,7.15,.18,-11.35,6.4,0]},
  {id:'soil-high-sun',width:1280,height:800,camera:[-11.78,6.94,.13,-11.65,6.78,0],utc:'1969-07-25T18:00:00Z'},
  // Fine-surface pass: portrait use and a cell boundary in the moving clast pool.
  {id:'soil-mobile',width:390,height:844,camera:[-11.65,6.78,1.65,-11.15,5.75,0]},
  {id:'soil-close-mobile',width:390,height:844,camera:[-11.95,7.15,.32,-11.65,6.78,0]},
  {id:'soil-tile-before',width:1280,height:800,camera:[-12.001,7.15,.32,-11.701,6.78,0]},
  {id:'soil-tile-after',width:1280,height:800,camera:[-11.999,7.15,.32,-11.699,6.78,0]},
  {id:'reflector-sunlit',width:1280,height:800,camera:[-2.606,22.56,1.1,-1.606,21.36,.22],zoom:1.8,utc:'1969-07-25T18:00:00Z'},
  {id:'reflector-walking',width:1280,height:800,camera:[-3.1,23.1,1.65,-1.606,21.36,.22],utc:'1969-07-25T18:00:00Z'},
  {id:'reflector-mobile',width:390,height:844,camera:[-2.606,22.56,1.1,-1.606,21.36,.22],zoom:1.8,utc:'1969-07-25T18:00:00Z'},
  {id:'reflector-tablet',width:820,height:1180,mobile:true,camera:[-2.606,22.56,1.1,-1.606,21.36,.22],zoom:1.8,utc:'1969-07-25T18:00:00Z'},
  // A fixed UTC and world-anchored lateral path, followed by an exact return.
  ...Array.from({length:9},(_,i)=>({id:'soil-motion-'+String(i).padStart(2,'0'),width:1280,height:800,
    camera:[-11.78+i*.005,6.94,.13,-11.65+i*.005,6.78,0],motion_frame:i})),
  {id:'soil-motion-return',width:1280,height:800,camera:[-11.78,6.94,.13,-11.65,6.78,0]},
  // Visitor cameras placed to resemble named Apollo 11 frames: position from the
  // LROC photo-station layer, UTC from that station's ground elapsed time, aim
  // and height chosen by eye. Not a photogrammetric reconstruction.
  {id:'frame-as11-40-5927',width:1280,height:1280,camera:[13.31,5.79,1.30,0,0,2.1],utc:'1969-07-21T04:26:29Z',frame:'AS11-40-5927'},
  {id:'frame-as11-40-5948',width:1280,height:1280,camera:[3.6,35.6,1.30,.1,24,1.0],utc:'1969-07-21T04:38:35Z',frame:'AS11-40-5948'},
  {id:'frame-as11-40-5878',width:1280,height:1280,camera:[-10.67,-2.59,1.30,-10.67,-3.35,0],utc:'1969-07-21T03:59:08Z',frame:'AS11-40-5878'},
  {id:'reflector-return-desktop',width:1280,height:800,camera:[-2.606,22.56,1.1,-1.606,21.36,.22],zoom:1.8,utc:'1969-07-25T18:00:00Z'},
];
const selected=onlyShots?onlyShots.split(','):shots.map(shot=>shot.id);
assert(selected.length&&new Set(selected).size===selected.length&&selected.every(id=>shots.some(shot=>shot.id===id)),'Unknown or duplicate shot ID');
try {
  const port=await until(async()=>{try{return(await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0];}catch(error){if(error.code!=='ENOENT')throw error;}},'debug port');
  const pages=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  socket=new WebSocket(pages.find(page=>page.type==='page').webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  socket.onmessage=({data})=>{
    const message=JSON.parse(data),waiter=pending.get(message.id);
    if(waiter){pending.delete(message.id);waiter(message);}
    if(message.method==='Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description||message.params.exceptionDetails.text);
    if(message.method==='Runtime.consoleAPICalled'&&message.params.type==='error') errors.push(message.params.args.map(a=>a.value||a.description).join(' '));
    if(message.method==='Network.responseReceived'&&message.params.response.url.startsWith(base.href)) {
      const {response,requestId}=message.params;
      if(response.status>=400) errors.push(response.status+' '+response.url);
      else {
        const path=response.url.slice(base.href.length).split('?')[0];
        if(/\.(?:mjs|js|json)$/.test(path)||path.startsWith('explorer/assets/')||path.startsWith('data/terrain/'))
          sourceRequests.set(response.url,{requestId,status:response.status});
      }
    }
  };
  await Promise.all(['Page.enable','Runtime.enable','Network.enable'].map(method=>command(method)));
  const chromium=await command('Browser.getVersion');
  await command('Page.navigate',{url:new URL('index.html',base).href});
  await until(()=>run(`document.readyState==='complete'&&location.href===${JSON.stringify(new URL('index.html',base).href)}`),'document');
  const setup=await run(`(async()=>{
    document.documentElement.innerHTML='<head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;background:#000;overflow:hidden}canvas{display:block;width:100vw;height:100vh}</style></head><body><canvas id="capture"></canvas></body>';
    const base=${JSON.stringify(base.href)};
    const [{loadTerrain},{makeScene},{skyAt},{artifactStateAt},registry,manifest]=await Promise.all([
      import(base+'explorer/terrain.js'),import(base+'explorer/scene.js'),import(base+'explorer/ephemeris.mjs'),import(base+'explorer/history.mjs'),
      fetch(base+'data/missions/artifacts.json').then(r=>r.json()),fetch(base+'data/models/apollo11-equipment/manifest.json').then(r=>r.json())]);
    const started=performance.now(),terrain=await loadTerrain(),canvas=document.querySelector('canvas');
    const world=await makeScene(canvas,terrain,{artifactRegistry:registry,equipmentManifest:manifest});
      const sky=skyAt(new Date(${JSON.stringify(utc)}));
    world.setArtifactStates(artifactStateAt(Date.parse(${JSON.stringify(utc)}),registry));
    world.setEvidence({experiment:false,orbitalImagery:false});world.adapt(sky,120);
    window.visualReview={terrain,world,sky,skyAt,artifactStateAt,registry,canvas,marked:false};
    const gl=canvas.getContext('webgl2'),debug=gl.getExtension('WEBGL_debug_renderer_info');
    return{load_ms:performance.now()-started,max_texture_size:gl.getParameter(gl.MAX_TEXTURE_SIZE),webgl_vendor:debug?gl.getParameter(debug.UNMASKED_VENDOR_WEBGL):null,webgl_renderer:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):null};
  })()`);
  const results=[];
  if(process.env.MOON_CHECK_SURFACE_SAMPLING==='1') {
    const checks=await run(`import(${JSON.stringify(new URL('tools/surface_render_checks.mjs',base).href)}).then(module=>module.checkSurfaceSampling())`);
    console.log('Production sampler checks: '+JSON.stringify(checks));
    const relief=await run(`import(${JSON.stringify(new URL('tools/surface_relief_render_checks.mjs',base).href)}).then(module=>module.checkSurfaceRelief())`);
    console.log('Production relief checks: '+JSON.stringify(relief));
  }
  for(const shot of shots.filter(shot=>selected.includes(shot.id))) {
    const mobile=shot.mobile??shot.width<500;
    await command('Emulation.setDeviceMetricsOverride',{width:shot.width,height:shot.height,deviceScaleFactor:1,mobile});
    await command('Emulation.setTouchEmulationEnabled',{enabled:mobile});
    const result=await run(`(()=>{
      const {terrain,world,canvas,skyAt,artifactStateAt,registry}=visualReview,shot=${JSON.stringify(shot)};
      const simulationUTC=shot.utc||${JSON.stringify(utc)},sky=skyAt(new Date(simulationUTC));
      world.setArtifactStates(artifactStateAt(Date.parse(simulationUTC),registry));world.adapt(sky,120);
      world.resize(shot.width,shot.height);world.setEvidence({experiment:!!shot.experiment,orbitalImagery:false});
      if(shot.experiment&&!visualReview.marked){world.tracks.stamp(-11.65,6.78,1.12,1,true);world.tracks.tick(2);visualReview.marked=true;}
      const [x,z,height,tx,tz,targetHeight]=shot.camera;
      const view={x,z,height,heading:Math.atan2(tx-x,z-tz),pitch:Math.atan2(terrain.ground(tx,tz)+targetHeight-terrain.ground(x,z)-height,Math.hypot(tx-x,tz-z)),zoom:shot.zoom||1,exposure:shot.exposure,
        // 52 mm of film, measured from the 10 mm reseau spacing on AS11-40-5878,
        // behind the nominal 60 mm Biogon.
        verticalFovDeg:shot.frame?2*Math.atan(26/60)*180/Math.PI:undefined};
      for(let i=0;i<3;i++)world.draw(view,sky);
      const gl=canvas.getContext('webgl2'),costReadback=new Uint8Array(4);
      // readPixels provides an observable completion barrier. gl.finish alone
      // can leave browser/driver command scheduling in CPU submission timings.
      const complete=()=>${synchronousCost}?
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,costReadback):gl.finish();
      complete();
      const submission=[],synchronized=[];
      for(let i=0;i<7;i++) {
        const start=performance.now();world.draw(view,sky);const submitted=performance.now();complete();
        submission.push(submitted-start);synchronized.push(performance.now()-start);
      }
      const fov=2*Math.atan(Math.tan(51*Math.PI/360)/Math.min(1,shot.width/shot.height));
      return{camera:view,simulation_utc:simulationUTC,illumination:{sun_direction:sky.bodies.Sun.direction,earth_direction:sky.bodies.Earth.direction,sunlight:sky.sunlight,earthlight:sky.earthlight,refracted:sky.refracted},
        exposure:{adaptation_seconds:120,target_gain:sky.gain,tone_mapping:'Three.js default NoToneMapping',tone_mapping_exposure:1},
        camera_projection:{vertical_fov_degrees:fov*180/Math.PI,effective_vertical_fov_degrees:2*Math.atan(Math.tan(fov/2)/view.zoom)*180/Math.PI,near_m:.075,far_m:16000},
        coarse_pointer:matchMedia('(pointer:coarse)').matches,timing_completion:${JSON.stringify(synchronousCost?'one RGBA pixel readback':'gl.finish call')},cpu_draw_submission_ms:submission,synchronized_draw_ms:synchronized,
        cpu_draw_submission_ms_mean:submission.reduce((a,b)=>a+b)/submission.length,
        synchronized_draw_ms_mean:synchronized.reduce((a,b)=>a+b)/synchronized.length,dataset:{...canvas.dataset}};
    })()`);
    assert.equal(result.dataset.equipmentAvailability,'ready','all equipment constructors must load');
    assert.deepEqual(errors,[],'no shader or browser errors before retaining a frame');
    if(!shot.frame) {
    assert.equal(result.dataset.equipmentVisible,'lrrr,psep,tv-camera','post-ascent historical equipment');
    assert.equal(result.dataset.flagGeometry,'unresolved','post-ascent flag pose must stay unresolved');
    assert.equal(result.dataset.eagleGeometry,'descent','post-ascent vehicle state');
    }
    if(result.dataset.shadowMapSize!==undefined) assert.equal(Number(result.dataset.shadowMapSize),Math.min(setup.max_texture_size,shot.width<700||result.coarse_pointer?2048:4096),'shadow map must follow current viewport/pointer budget');
    const screenshot=await command('Page.captureScreenshot',{captureBeyondViewport:false});
    const bytes=Buffer.from(screenshot.data,'base64'),file=shot.id+'.png';
    await writeFile(join(output,file),bytes);
    results.push({...shot,...result,screenshot:{file,sha256:digest(bytes),byte_length:bytes.length}});
    console.log('Captured '+shot.id);
  }
  assert.deepEqual(errors,[],'browser errors');
  // Hash the code, model/data and asset response bodies this browser loaded. Re-fetching a
  // mutable working tree here could incorrectly associate an earlier frame
  // with a file written after its module was imported.
  const sources=[];
  for(const [url,{requestId,status}] of [...sourceRequests].sort(([a],[b])=>a.localeCompare(b))) {
    const response=await command('Network.getResponseBody',{requestId});
    const bytes=Buffer.from(response.body,response.base64Encoded?'base64':'utf8');
    sources.push({path:url.slice(base.href.length),status,sha256:digest(bytes),byte_length:bytes.length,evidence:'actual browser response body'});
  }
  const optional='explorer/surface-appearance.mjs';
  if(!sources.some(source=>source.path===optional)) {
    const response=await fetch(new URL(optional,base));
    assert([200,404].includes(response.status),'unexpected optional-module status');
    sources.push(response.status===404?{path:optional,status:404,presence:'absent',evidence:'postcapture loopback probe; no browser import'}:
      {path:optional,status:200,presence:'present but not imported',sha256:digest(Buffer.from(await response.arrayBuffer())),evidence:'postcapture loopback probe; not a loaded module'});
  }
  await writeFile(join(output,'capture.json'),JSON.stringify({schema_version:'2.0.0',site:base.href,default_simulation_utc:utc,capture_started_utc:startedAt,capture_completed_utc:new Date().toISOString(),orbital_imagery:false,device_scale_factor:1,source:'production renderer; fixed visitor cameras and deterministic movement sequence, not an observational validation',source_identity_method:'SHA-256 of actual local JavaScript/JSON, terrain and renderer-asset browser response bodies; optional unimported file probes explicitly distinguished; no clean-HEAD claim',harness,chromium,timing_scope:synchronousCost?'Seven repeated frames per shot with one RGBA pixel readback after each draw; CPU submission and completed draw plus readback are recorded separately. Includes browser scheduling and readback overhead on software WebGL; not a measured GPU animation frame rate or real-device benchmark.':'Seven repeated frames per shot: JS CPU draw submission and draw plus gl.finish call recorded separately. Browser/driver scheduling can remain in these timings; not a measured GPU animation frame rate or real-device benchmark.',setup,errors,loaded_source_files:sources,shots:results},null,2)+'\n');
  console.log('Saved '+results.length+' production-renderer frames to '+output);
} finally {
  socket?.close();chrome.kill();
  await rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:200}).catch(()=>{});
}
