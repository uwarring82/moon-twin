import {loadObservationAdapter} from './observation-loader.mjs';

const rootURL=new URL('../',import.meta.url);
const labels={magnetic_field_magnitude:'Magnetic field |B|',magnetic_field_gse:'Magnetic field GSE',
  proton_speed:'Proton speed',proton_density:'Proton density',proton_temperature:'Proton temperature',position_gse:'Spacecraft position GSE'};
const stamp=value=>value.replace('T',' ').replace(/\.\d+Z$/,' UTC').replace(/Z$/,' UTC');
const age=seconds=>seconds<60?Math.floor(Math.max(0,seconds))+' s':seconds<3600?Math.floor(seconds/60)+' min':
  seconds<86400?(seconds/3600).toFixed(1)+' h':(seconds/86400).toFixed(1)+' days';
const valueText=value=>Array.isArray(value)?'['+value.map(v=>Number(v.toPrecision(5))).join(', ')+']':Number(value.toPrecision(5)).toString();
function node(tag,text,className) {
  const element=document.createElement(tag);element.textContent=text;
  if(className) element.className=className;
  return element;
}
function download(value,name) {
  const blob=new Blob([JSON.stringify(value,null,2)+'\n'],{type:'application/json'}),url=URL.createObjectURL(blob);
  const link=document.createElement('a');link.href=url;link.download=name;link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}

export function makeObservationPanel(root) {
  const status=root.querySelector('[data-feed-status]'),values=root.querySelector('[data-feed-values]');
  const context=root.querySelector('[data-feed-context]'),refresh=root.querySelector('[data-feed-refresh]');
  const exportButton=root.querySelector('[data-feed-export]');
  let config,adapter,adapterSource,current,replay,state,bundle,pending=false,error='',lastAttempt=-Infinity,lastRender='',loaded=false;
  const manifestURL=mode=>new URL(config[mode].manifest,rootURL);
  async function getJSON(url) {
    const response=await fetch(url);
    if(!response.ok) throw new Error('HTTP '+response.status);
    return response.json();
  }
  function render(force=false) {
    if(!state||!loaded) return;
    const now=Date.now(),key=[state.mode,Math.floor(+state.date/1000),Math.floor(now/1000),pending,error].join(':');
    if(!force&&key===lastRender) return;
    lastRender=key;values.replaceChildren();
    refresh.hidden=state.mode!=='now';
    refresh.disabled=pending||now-lastAttempt<config.now.retry_delay_seconds*1000;
    refresh.textContent=pending?'Refreshing…':'Refresh observations';
    const manifest=state.mode==='now'?current:state.mode==='replay'?replay:null;
    exportButton.hidden=!manifest;
    exportButton.textContent=state.mode==='now'&&bundle?'Download evidence':'Download source manifest';
    if(state.mode==='sandbox') {
      status.textContent='Sandbox · no observational feed applied';
      context.textContent='The surface and exosphere gauges are illustrative model outputs. Footprints are your visitor experiment.';
      return;
    }
    if(!manifest) {
      status.textContent=pending?'Fetching upstream observations…':'Observations unavailable';
      context.textContent=error||'No validated observation snapshot is available. The scene remains usable offline.';
      return;
    }
    const selections=manifest.series.map(series=>adapter.selectObservation(manifest,series.id,+state.date,state.mode,now));
    const available=selections.filter(item=>item.status==='available');
    const stale=selections.some(item=>item.status==='stale');
    const blocked=selections.some(item=>['flagged','missing','gap'].includes(item.status));
    status.textContent=stale?'Stale upstream observations':available.length?
      (state.mode==='now'?'Upstream observations · provisional':'Archived ARTEMIS P1 observations')+(blocked?' · some quantities unavailable':''):
      'No usable observation at this UTC';
    if(error&&state.mode==='now') status.textContent+=' · refresh failed; retained snapshot';
    const list=document.createElement('dl');list.className='feed-readings';
    for(let i=0;i<selections.length;i++) {
      const selected=selections[i],series=manifest.series[i];
      if(!selected.sample) continue;
      const line=document.createElement('div');
      line.append(node('dt',labels[series.id]||series.quantity));
      const usable=['available','stale'].includes(selected.status);
      line.append(node('dd',usable?valueText(selected.sample.value)+' '+series.unit:'Unavailable · '+selected.status));
      const sample=selected.sample;
      line.append(node('small',stamp(sample.time)+' · '+sample.source+' · '+sample.quality.status+
        (state.mode==='now'?' · age '+age(selected.ageSeconds):' · sample offset '+age(selected.offsetSeconds))));
      list.append(line);
    }
    values.append(list);
    const reference=node('a','Source manifest ↗');reference.href=manifestURL(state.mode);reference.target='_blank';reference.rel='noopener';
    values.append(reference);
    context.textContent=manifest.location+' Measurement uncertainty is not supplied in these extracts. '+
      (state.mode==='replay'?'Archive coverage: '+stamp(manifest.coverage.start)+' – '+stamp(manifest.coverage.end)+'. ':'')+
      (error&&state.mode==='now'?'Latest refresh: '+error+'. ':'')+
      'No propagation to the Moon or calibrated surface response is applied.';
    if(bundle&&state.mode==='now') reference.textContent='Bundled reference capture ↗';
  }
  async function refreshNow() {
    if(!config||state?.mode!=='now'||pending||Date.now()-lastAttempt<config.now.retry_delay_seconds*1000) return;
    pending=true;lastAttempt=Date.now();render(true);
    try {
      const candidate=await adapter.fetchNoaa(config.now,{transformSource:adapterSource});
      // Both products and their exact raw evidence are validated before promotion.
      const validated=adapter.promoteObservation(current,candidate.manifest);
      bundle=candidate;current=validated;error='';
    } catch(failure) {error=failure.name==='AbortError'?'network timeout':failure.message;}
    finally {pending=false;render(true);}
  }
  refresh.onclick=refreshNow;
  exportButton.onclick=()=>{
    if(state.mode==='now'&&bundle) download(bundle,'moon-twin-observation-evidence.json');
    else {
      const manifest=state.mode==='now'?current:replay;
      if(manifest) download({...manifest,downloaded_from:manifestURL(state.mode).href},'moon-twin-source-manifest.json');
    }
  };
  (async()=>{
    try {
      const loadedAdapter=await loadObservationAdapter();adapter=loadedAdapter.adapter;adapterSource=loadedAdapter.source;
      config=await getJSON(new URL('data/environment/streams.json',rootURL));
      const results=await Promise.allSettled(['now','replay'].map(async mode=>adapter.validateObservation(await getJSON(manifestURL(mode)))));
      if(results[0].status==='fulfilled') current=results[0].value;
      if(results[1].status==='fulfilled') replay=results[1].value;
      loaded=true;render(true);
      if(state?.mode==='now') refreshNow();
    } catch(failure) {status.textContent='Observation catalogue unavailable';context.textContent=failure.message;}
  })();
  const tick=()=>{
    if(!document.hidden) {
      render();
      if(state?.mode==='now'&&config&&Date.now()-lastAttempt>=config.now.refresh_seconds*1000) refreshNow();
    }
  };
  let timer=setInterval(tick,1000);
  window.addEventListener('pagehide',()=>{clearInterval(timer);timer=null;});
  window.addEventListener('pageshow',event=>{if(event.persisted&&!timer) {timer=setInterval(tick,1000);tick();}});
  return next=>{
    const changed=state?.mode!==next.mode;
    // observe mutates its state object: retain the mode independently.
    state={mode:next.mode,date:new Date(next.date)};
    render();
    if(changed&&next.mode==='now') refreshNow();
  };
}
