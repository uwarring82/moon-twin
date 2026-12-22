import {eclipseAt, findEclipse, initialObservation, presets, radiusKm, skyAt, timeMin, timeMax} from './ephemeris.mjs';
import {initialMode, observationModes} from './observation-mode.mjs';

import {earthURL} from './links.mjs';

export const utcStamp = date => date.toISOString().slice(0,19).replace('T',' ')+' UTC';
function setPlaybackParams(url,state) {
  url.searchParams.set('mode',state.mode);
  if(state.rate) url.searchParams.set('rate',state.rate); else url.searchParams.delete('rate');
  if(state.replay) url.searchParams.set('replay',new Date(state.replay).toISOString());
  else url.searchParams.delete('replay');
}
export function observationURL(path,state) {
  const url=new URL(path,location.href);
  url.searchParams.set('time',state.date.toISOString());
  url.searchParams.set('target',state.target);
  setPlaybackParams(url,state);
  return url.href;
}

export function observe(root,onChange,{frameDriven=false}={}) {
  root.innerHTML=`
    <label>Evidence mode <select data-evidence-mode>
      <option value="replay">Historical replay</option><option value="now">Now</option>
      <option value="sandbox">Sandbox experiment</option>
    </select></label>
    <small data-mode-note></small>
    <label>Observation <select data-preset><option value="">Custom time</option></select></label>
    <label>Time in UTC <input data-date type="datetime-local" step="1" min="1900-01-01T00:00:00" max="2100-12-31T23:59:59" required></label>
    <a data-earth hidden>Same instant on Earth (model of sunlight, not an image)</a>
    <div class="clock-row"><button data-play>Play</button><select data-rate aria-label="Time playback speed">
      <option value="-86400">−1 day / sec</option><option value="-600">−10 min / sec</option>
      <option value="1">Real time</option><option value="120">2 min / sec</option>
      <option value="600" selected>10 min / sec</option><option value="3600">1 hr / sec</option><option value="86400">1 day / sec</option>
    </select><button data-now>Now</button></div>
    <label>Sky target <select data-target></select></label>
    <output data-coords></output>
    <fieldset><legend>Earth crossing the Sun</legend>
      <div class="clock-row"><button data-prev>Previous eclipse</button><button data-next>Next eclipse</button></div>
      <div data-event aria-live="polite"></div><button data-replay hidden>Replay eclipse</button>
    </fieldset>`;
  const el=key=>root.querySelector('[data-'+key+']');
  const params=new URLSearchParams(location.search);
  const requestedRate=Number(params.get('rate')), requestedPeak=Date.parse(params.get('replay'));
  const state=initialObservation(location.search);
  const fallbackTime=+state.date;
  let rejectedTime=state.rejectedTime,lastLink=-Infinity,initialized=false;
  state.mode=initialMode(location.search);
  state.rate=0;
  let event=null, stopAt=timeMax, origin=0, clockStart=0, timer, lastURL=0, lastReport=0, paused=null;
  for(const [label,value] of Object.entries(presets)) el('preset').add(new Option(label,value));
  for(const name of Object.keys(radiusKm)) el('target').add(new Option(name,name));
  const contactTime=t=>new Date(Math.round(t/60000)*60000).toISOString().slice(0,16).replace('T',' ');
  function showEvent() {
    el('replay').hidden=!event;
    if(!event) { el('event').textContent=''; return; }
    el('event').innerHTML=`<strong>${event.type} eclipse · ${(100*event.coverage).toFixed(1)}% covered</strong>
      <dl>${[['First contact',event.start],['Totality begins',event.totalStart],['Closest alignment',event.peak],['Totality ends',event.totalEnd],['Last contact',event.end]].filter(([,t])=>t!==null).map(
        ([name,time])=>`<div><dt>${name}</dt><dd>${contactTime(time)}</dd></div>`).join('')}</dl><small>Approximate geometric contacts · UTC</small>`;
    const visibility=document.createElement('small');
    visibility.textContent=event.visibleIntervals.length ?
      ' Above the reference horizon: '+event.visibleIntervals.map(interval=>contactTime(interval.start)+' – '+contactTime(interval.end)).join('; ')+
      (event.visibleAtPeak?'':'. Peak is below the horizon.') : ' The event is below the reference horizon.';
    visibility.textContent+=' Local terrain obstruction is not included.';
    el('event').append(visibility);
  }
  function report(kind) {
    if(paused && kind!=='target') { paused.remove(); paused=null; }
    lastReport=performance.now();
    if(initialized&&+state.date!==fallbackTime) rejectedTime=false;
    const notice=document.getElementById('requestedTime');
    if(notice) notice.hidden=!rejectedTime;
    if(kind!=='tick'||lastReport-lastLink>=1000) {
      const href=earthURL(state.date);
      el('earth').hidden=!href;el('earth').href=href||'';lastLink=lastReport;
    }
    if(kind!=='target') state.sky=skyAt(state.date);
    const target=state.sky.bodies[state.target];
    const iso=state.date.toISOString();
    if(document.activeElement!==el('date') || kind!=='tick') el('date').value=iso.slice(0,19);
    el('target').value=state.target;
    el('preset').value=Object.values(presets).find(v=>Date.parse(v)===+state.date) || '';
    el('play').textContent=state.rate?'Pause':'Play';
    el('evidence-mode').value=state.mode;
    el('mode-note').textContent=state.mode==='now' ? 'Current UTC. Measurements keep their own acquisition time; lunar surface gauges remain models.' :
      state.mode==='sandbox' ? 'Visitor experiment. Footprints and dust use interaction time and are hidden outside this mode.' :
      'Selected UTC. Only observations covering this time are shown; visitor footprints are hidden.';
    el('coords').textContent=`${target.altitude.toFixed(1)}° elevation · ${target.azimuth.toFixed(1)}° azimuth`+
      (target.altitude<0?' · below horizon':'');
    if(kind!=='tick' || performance.now()-lastURL>=1000) {
      const url=new URL(location.href);
      url.searchParams.set('time',iso);
      if(kind==='target' || kind==='aim' || kind==='replay' || url.searchParams.has('target')) url.searchParams.set('target',state.target);
      setPlaybackParams(url,state);
      history.replaceState(null,'',url);
      lastURL=performance.now();
    }
    onChange(state,kind);
  }
  function stop() { clearInterval(timer); state.rate=0; stopAt=timeMax; }
  function jump(ms,which=null,kind='time',mode=state.mode==='now'?'replay':state.mode) {
    if(initialized) rejectedTime=false;
    state.mode=mode;
    stop(); state.date=new Date(ms);
    event=which??eclipseAt(ms); state.replay=kind==='replay' ? event.peak : null; showEvent(); report(kind);
  }
  function tick(now=performance.now(),sceneOnly=false) {
    const movingForward=state.rate>0;
    const simulated=state.mode==='now' ? Date.now() : origin+Math.max(0,now-clockStart)*state.rate;
    const ms=movingForward ? Math.min(stopAt,simulated) : Math.max(stopAt,simulated);
    state.date=new Date(ms);
    if(ms===stopAt) { stop(); state.replay=null; report('time'); }
    else if(sceneOnly) state.sky=skyAt(state.date);
    else report('tick');
  }
  function play() {
    state.rate=state.mode==='now' ? 1 : Number(el('rate').value);
    const replay=state.replay && event;
    stopAt=state.rate>0 ? (replay?Math.min(timeMax,event.end+120000):timeMax)
      : (replay?Math.max(timeMin,event.start-120000):timeMin);
    origin=+state.date; clockStart=performance.now();
    clearInterval(timer);
    if(!frameDriven) timer=setInterval(tick,200);
    report('rate');
  }
  el('play').onclick=()=>{
    if(state.rate) { tick(); stop(); if(state.mode==='now') state.mode='replay'; report('rate'); } else play();
  };
  el('rate').onchange=()=>{ if(state.mode==='now') state.mode='replay'; if(state.rate) { tick(); play(); } else report('mode'); };
  el('preset').onchange=()=>{
    if(!el('preset').value) return;
    if(el('preset').value===presets['Total lunar eclipse']) {
      state.target='Sun'; jump(Date.parse(el('preset').value),null,'aim');
    } else jump(Date.parse(el('preset').value));
  };
  function setMode(mode) {
    if(!observationModes.includes(mode)) throw new RangeError('Unknown observation mode');
    jump(mode==='now'?Date.now():+state.date,null,'mode',mode);
    if(mode==='now') { el('rate').value='1'; play(); }
  }
  el('evidence-mode').onchange=()=>setMode(el('evidence-mode').value);
  el('now').onclick=()=>setMode('now');
  el('date').onchange=()=>{ if(el('date').reportValidity()) jump(Date.parse(el('date').value+'Z')); };
  function select(name) { state.target=name; report('target'); }
  el('target').onchange=()=>select(el('target').value);
  function search(sign) {
    const found=findEclipse(+state.date,sign);
    if(found) { state.target='Sun'; jump(found.peak,found,'aim'); }
    else { event=null; showEvent(); el('event').textContent='No further eclipse in the supported date range.'; }
  }
  el('prev').onclick=()=>search(-1); el('next').onclick=()=>search(1);
  el('replay').onclick=()=>{
    const which=event;
    state.target='Sun'; jump(which.start-120000,which,'replay');
    el('rate').value='600'; play();
  };
  window.addEventListener('pagehide',()=>{ stop(); });
  window.addEventListener('pageshow',e=>{
    if(!e.persisted) return;
    if(state.mode==='now') setMode('now'); else report('rate');
  });
  const candidate=Number.isFinite(requestedPeak) && Math.abs(requestedPeak-state.date)<9*3600000
    ? eclipseAt(requestedPeak) : null;
  if(state.mode==='now') setMode('now');
  else if(candidate && state.date>=candidate.start-120000 && state.date<=candidate.end+120000) {
    jump(+state.date,candidate,'replay');
  } else jump(+state.date);
  if(state.mode!=='now' && [...el('rate').options].some(o=>Number(o.value)===requestedRate)) {
    el('rate').value=String(requestedRate);
    if(typeof matchMedia!=='function' || !matchMedia('(prefers-reduced-motion: reduce)').matches) play();
    else showPaused();
  }
  // Play lives in a closed panel, so a held link needs its own visible control.
  function showPaused() {
    if(!document.body) return;
    paused=document.createElement('button'); paused.type='button'; paused.className='paused-link';
    paused.textContent='Paused for reduced motion · Play';
    paused.onclick=play;
    document.body.append(paused);
  }
  function advanceFrame(now) {
    if(!state.rate) return false;
    tick(now,now-lastReport<200);
    return true;
  }
  initialized=true;
  return {state,select,setMode,advanceFrame,jump:ms=>jump(ms)};
}
