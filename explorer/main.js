import {observe, observationURL, utcStamp} from './observation.js';
import {loadTerrain} from './terrain.js';
import {makeMap} from './map.js';
import {makeObservationPanel} from './observations-panel.js';
import {loadApollo11Site,mappedFeature,mappedFeatureStatus} from './site-data.mjs';
import {artifactStateAt} from './history.mjs';

const $ = selector => document.querySelector(selector);
const canvas = $('#space'), panel = $('#panel'), stage = $('#stage');
const guide = $('#guide'), skyDialog = $('#sky-dialog');
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
const rad = Math.PI / 180;
const eye = 1.65;
const featureOnEntry=new URLSearchParams(location.search).get('feature');
const locations = {
  eagle: {x: -12.4, z: 7.2, height: eye, target: [.7,-.5,3.0], mode: 'walk'},
  crater: {x: 54, z: 1, height: eye, target: [72,-9,0], mode: 'walk'},
  regional: {x: 350, z: 710, height: 620, target: [0,20,0], mode: 'fly'},
};
// Visitor framing, in metres relative to each mapped point; these are not
// historical Hasselblad camera poses or positional measurements.
const equipmentViews={
  'tv-camera':{east:2.0,south:2.8,targetHeight:1.10},
  lrrr:{east:-1.6,south:1.9,targetHeight:.25},
  psep:{east:-3.0,south:3.5,targetHeight:.40},
  flag:{east:-4.2,south:5.0,targetHeight:1.30},
};
let view = {zoom:1, mode: 'walk', heading: 0, pitch: 0, x: 0, z: 0, height: eye};
let observation, gaugeDate, tracking=false;
let eaglePresent, eaglePhase, landerClearance=4.5;
let selectedReference=null;
let selected, dirty = true, hudDue = true;
let evidenceMode, imageryChoice;
let lost = false;
// Capture context loss throughout the asynchronous asset-loading phase too.
canvas.addEventListener('webglcontextlost', () => {
  lost = true;
  window.dispatchEvent(new Event('moon-scene-unavailable'));
});
const updateObservations=makeObservationPanel($('#observation-feed'));
const held = new Set();
const moves = new Set(['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp',
  'ArrowDown','KeyE','KeyQ','ShiftLeft','ShiftRight']);
function showPanel(open) {
  panel.classList.toggle('open', open);
  $('#panel-open').setAttribute('aria-expanded', open);
  if (open) panel.querySelector('button').focus();
  dirty = hudDue = true;
}
$('#panel-open').onclick = () => showPanel(true);
$('#panel-close').onclick = () => { showPanel(false); canvas.focus(); };
$('#guide-open').addEventListener('click', () => held.clear());
$('#scene-evidence').addEventListener('toggle', () => held.clear());
const fullscreen = $('#fullscreen');
if (!document.documentElement.requestFullscreen) fullscreen.hidden = true;
fullscreen.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { fullscreen.hidden = true; }
};

const [terrain,siteData,artifactRegistry,equipmentManifest] = await Promise.all([
  loadTerrain(),
  loadApollo11Site().catch(()=>null),
  fetch(new URL('../data/missions/artifacts.json',import.meta.url)).then(response=>{
    if(!response.ok) throw new Error('Artifact registry unavailable');
    return response.json();
  }).catch(()=>null),
  fetch(new URL('../data/models/apollo11-equipment/manifest.json',import.meta.url)).then(response=>{
    if(!response.ok) throw new Error('Equipment reconstruction unavailable');
    return response.json();
  }).catch(()=>null),
]);
const {makeScene}=await import('./scene.js');
const scene = await makeScene(canvas, terrain,{artifactRegistry,equipmentManifest});
const [{makeStride},{makeSoilPanel}]=await Promise.all([import('./footsteps.mjs'),import('./soil-panel.js')]);
const stride=makeStride();
const updateSoil=makeSoilPanel(terrain,scene.gravity);
const drawMap = makeMap($('#map'), terrain, scene, (x,z) => {
  stride.reset();
  setPosition(x, z, true);
  leaveViewpoint();
  showPanel(false);
  canvas.focus({preventScroll: true});
});

