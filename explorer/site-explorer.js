import {selectSite,siteViews,sitePosition,siteLimits} from './site-selection.mjs';
import {loadSite} from './site-data.mjs';
import {earthURL} from './links.mjs';

const id=selectSite(location.search), settings=siteViews[id];
// The masthead, site picker and reading links work independently of WebGL.
const $=selector=>document.querySelector(selector);
$('main').innerHTML=`
  <section class="site-view" aria-label="Surface view">
    <canvas id="space" tabindex="0" aria-label="Lunar terrain. Drag to look, use WASD to move, E and Q to change flight height."></canvas>
    <p id="site-limit-summary"></p>
    <button id="lander-label" hidden></button>
    <div class="site-motion" role="group" aria-label="Move">
      <button data-key="KeyW" aria-label="Forward">↑</button><button data-key="KeyA" aria-label="Left">←</button><button data-key="KeyS" aria-label="Back">↓</button><button data-key="KeyD" aria-label="Right">→</button>
      <button data-key="KeyE" aria-label="Ascend">+</button><button data-key="KeyQ" aria-label="Descend">−</button>
    </div>
  </section>
  <section class="site-controls" aria-labelledby="site-title">
    <p class="eyebrow"><span class="orange-dot"></span>Surface explorer</p>
    <h1 id="site-title" tabindex="-1"></h1>
    <p id="status" role="status">Loading terrain…</p>
    <section id="mission-launch" hidden aria-labelledby="archive-title">
      <h2 id="archive-title">Inspect in 3D</h2>
      <div class="vehicle-pair"></div>
      <p></p>
      <button id="browse-artifacts"></button>
    </section>
    <a class="archive-guide" href="docs/mission-artifacts.html#${id}">Photographs and records without 3D →</a>
    <div class="site-actions">
      <div class="site-row">
        <label>Travel <select id="site-travel"><option value="fly">Fly</option></select></label>
        <button id="site-start">Start view</button>
      </div>
      <p>Drag to look around. Use the arrows or focus the view and press WASD to move. In flight, use +/− or E/Q to change height.</p>
      <label>Mapped position <select id="site-equipment"></select></label>
      <p>The cyan dot marks the reported lander position. Hardware and rover tracks are unresolved.</p>
      <label>Observing time · UTC <input id="site-time" type="datetime-local" step="1" min="1900-01-01T00:00" max="2100-12-31T23:59:59"></label>
      <p id="site-sky"></p>
      <a id="site-earth-link" hidden>Same instant on Earth (model of sunlight, not an image)</a>
      <div class="site-row"><button id="site-sun">Look at Sun</button><button id="site-earth">Look at Earth</button></div>
      <label>Surface display comparison <select id="display-scale"><option value="off">Off · current view</option><option value="linear">Linear</option><option value="logarithmic">Logarithmic</option></select></label>
      <p id="display-scale-note">These scales compare relative brightness. Neither simulates human vision. <a href="docs/assumptions.html#display-comparison">Details and limits</a>.</p>
    </div>
    <h2>Terrain and limits</h2>
    <p id="site-limits"></p>
    <a href="docs/sites.html">Landing sites and sources →</a>
  </section>`;
