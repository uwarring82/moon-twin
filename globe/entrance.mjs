import {earthURL} from '../explorer/links.mjs';
import {globeSky} from '../explorer/globe-sky.mjs';
import {renderer} from './render.mjs';
import {chooseLanguage,coordinates,strings} from './language.mjs';
import {attach,maxZoom} from './navigation.mjs';
import {create} from './labels.mjs';

const $=id=>document.getElementById(id);
const canvas=$('moon'), door=$('entrance'), details=$('details'), sites=$('sites');
const rows=[...sites.querySelectorAll('li')];
let lang, text, format, percent, sky, view, draw, names, clockTimer, hideTimer, frame;
let tracking=true, moving=false, lastSky=-Infinity;
function localize(){
  lang=chooseLanguage(navigator.languages?.length?navigator.languages:navigator.language);
  text=strings[lang];
  format=coordinates(lang);
  percent=new Intl.NumberFormat(lang,{style:'percent',minimumFractionDigits:1,maximumFractionDigits:1});
  document.documentElement.lang=lang;
  document.title=text.title+' · '+text.sky;
  for(const el of document.querySelectorAll('[data-copy]'))el.textContent=text[el.dataset.copy];
  for(const el of document.querySelectorAll('[data-label]')){
    const label=text[el.dataset.label];
    el.setAttribute('aria-label',label);
    if(el!==canvas)el.title=label;
  }
  rows.forEach((row,i)=>{
    row.querySelector('a').textContent=text.missions[i];
    const button=row.querySelector('button');
    if(button){
      button.title=text.locate+' · '+text.missions[i];
      button.setAttribute('aria-label',button.title);
    }
  });
  request();
}
let hintDone=false, hintTimer;
function dismissHint(){
  hintDone=true;
  clearTimeout(hintTimer);
  $('firstHint').hidden=true;
}
function showHint(){
  if(hintDone||hintTimer)return;
  $('firstHint').hidden=false;
  hintTimer=setTimeout(dismissHint,8000);
}
document.addEventListener('keydown',dismissHint,{capture:true});
door.addEventListener('pointerdown',event=>{
  if(event.target===canvas)dismissHint();
},{capture:true});
function hideControls(){
  clearTimeout(hideTimer);
  door.classList.remove('controls-visible');
}
function showControls(){
  dismissHint();
  clearTimeout(hideTimer);
  if(details.open||sites.open)return;
  door.classList.add('controls-visible');
  hideTimer=setTimeout(()=>{
    if(!door.querySelector('button:focus-visible'))hideControls();
  },4000);
}
function tap(){
  if(door.classList.contains('controls-visible'))hideControls();
  else showControls();
}
function radius(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  return Math.min(w*.47,h*.446);
}
function request(){
  if(!frame&&!document.hidden)frame=requestAnimationFrame(paint);
}
function paint(){
  frame=0;
  if(!sky||!view)return;
  const r=radius();
  draw?.(view,r,sky,moving);
  if(draw){names?.(view,r,sky.sun,lang);showHint();}
  door.classList.toggle('zoomed',view.zoom>1.08);
  $('minus').disabled=view.zoom<=1;
  $('plus').disabled=view.zoom>=maxZoom(r);
  if(details.open){
    $('fraction').textContent=percent.format(sky.fraction);
    $('solar').textContent=format(sky.sun);
    $('centre').textContent=format(view);
  }
}
function tick(force=false){
  clearTimeout(clockTimer);
  if(document.hidden)return;
  const ms=Date.now(), iso=new Date(ms).toISOString();
  const href=earthURL(new Date(ms));
  $('earthLink').hidden=!href;$('earthLink').href=href||'';
  $('clock').dateTime=$('timestamp').dateTime=iso;
  $('clock').textContent=iso.slice(11,19);
  $('clock').title=$('timestamp').textContent=iso.slice(0,10)+' · '+iso.slice(11,19)+' UTC';
  // Re-read wall time, including on resume. During possible eclipses update
  // every second. Otherwise ten seconds moves the terminator <0.1 map texel.
  if(force||Math.abs(ms-lastSky)>=(sky?.fraction>.9997?950:9900)){
    try{
      sky=globeSky(ms);
      lastSky=ms;
      if(tracking)view={...sky.earth,zoom:1};
      if(draw)$('error').hidden=true;
      request();
    }catch{
      sky=null;
      $('error').hidden=false;
    }
  }
  clockTimer=setTimeout(tick,1005-Date.now()%1000);
}
function setView(next,inMotion){
  if(inMotion)hideControls();
  tracking=false;
  view=next;
  moving=inMotion;
  request();
}
function reset(){
  gestures.cancel();
  tracking=true;
  tick(true);
}
const gestures=attach(canvas,{
  getView:()=>view??{lat:0,lon:0,zoom:1},setView,radius,reset,onTap:tap
});
$('minus').onclick=()=>gestures.zoom(1/1.5);
$('plus').onclick=()=>gestures.zoom(1.5);
$('reset').onclick=reset;
$('info').onclick=()=>{details.showModal();tick(true);};
$('explorer').onclick=()=>sites.showModal();
for(const dialog of [details,sites]){
  dialog.querySelector('.close').onclick=()=>dialog.close();
  dialog.addEventListener('close',showControls);
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;
    const rect=dialog.getBoundingClientRect();
    if(event.clientX<rect.left||event.clientX>rect.right||
       event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();
  });
}
door.addEventListener('click',event=>{if(event.target.closest('button'))showControls();});
door.addEventListener('focusout',()=>{
  if(door.classList.contains('controls-visible'))showControls();
});
document.addEventListener('keydown',event=>{
  if(details.open||sites.open)return;
  if(event.key==='Tab')showControls();
  if(event.target===canvas&&['Enter',' '].includes(event.key)){
    event.preventDefault();
    tap();
  }
  if(event.key==='Escape'){
    canvas.focus({preventScroll:true});
    hideControls();
  }
});
window.addEventListener('languagechange',localize);
window.addEventListener('resize',()=>{
  gestures.cancel();
  if(view)view.zoom=Math.min(view.zoom,maxZoom(radius()));
  request();
});
window.addEventListener('pageshow',()=>tick(true));
document.addEventListener('visibilitychange',()=>{
  gestures.cancel();
  tick(true);
});

async function read(path){
  const res=await fetch(path);
  if(!res.ok)throw Error(path);
  return res.json();
}
localize();
tick(true);
renderer(canvas,request).then(render=>{
  draw=render;
  if(sky)$('error').hidden=true;
  request();
}).catch(()=>{$('error').hidden=false;});
// Load annotations and optional site centring independently of the globe.
read('globe/names.json').then(features=>{
  names=create($('reliefNames'),features);
  request();
}).catch(console.warn);
read('data/sites/index.json').then(records=>{
  for(const row of rows){
    const id=new URL(row.querySelector('a').href).searchParams.get('site');
    const site=records.find(item=>item.id===id);
    if(!site)continue;
    const button=document.createElement('button');
    button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/><circle cx="12" cy="12" r="1"/></svg>';
    button.onclick=()=>{
      gestures.cancel();
      setView({lat:site.latitude_deg,lon:site.longitude_east_deg,zoom:Math.min(3.5,maxZoom(radius()))},false);
      sites.close();
      canvas.focus({preventScroll:true});
    };
    row.prepend(button);
  }
  localize();
}).catch(console.warn);
// Synchronous startup installed the module error handlers.
window.moonEntranceStarted=true;