function besideLander(x,z) {
  if (!eaglePresent) return true;
  if (Math.hypot(x, z) < 2.85) return false;
  return [[-4.22,0],[4.22,0],[0,-4.22],[0,4.22]].every(([px,pz]) => Math.hypot(x-px,z-pz) > .62);
}
function updateLander(history) {
  if (history.phase === eaglePhase) return;
  eaglePhase=history.phase;
  eaglePresent=history.descentPresent;
  // Conservative display collision envelopes, not surveyed vehicle dimensions.
  landerClearance=history.ascentPresent?8:4.5;
  const label = !eaglePresent ? 'Future Eagle landing site' : history.ascentPresent ? 'Eagle landed' : 'Eagle descent stage';
  document.querySelector('[data-site="eagle"] span').textContent = label;
  if (selected === 'eagle') $('#scene-name').textContent = label;
  if (eaglePresent && !besideLander(view.x, view.z)) setPosition(view.x, view.z, true);
  dirty = hudDue = true;
}
function setPosition(x,z,jump=false) {
  x = clamp(x, terrain.x[0]+1, terrain.x.at(-1)-1);
  z = clamp(z, terrain.z[0]+1, terrain.z.at(-1)-1);
  if (view.height < landerClearance && !besideLander(x,z)) {
    if (!jump) return;
    z = 5.8;
  }
  view.x = x; view.z = z;
  dirty = true;
}
function selectMode(mode, resetHeight) {
  stride.reset();
  view.mode = mode;
  $('#scuff').disabled=mode!=='walk';
  $('#scuff').textContent=mode!=='walk'?'Walk to scuff':evidenceMode==='sandbox'?'Scuff soil':'Try sandbox scuff';
  if (mode === 'walk') view.height = eye;
  else if (resetHeight) view.height = Math.max(6,view.height);
  setPosition(view.x, view.z, true);
  for (const b of document.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed', b.dataset.mode === mode);
  $('.height-pad').hidden = mode !== 'fly';
  dirty = hudDue = true;
}
function chooseSite(key) {
  selectedReference=null;
  scene.setReferencePoint(null);
  $('#site-feature').value='';
  updateReferenceStatus();
  syncReferenceURL(null);
  const site = locations[key];
  selected = key;
  tracking=false; setZoom(false);
  view.x = site.x; view.z = site.z; view.height = site.height;
  selectMode(site.mode, false);
  const [x,z,above] = site.target;
  view.heading = Math.atan2(x-view.x, view.z-z);
  view.pitch = Math.atan2(terrain.ground(x,z)+above-terrain.ground(view.x,view.z)-view.height,
    Math.hypot(x-view.x,z-view.z));
  for (const b of document.querySelectorAll('[data-site]')) b.setAttribute('aria-pressed', b.dataset.site === key);
  $('#scene-name').textContent = document.querySelector(`[data-site="${key}"] span`).textContent;
  held.clear();
  showPanel(false);
}
function leaveViewpoint() {
  if (selected) document.querySelector(`[data-site="${selected}"]`).setAttribute('aria-pressed', 'false');
  selected = null;
}
for (const b of document.querySelectorAll('[data-site]')) b.onclick = () => {
  chooseSite(b.dataset.site); canvas.focus({preventScroll:true});
};
if(siteData) {
  for(const [label,points] of [['Equipment',siteData.equipment],['Photograph stations',siteData.photo_stations]]) {
    const group=document.createElement('optgroup');group.label=label;
    for(const point of points) {
      const option=document.createElement('option');option.value=point.id;option.textContent=point.name;group.append(option);
    }
    $('#site-feature').append(group);
  }
} else {
  $('#site-feature').disabled=true;
  $('#reference-status').textContent='Mapped locations are unavailable. The terrain and historical vehicle remain accessible.';
}
function chooseReference(id) {
  const point=mappedFeature(siteData,id);
  selectedReference=point;
  $('#site-feature').value=point?.id || '';
  scene.setReferencePoint(point);
  syncReferenceURL(point);
  if(point) {
    leaveViewpoint();
    tracking=false;setZoom(false);
    selectMode('walk',false);
    const framing=equipmentViews[point.id] ?? {east:-6,south:8,targetHeight:1};
    setPosition(point.east_m+framing.east,-point.north_m+framing.south,true);
    view.heading=Math.atan2(point.east_m-view.x,view.z+point.north_m);
    view.pitch=Math.atan2(terrain.ground(point.east_m,-point.north_m)+framing.targetHeight-terrain.ground(view.x,view.z)-view.height,
      Math.hypot(point.east_m-view.x,-point.north_m-view.z));
    held.clear();
    showPanel(false);
  }
  updateReferenceStatus();
  dirty=hudDue=true;
}
function updateReferenceStatus() {
  $('#reference-status').textContent=selectedReference ? 'Reference marker · '+mappedFeatureStatus(selectedReference,observation?.date.getTime(),artifactRegistry) :
    siteData?'Visit mapped equipment or a photograph station. Instrument shapes reconstruct deployment; their later condition is unknown.':'Mapped locations are unavailable.';
}
function syncReferenceURL(point) {
  const url=new URL(location.href);
  if(point) url.searchParams.set('feature',point.id); else url.searchParams.delete('feature');
  history.replaceState(null,'',url);
}
$('#site-feature').onchange=()=>{chooseReference($('#site-feature').value);canvas.focus({preventScroll:true});};
for (const b of document.querySelectorAll('[data-mode]')) b.onclick = () => {
  if (b.dataset.mode !== view.mode) { leaveViewpoint(); selectMode(b.dataset.mode,true); }
  canvas.focus({preventScroll:true});
};
function setZoom(on) {
  view.zoom=on?6:1;
  const button=$('#zoom');
  button.setAttribute('aria-pressed',String(on));
  button.textContent=view.zoom+'×';
  button.title=on?'Return to 1× view':'Switch to 6× magnification';
  dirty=true;
}
$('#zoom').onclick=()=>{ setZoom(view.zoom===1); canvas.focus({preventScroll:true}); };
$('#sky-open').onclick=()=>{ held.clear(); skyDialog.showModal(); };
$('#sky-close').onclick=()=>skyDialog.close();
function pointAtTarget() {
  const body=observation.sky.bodies[observation.target];
  if(body.altitude+body.radius/rad<0) { tracking=false; return; }
  tracking=true;
  view.heading=body.azimuth*rad; view.pitch=body.altitude*rad;
  leaveViewpoint(); dirty=true;
}
function watch() {
  pointAtTarget(); skyDialog.close(); showPanel(false);
  canvas.focus({preventScroll:true});
}
$('#sight').onclick=$('#watch-sky').onclick=watch;

let drag;
canvas.addEventListener('pointerdown', event => {
  if (event.button !== 0 || drag) return;
  canvas.focus({preventScroll:true});
  drag = {id:event.pointerId, x:event.clientX, y:event.clientY};
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  tracking=false;
  view.heading += (event.clientX-drag.x)*.004/view.zoom;
  view.pitch = clamp(view.pitch - (event.clientY-drag.y)*.004/view.zoom, -1.54, 1.54);
  drag.x = event.clientX; drag.y = event.clientY;
  dirty = true;
});
canvas.addEventListener('lostpointercapture', () => { drag = null; });
window.addEventListener('keydown', event => {
  if (event.key === 'Escape' && panel.classList.contains('open')) { showPanel(false); $('#panel-open').focus(); }
  if (guide.open || skyDialog.open || event.altKey || event.metaKey || event.ctrlKey || !moves.has(event.code) ||
      ![document.body, canvas].includes(document.activeElement)) return;
  event.preventDefault(); held.add(event.code);
});
window.addEventListener('keyup', event => held.delete(event.code));
window.addEventListener('blur', () => held.clear());
document.addEventListener('visibilitychange', () => held.clear());
for (const b of document.querySelectorAll('[data-key]')) {
  b.addEventListener('pointerdown', event => {
    event.preventDefault(); b.setPointerCapture(event.pointerId); held.add(b.dataset.key);
  });
  b.addEventListener('lostpointercapture', () => held.delete(b.dataset.key));
  b.addEventListener('click', event => {
    if (event.detail === 0) { held.add(b.dataset.key); advance(.2); held.delete(b.dataset.key); }
  });
}

function stamp(x,z,heading,side,scuff=false) {
  if(evidenceMode!=='sandbox' || !besideLander(x,z)) return;
  const mark=scene.tracks.stamp(x,z,heading,side,scuff);
  $('#footfall').hidden=false;
  $('#foot-depth').textContent=(mark.depth*1000).toFixed(1)+' mm';
  $('#foot-compression').textContent=Math.round(mark.voidLossM3*1e6)+' cm³';
  $('#foot-moved').textContent=Math.round(mark.displacedKg*1000)+' g';
  const count=scene.tracks.count;
  $('#print-count').textContent=count+(count===1?' print':' prints');
}
$('#scuff').onclick=()=>{
  if(view.mode!=='walk') return;
  if(evidenceMode!=='sandbox') clock.setMode('sandbox');
  const forwardX=Math.sin(view.heading), forwardZ=-Math.cos(view.heading);
  // Pull the toe back if the descent stage cuts across the reach.
  let x=view.x,z=view.z;
  for(const reach of [.86,.55,.25,0]) {
    x=view.x+reach*forwardX; z=view.z+reach*forwardZ;
    if(besideLander(x,z)) break;
  }
  stamp(x,z,view.heading,1,true);
  tracking=false; leaveViewpoint(); setZoom(false);
  const elevation=Math.atan2(terrain.ground(x,z)-terrain.ground(view.x,view.z)-eye,Math.hypot(x-view.x,z-view.z));
  const box=canvas.getBoundingClientRect(), instrument=$('#soil-panel').getBoundingClientRect();
  const centre=box.left+box.width/2;
  const fraction=centre>instrument.left && centre<instrument.right ?
    clamp((instrument.bottom-box.top)/box.height+.12,.5,.80) : .5;
  const tanHalfFov=Math.tan(51*rad/2)/Math.min(1,box.width/box.height);
  view.pitch=clamp(elevation+Math.atan((2*fraction-1)*tanHalfFov),-1.54,1.54);
  dirty=hudDue=true; canvas.focus({preventScroll:true});
};

function advance(dt) {
  const key = code => Number(held.has(code));
  const fwd = key('KeyW')-key('KeyS'), right = key('KeyD')-key('KeyA');
  const turn = key('ArrowRight')-key('ArrowLeft'), tilt = key('ArrowUp')-key('ArrowDown');
  const climb = view.mode === 'fly' ? key('KeyE')-key('KeyQ') : 0;
  if (!fwd && !right && !turn && !tilt && !climb) return;
  const fast = key('ShiftLeft') || key('ShiftRight');
  const speed = view.mode === 'walk' ? 1.8 : Math.max(9, view.height*.85);
  const step = dt * speed * (fast ? 4 : 1) / Math.max(1, Math.hypot(fwd,right));
  if(turn || tilt) tracking=false;
  view.heading += turn*dt*1.35/view.zoom;
  view.pitch = clamp(view.pitch+tilt*dt/view.zoom, -1.54,1.54);
  if (fwd || right || climb) {
    leaveViewpoint();
    const minHeight = besideLander(view.x,view.z) ? eye : landerClearance;
    view.height = clamp(view.height+climb*step, minHeight, 1800);
    const dx = (Math.sin(view.heading)*fwd+Math.cos(view.heading)*right)*step;
    const dz = (-Math.cos(view.heading)*fwd+Math.sin(view.heading)*right)*step;
    const startX=view.x, startZ=view.z;
    setPosition(startX+dx, startZ+dz);
    if(view.mode==='walk') stride.walk(startX,startZ,view.x,view.z,view.heading,stamp);
  }
  dirty = true;
}

const ticks = $('#ticks');
for (let i=0; i<17; i++) ticks.appendChild(Object.assign(document.createElement('i'), {className:'tick'}));
function updateHud() {
  const bearing = ((view.heading/rad)%360+360)%360;
  const direction = ['N','NE','E','SE','S','SW','W','NW'][Math.round(bearing/45)%8];
  $('#heading').textContent = direction + '  ' + String(Math.round(bearing)%360).padStart(3,'0') + '°';
  Array.from(ticks.children).forEach((tick,i) => {
    const n = Math.floor(bearing/5) + i - 8;
    tick.style.left = (50 + (n*5-bearing)*1.5) + '%';
    tick.classList.toggle('major', n%3 === 0);
  });
  const metres = n => (Math.abs(n)<.05 ? 0 : n).toFixed(1) + ' m';
  $('#east').textContent = metres(view.x); $('#north').textContent = metres(-view.z);
  $('#height').textContent = view.height === eye ? '1.65 m' : metres(view.height);
  if (!selected) {
    const inner = Math.max(Math.abs(view.x),Math.abs(view.z)) <= terrain.half;
    const edge = Math.min(view.x-terrain.x[0], terrain.x.at(-1)-view.x, view.z-terrain.z[0], terrain.z.at(-1)-view.z);
    $('#scene-name').textContent = tracking ? observation.target + (observation.target==='Sun' && observation.sky.solarFraction<1 ? ' · '+((1-observation.sky.solarFraction)*100).toFixed(1)+'% eclipsed':'') : selectedReference ? selectedReference.name+' · mapped reference' : edge < 3 ? 'Survey boundary' : inner ? 'Landing-site survey' : 'Regional survey';
  }
  drawMap(view,selectedReference);
}
function resize() {
  scene.resize(Math.max(1,stage.clientWidth),Math.max(1,stage.clientHeight));
  dirty = hudDue = true;
}
new ResizeObserver(resize).observe(stage);
new ResizeObserver(() => { dirty = hudDue = true; }).observe($('#map'));
chooseSite('eagle');
const aimOnEntry=new URLSearchParams(location.search).has('target');
function resolvedArtifacts(ms) {
  if(!artifactRegistry) return null;
  try { return artifactStateAt(ms,artifactRegistry); } catch { return null; }
}
function updateEvidence(state) {
  if(document.body.dataset.sceneState!=='unavailable') {
    $('#evidence-context').textContent=(state.mode==='now'?'Now':state.mode==='sandbox'?'Sandbox experiment':'Historical replay')+
      ' · '+utcStamp(state.date)+'. Evidence classes describe support; the selected UTC controls historical visibility.';
  }
  if(evidenceMode!==state.mode) {
    evidenceMode=state.mode;
    imageryChoice=state.mode!=='replay';
    $('#orbital-imagery').checked=imageryChoice;
    scene.setEvidence({experiment:state.mode==='sandbox',orbitalImagery:imageryChoice});
    stride.reset();
    $('#scuff').textContent=view.mode!=='walk'?'Walk to scuff':state.mode==='sandbox'?'Scuff soil':'Try sandbox scuff';
    $('#print-count').textContent=state.mode==='sandbox'?scene.tracks.count+' prints':'Sandbox inactive';
    $('#footfall').hidden=true;
  }
  $('#evidence-mode-label').textContent=(state.mode==='now'?'Now · surface gauges are models':state.mode==='sandbox'?'Sandbox · visitor experiment':'Historical replay · reconstructed state')+
    (imageryChoice?' · later reference imagery':' · orbital imagery hidden');
  $('#experiment-status').textContent=state.mode==='sandbox'?'Visitor marks use interaction time, independently of UTC.':'Visitor marks and dust are hidden outside Sandbox.';
  const history=state.sky.eagleState;
  $('#artifact-status').textContent=history ? history.label+' · approximate geometry' : '';
  const states=resolvedArtifacts(state.date.getTime());
  const equipmentState=scene.setArtifactStates(states);
  const equipmentStatus=$('#equipment-status');
  if(canvas.dataset.equipmentAvailability==='unavailable') {
    equipmentStatus.textContent='Equipment reconstruction unavailable. Mapped reference locations remain separate from historical presence.';
  } else {
    const known=equipmentState.visibleIds.filter(id=>id!=='flag').length;
    equipmentStatus.textContent=known ? 'TV camera, reflector and seismometer: approximate deployed geometry; later condition unknown.' :
      states?.some(row=>['apollo11-tv-camera','apollo11-lrrr','apollo11-psep'].includes(row.id) && row.surface_present===null) ?
        'Equipment deployment times are unresolved within this EVA interval. Meshes appear once deployment is certain.' :
        'Surface instruments have not yet been deployed at this UTC.';
    if(equipmentState.flagGeometry==='standing') equipmentStatus.textContent+=' The flag is shown before ascent.';
    else if(states?.find(row=>row.id==='apollo11-flag')?.surface_present===true) {
      equipmentStatus.textContent+=' The flag was left behind, probably toppled at liftoff; its later pose is unresolved.';
    }
    if(states?.some(row=>row.id==='apollo11-psep' && row.state==='deployed; ceased-responding')) {
      equipmentStatus.textContent+=' The seismometer ceased responding on 25 August 1969.';
    }
  }
  updateReferenceStatus();
}
$('#orbital-imagery').onchange=()=>{
  imageryChoice=$('#orbital-imagery').checked;
  scene.setEvidence({experiment:evidenceMode==='sandbox',orbitalImagery:imageryChoice});
  updateEvidence(observation);
  dirty=true;
};
const clock=observe($('#observation'),(state,kind)=>{
  observation=state; gaugeDate=state.date;
  updateEvidence(state);
  updateObservations(state);
  updateLander(state.sky.eagleState);
  const {Sun}=state.sky.bodies;
  $('#sky-time').textContent=utcStamp(state.date);
  const covered=1-state.sky.solarFraction;
  $('#sun-value').textContent='Sun '+Sun.altitude.toFixed(1)+'°'+(covered>0?' · '+(100*covered).toFixed(1)+'% eclipsed':'');
  $('#sight').textContent='Look at '+state.target;
  const target=state.sky.bodies[state.target];
  $('#sight').disabled=$('#watch-sky').disabled=target.altitude+target.radius/rad<0;
  if(tracking || ['target','aim','replay'].includes(kind)) pointAtTarget();
  if(kind==='replay') watch();
  for(const a of document.querySelectorAll('a[href^="atlas.html"], .atlas-link')) a.href=observationURL('atlas.html',state);
  dirty=hudDue=true;
},{frameDriven:true});
if(aimOnEntry) pointAtTarget();
if(featureOnEntry && mappedFeature(siteData,featureOnEntry)) chooseReference(featureOnEntry);
resize();
let previous, lastHud = -Infinity, hudPending = true;
function frame(now) {
  if (lost) return;
  const elapsed=(now-(previous ?? now))/1000;
  if(clock.advanceFrame(now)) {
    updateLander(observation.sky.eagleState);
    // Geometry follows every simulated frame, even when textual clock updates
    // are throttled. This matters when rewinding or running at high rates.
    scene.setArtifactStates(resolvedArtifacts(observation.date.getTime()));
    if(tracking) pointAtTarget();
    dirty=true;
  }
  if(scene.adapt(observation.sky,elapsed)) dirty=true;
  if(scene.tracks.tick(elapsed)) dirty=true;
  advance(Math.min(.08,elapsed));
  updateSoil(view,gaugeDate,now);
  previous = now;
  if (dirty) {
    scene.draw(view, observation.sky);
    dirty = false; hudPending = true;
  }
  if (hudPending && (hudDue || now-lastHud > 75)) {
    updateHud(); lastHud = now; hudDue = hudPending = false;
  }
  requestAnimationFrame(frame);
}
frame(performance.now());
if(!lost) $('#status').hidden = true;
