import {reviews,twinData} from './mission-context.mjs';
import {twinLayers} from './twin-layers.mjs';

// Documents and photos stay readable when the terrain or WebGL fails.
const $=selector=>document.querySelector(selector);
function link(label,href) {
  const a=document.createElement('a');
  a.textContent=label;
  a.href=href;
  return a;
}
function picture(item) {
  const img=new Image();
  img.src=item.media.path.replace(/\.(?:jpg|png|webp|svg)$/,'-thumb.webp');
  img.alt='';
  return img;
}
const isVehicle=item=>['lander','rover'].includes(item.id);

export async function mountArchive(site) {
  const response=await fetch('data/originals/'+site+'-artifacts.json');
  if(!response.ok) throw Error('Mission archive unavailable');
  const catalog=await response.json();
  if(catalog.site!==site) throw Error('Wrong mission archive');
  const items=catalog.artifacts;
  const dialog=document.createElement('dialog');
  dialog.id='mission-archive';
  dialog.setAttribute('aria-labelledby','record-title');
  dialog.innerHTML=`
    <div class="archive-head">
      <strong></strong>
      <button id="archive-prev" aria-label="Previous artifact">←</button>
      <span id="archive-count"></span>
      <button id="archive-next" aria-label="Next artifact">→</button>
      <button id="archive-close" autofocus aria-label="Close mission archive">×</button>
    </div>
    <div class="archive-content">
      <div class="archive-display">
        <div id="archive-views" role="group" aria-label="View">
          <button id="show-image">Image</button>
          <button id="show-model">3D illustration</button>
        </div>
        <a id="record-original" target="_blank" rel="noopener" aria-label="Open full image in a new tab"><img alt=""></a>
        <div id="record-model" hidden>
          <canvas tabindex="0" aria-describedby="model-hint"></canvas>
          <div class="turntable-controls">
            <button data-turn="left" aria-label="Rotate left">↶</button>
            <button data-turn="right" aria-label="Rotate right">↷</button>
            <button data-turn="out" aria-label="Zoom out">−</button>
            <button data-turn="in" aria-label="Zoom in">+</button>
            <button data-turn="reset">Reset</button>
          </div>
        </div>
        <div class="record-caption">
          <p id="model-hint" hidden>Drag or use arrow keys to rotate. Pinch or use + / − to zoom. Size, pose and lighting are illustrative and independent of site UTC.</p>
          <p id="image-credit"></p>
        </div>
      </div>
      <article class="archive-story">
        <p id="record-kind"></p>
        <h2 id="record-title" aria-live="polite"></h2>
        <p id="record-text"></p>
        <p id="record-note"></p>
        <p id="record-status"></p>
        <div id="record-layers"></div>
        <nav id="record-links" aria-label="Sources and evidence"></nav>
      </article>
    </div>
    <nav id="archive-strip" aria-label="Mission artifacts"></nav>`;
  document.body.append(dialog);
  $('.archive-head strong').textContent=catalog.name+' · '+catalog.year;

  const image=$('#record-original'), model=$('#record-model'), canvas=$('#record-model canvas');
  const strip=$('#archive-strip'), credit=$('#image-credit'), hint=$('#model-hint');
  let current=0, turntable, unavailable=false, revision=0;
  function setURL(id,showModel=false) {
    const url=new URL(location.href);
    if(id) url.searchParams.set('artifact',id);
    else url.searchParams.delete('artifact');
    if(showModel) url.searchParams.set('view','model');
    else url.searchParams.delete('view');
    history.replaceState(null,'',url);
  }
  function fallback() {
    unavailable=true;
    if(dialog.open) showView(false);
  }
  canvas.addEventListener('webglcontextlost',fallback);
  async function showView(wantModel) {
    const request=++revision, item=items[current];
    const illustrate=isVehicle(item) && wantModel && !unavailable;
    const m=item.media;
    $('#archive-views').hidden=!isVehicle(item);
    $('#show-model').disabled=unavailable;
    $('#show-model').setAttribute('aria-pressed',String(illustrate));
    $('#show-image').setAttribute('aria-pressed',String(!illustrate));
    model.hidden=hint.hidden=!illustrate;
    image.hidden=credit.hidden=illustrate;
    $('#record-kind').textContent=illustrate?'3D illustration · '+item.label:item.kind;
    $('#record-title').textContent=illustrate?item.label:item.title;
    $('#record-text').textContent=illustrate?item.modelNote:item.story;
    $('#record-note').textContent=illustrate?item.modelContext:item.note;
    credit.replaceChildren(m.credit,' · ',link(m.rights,m.terms),' · ',link('Full image ↗',m.path));
    if(unavailable && isVehicle(item)) credit.append(' · 3D unavailable');
    setURL(item.id,illustrate);
    if(!illustrate) {
      if(image.firstChild.getAttribute('src')!==m.path) image.firstChild.src=m.path;
      return;
    }
    try {
      if(!turntable) {
        const {makeTurntable}=await import('./mission-model.js');
        if(request!==revision) return;
        turntable=makeTurntable(canvas,site);
      }
      canvas.setAttribute('aria-label','Rotate the '+item.label+' illustration');
      turntable.show(item.id);
      canvas.dataset.vehicle=item.id;
    } catch(error) {
      console.warn('Cannot display 3D illustration for '+site+' / '+item.id,error);
      if(request===revision) fallback();
    }
  }

  function show(index,wantModel=false) {
    current=(index+items.length)%items.length;
    const item=items[current];
    if(!strip.childElementCount) buildStrip();
    if(!dialog.open) dialog.showModal();
    $('#archive-count').textContent=(current+1)+' / '+items.length;
    image.href=item.media.path;
    image.firstChild.alt=item.alt;
    $('#record-status').textContent=reviews[site][item.id];
    $('#record-layers').replaceChildren(twinLayers(twinData,'moon',site,item.id,moon=>{
      if(moon.site===site) show(items.findIndex(entry=>entry.id===moon.artifact));
      else {
        const url=new URL(location.href);
        url.searchParams.set('site',moon.site);
        url.searchParams.set('artifact',moon.artifact);
        url.searchParams.delete('view');
        location.assign(url);
      }
    }));
    const links=$('#record-links');
    links.replaceChildren(link(item.media.download?'Image source ↗':'Source paper ↗',item.media.source));
    for(const entry of [...item.links,...item.evidence]) links.append(link(entry.label,entry.href));
    if(isVehicle(item)) links.append(link('How the models were drawn','docs/assumptions.html#mission-models'));
    for(const [i,button] of [...strip.children].entries()) button.setAttribute('aria-pressed',String(i===current));
    const selected=strip.children[current];
    strip.scrollLeft+=selected.getBoundingClientRect().left-strip.getBoundingClientRect().left
      -(strip.clientWidth-selected.offsetWidth)/2;
    $('.archive-content').scrollTop=$('.archive-story').scrollTop=0;
    showView(wantModel);
  }
  $('#archive-prev').onclick=()=>show(current-1);
  $('#archive-next').onclick=()=>show(current+1);
  $('#archive-close').onclick=()=>dialog.close();
  $('#show-image').onclick=()=>showView(false);
  $('#show-model').onclick=()=>showView(true);
  for(const button of dialog.querySelectorAll('[data-turn]')) button.onclick=()=>turntable?.adjust(button.dataset.turn);
  dialog.addEventListener('close',()=>{revision++;setURL(null);});
  function buildStrip() {
    for(const [i,item] of items.entries()) {
      const button=document.createElement('button');
      button.append(picture(item),item.label);
      button.onclick=()=>show(i);
      strip.append(button);
    }
  }

  const launch=$('#mission-launch');
  dialog.addEventListener('beforetoggle',()=>{ $('#artifact-notice').hidden=true; });
  launch.querySelector('p').textContent=catalog.lead;
  const buttons=launch.querySelector('.vehicle-pair');
  for(const [i,item] of items.entries()) {
    if(!isVehicle(item)) continue;
    const button=document.createElement('button');
    button.setAttribute('aria-label','Inspect '+item.label+' in 3D');
    button.append(picture(item),item.label);
    button.onclick=()=>show(i,true);
    buttons.append(button);
  }
  const browse=$('#browse-artifacts');
  browse.textContent='All '+items.length+' mission records →';
  browse.onclick=()=>show(0);
  launch.hidden=false;
  const marker=$('#lander-label');
  marker.textContent=items[0].label+' ↗';
  marker.setAttribute('aria-label','Inspect '+items[0].label+' at the landing marker');
  marker.onclick=()=>show(0,true);
  marker.hidden=false;
  const url=new URL(location.href);
  if(url.searchParams.has('artifact')) {
    const index=items.findIndex(item=>item.id===url.searchParams.get('artifact'));
    if(index!==-1) show(index,url.searchParams.get('view')==='model');
    else {
      setURL(null);
      $('#artifact-notice').hidden=false;
    }
  }
  return dialog;
}