$('#site-title').textContent=$('.product').textContent;
// The reading route also survives a failed gallery or graphics import.
const direct=new URLSearchParams(location.search).has('artifact');
const archive=import('./mission-archive.js').then(({mountArchive})=>mountArchive(id)).catch(error=>{
  console.warn('Mission archive unavailable',error);
  $('.archive-guide').textContent='Open mission photographs and records →';
  if(direct) {
    $('#artifact-notice span').textContent='The archive could not load. The field guide is available below.';
    $('#artifact-notice').hidden=false;
  }
});
try {
  // An incoming exhibit link may be a quick comparison on a metered connection.
  // Resolve the dialog before requesting ephemerides, WebGL, terrain or sky.
  if(direct) {
    $('#status').textContent='Opening the mission archive…';
    const dialog=await archive;
    if(dialog?.open) {
      document.body.dataset.sceneState='deferred';
      await new Promise(resolve=>dialog.addEventListener('close',resolve,{once:true}));
      $('#browse-artifacts').focus({preventScroll:true});
    }
    $('#status').textContent='Loading terrain…';
  }
  document.body.dataset.sceneState='loading';
  const [site,{initialObservation,skyAt}]=await Promise.all([loadSite(id),import('./ephemeris.mjs')]);
  document.title=site.title+' · Moon Twin';
  $('#site-title').textContent=site.title;
  $('#site-limits').textContent=siteLimits(id,site);
  $('#site-limit-summary').textContent=settings.summary+' · Absolute registration unvalidated';
  if(settings.walk) $('#site-travel').add(new Option('Walk','walk'));
  else {
    $('#site-travel').options[0].textContent='Fly only';
    $('#site-travel').disabled=true;
  }
  for(const point of site.equipment) $('#site-equipment').add(new Option(point.name,point.id));
  // A placeholder, so that choosing the only mapped point still fires change.
  $('#site-equipment').prepend(new Option('Go to…','',true,true));
  const requested=initialObservation(location.search,settings.utc);
  let date=requested.date;
  const notice=$('#requestedTime');
  notice.hidden=!requested.rejectedTime;
  const {makeSiteScene}=await import('./site-scene.js');
  const scene=await makeSiteScene($('#space'),id,site,settings);
  function update() {
    const sky=skyAt(date,sitePosition(site));
    scene.setSky(sky);
    $('#site-time').value=date.toISOString().slice(0,19);
    $('#site-sky').textContent=['Sun','Earth'].map(name=>{
      const altitude=sky.bodies[name].altitude;
      const button=$('#site-'+name.toLowerCase());
      button.disabled=altitude<0;
      button.textContent=altitude<0 ? name+' below horizon' : 'Look at '+name;
      return name+' '+altitude.toFixed(1)+'°';
    }).join(' · ')+' elevation';
    const earth=earthURL(date);
    $('#site-earth-link').hidden=!earth; $('#site-earth-link').href=earth||'';
    const url=new URL(location.href); url.searchParams.set('time',date.toISOString());
    history.replaceState(null,'',url);
  }
  $('#site-time').onchange=()=>{
    if(!$('#site-time').value || !$('#site-time').checkValidity()) return;
    date=new Date($('#site-time').value+'Z'); notice.hidden=true; update();
  };
  function focusView() {
    $('#space').focus({preventScroll:true});
    $('#space').scrollIntoView({block:'nearest'});
  }
  function setTravel(mode) {
    if(mode==='start') scene.start();
    else scene.travel(mode);
    for(const key of ['KeyE','KeyQ']) $(`[data-key="${key}"]`).disabled=mode==='walk';
    focusView();
  }
  $('#site-start').onclick=()=>setTravel('start');
  $('#site-travel').onchange=()=>setTravel($('#site-travel').value);
  $('#site-equipment').onchange=()=>{
    scene.visit(site.equipment.find(point=>point.id===$('#site-equipment').value));
    $('#site-equipment').value='';
    focusView();
  };
  if(!scene.displayComparisonSupported) {
    $('#display-scale').disabled=true;
    $('#display-scale-note').textContent='The display comparison is not available: this graphics device cannot render to a float target.';
  }
  $('#display-scale').onchange=()=>scene.setDisplayScale($('#display-scale').value);
  $('#site-sun').onclick=()=>{ scene.aim('Sun'); focusView(); };
  $('#site-earth').onclick=()=>{ scene.aim('Earth'); focusView(); };
  update();
  $('#status').hidden=true;
  document.body.dataset.sceneState='ready';
} catch(error) {
  console.error(error);
  document.body.dataset.sceneState='unavailable';
  $('#status').textContent='The 3D view is unavailable. Use the site menu or read the sources below.';
}
