import {selectSite,siteViews,sitePosition,siteLimits} from './site-selection.mjs';
import {loadSite} from './site-data.mjs';
import {initialObservation,skyAt} from './ephemeris.mjs';

const id=selectSite(location.search), settings=siteViews[id];
// Build only the controls supported by these sites. Apollo modules never load.
document.body.innerHTML=`
  <header class="masthead"><a class="brand" href="index.html">Moon Twin</a>
    <a href="docs/sites.html">Landing sites &amp; sources</a></header>
  <main class="other-site">
    <section class="site-controls">
      <h1 id="site-title"></h1>
      <p id="site-limits"></p>
      <label>UTC <input id="site-time" type="datetime-local" step="1" min="1900-01-01T00:00" max="2100-12-31T23:59:59"></label>
      <button id="site-start">Start view</button>
      <label>Travel <select id="site-travel"><option value="fly">Fly</option></select></label>
      <label>Equipment annotation <select id="site-equipment"></select></label>
      <label>Surface display comparison <select id="display-scale"><option value="off">Off · current view</option><option value="linear">Linear</option><option value="logarithmic">Logarithmic</option></select></label>
      <p id="display-scale-note">Display scales in relative brightness units; neither is human vision. No observer or pupil model. <a href="docs/assumptions.html#display-comparison">Details and limits</a>.</p>
      <button id="site-sun">Look at Sun</button><button id="site-earth">Look at Earth</button>
      <p id="site-sky"></p>
      <p>Drag to look; WASD or the arrows below to move; E/Q or +/− to change flight height.
        Cyan markers identify mapped locations, not hardware shape, size or condition.</p>
    </section>
    <section class="site-view"><canvas id="space" tabindex="0" aria-label="Lunar terrain. Drag to look; WASD to move, E and Q to change height."></canvas>
      <p id="site-limit-summary"></p>
      <p id="status" role="status">Loading terrain…</p>
      <div class="site-motion"><button data-key="KeyW" aria-label="Forward">↑</button><button data-key="KeyA" aria-label="Left">←</button><button data-key="KeyS" aria-label="Back">↓</button><button data-key="KeyD" aria-label="Right">→</button><button data-key="KeyE" aria-label="Ascend">+</button><button data-key="KeyQ" aria-label="Descend">−</button></div>
    </section>
  </main>`;
const style=document.createElement('style');
style.textContent=`body{overflow:auto}.other-site{display:flex;flex-direction:column;height:auto}.site-view{order:-1}.site-controls{width:100%;box-sizing:border-box;padding:1rem;max-width:85rem;margin:auto}.site-controls h1{font-size:1.5rem;max-width:none}.site-controls p{margin:.5rem 0;font-size:.85rem}.site-controls label{display:inline-block;margin:.3rem}.site-view{position:relative;flex:none;height:65vh;min-height:320px}.site-view canvas{width:100%;height:100%;display:block;touch-action:none}.site-motion{position:absolute;bottom:1rem;left:1rem;display:flex;gap:.3rem}.site-motion button{min-width:44px;min-height:44px}#status{position:absolute;top:1rem;left:1rem;background:#fff;color:#222;padding:1rem}#site-limits{max-height:none}#site-limit-summary{position:absolute;top:.5rem;left:.5rem;right:.5rem;margin:0;padding:.5rem;background:#000b;color:white;font:12px/1.4 system-ui;pointer-events:none}`;
document.head.append(style);
const $=selector=>document.querySelector(selector);
$('#site-title').textContent=id;
document.body.dataset.site=id;
try {
  const site=await loadSite(id);
  document.title=site.title+' · Moon Twin';
  $('#site-title').textContent=site.title;
  $('#site-limits').textContent=siteLimits(id,site);
  $('#site-limit-summary').textContent=settings.terrainNote+' Absolute registration unvalidated; no accuracy claimed. Environment not calibrated for this site.';
  if(settings.walk) $('#site-travel').add(new Option('Walk','walk'));
  for(const point of site.equipment) $('#site-equipment').add(new Option(point.name,point.id));
  // A placeholder, so that choosing the only mapped point still fires change.
  $('#site-equipment').prepend(new Option('Go to…','',true,true));
  let date=initialObservation(location.search,settings.utc).date;
  const {makeSiteScene}=await import('./site-scene.js');
  const scene=await makeSiteScene($('#space'),id,site,settings);
  function update() {
    const sky=skyAt(date,sitePosition(site));
    scene.setSky(sky);
    $('#site-time').value=date.toISOString().slice(0,19);
    $('#site-sky').textContent=['Sun','Earth'].map(name=>`${name}: ${sky.bodies[name].altitude.toFixed(1)}° elevation`).join(' · ');
    const url=new URL(location.href); url.searchParams.set('time',date.toISOString());
    history.replaceState(null,'',url);
  }
  $('#site-time').onchange=()=>{
    if(!$('#site-time').value || !$('#site-time').checkValidity()) return;
    date=new Date($('#site-time').value+'Z'); update();
  };
  $('#site-start').onclick=()=>scene.start();
  $('#site-travel').onchange=()=>scene.travel($('#site-travel').value);
  $('#site-equipment').onchange=()=>{
    scene.visit(site.equipment.find(point=>point.id===$('#site-equipment').value));
    $('#site-equipment').value='';
  };
  if(!scene.displayComparisonSupported) {
    $('#display-scale').disabled=true;
    $('#display-scale-note').textContent='The display comparison is not available: this graphics device cannot render to a float target.';
  }
  $('#display-scale').onchange=()=>scene.setDisplayScale($('#display-scale').value);
  $('#site-sun').onclick=()=>scene.aim('Sun');
  $('#site-earth').onclick=()=>scene.aim('Earth');
  update();
  $('#status').hidden=true;
  document.body.dataset.sceneState='ready';
} catch(error) {
  console.error(error);
  document.body.dataset.sceneState='unavailable';
  $('#status').textContent='The 3D view is unavailable. Site limits and sources remain available above.';
}
