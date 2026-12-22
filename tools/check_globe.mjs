import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {basis,move,maxZoom,attach} from '../globe/navigation.mjs';
import {layout} from '../globe/labels.mjs';
import {strings,chooseLanguage,coordinates} from '../globe/language.mjs';
import {globeSky} from '../explorer/globe-sky.mjs';
import {software,eclipse,transmission} from '../globe/render.mjs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const names=JSON.parse(read('globe/names.json'));
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-8);
test('classic fallback waits for load, handles module failure and yields to startup',()=>{
  const html=read('globe.html'),code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
  assert.match(html,/<span data-copy="failed">The Moon could not be displayed\.<\/span>/);
  assert.ok(html.indexOf('<script>')<html.indexOf('type="module"'));
  assert.match(read('globe/entrance.mjs'),/window\.moonEntranceStarted=true/);
  for(const started of [false,true])for(const event of ['load','error']){
    const listeners={},error={hidden:true},window={moonEntranceStarted:started,
      addEventListener:(name,fn)=>listeners[name]=fn};
    const document={readyState:'loading',getElementById:()=>error,
      addEventListener:(name,fn)=>listeners[name]=fn};
    runInNewContext(code,{window,document});
    assert.equal(error.hidden,true,'slow loading must remain quiet');
    if(event==='error'){
      listeners.error({target:{id:'globeModule'}});
      assert.equal(error.hidden,true,'wait for the error element to be parsed');
      listeners.DOMContentLoaded();
    }else listeners.load();
    assert.equal(error.hidden,started);
  }
});
test('hint is translated, inert and permanently dismissed by input or eight seconds',()=>{
  for(const copy of Object.values(strings))assert.ok(copy.hint.trim());
  assert.equal(strings.en.hint,'Tap or click for controls');
  assert.match(read('globe.html'),/id="firstHint"[^>]*aria-hidden="true"[^>]*hidden/);
  const css=read('globe/entrance.css');
  assert.match(css,/#firstHint\{[^}]*pointer-events:none;transition:none/);
  assert.ok(css.includes('body:has(dialog[open]) #firstHint'));
  assert.ok(css.includes('#entrance:has(#error:not([hidden])) #firstHint'));
  const source=read('globe/entrance.mjs');
  assert.match(source,/function showControls\(\)\{\s*dismissHint\(\)/);
  assert.match(source,/if\(draw\)\{[^}]*showHint\(\)/);
  for(const action of ['keydown','pointerdown','timeout']){
    const hint={hidden:true},events={},canvas={},timers=[];
    const context={$:()=>hint,canvas,document:{addEventListener:(k,fn)=>events[k]=fn},
      door:{addEventListener:(k,fn)=>events[k]=fn},clearTimeout(){},
      setTimeout:(fn,ms)=>{assert.equal(ms,8000);timers.push(fn);return timers.length;}};
    runInNewContext(source.slice(source.indexOf('let hintDone='),source.indexOf('function hideControls()')),context);
    assert.equal(hint.hidden,true);
    context.showHint();assert.equal(hint.hidden,false);
    if(action==='timeout')timers[0]();else events[action]({target:canvas});
    assert.equal(hint.hidden,true);
    context.showHint();assert.equal(hint.hidden,true);
    assert.equal(timers.length,1);
  }
});
test('projected finger anchor survives a combined pinch and pan across the seam',()=>{
  const start={lat:12,lon:178,zoom:1.6}, a={x:22,y:-40},b={x:38,y:-10};
  const radius=170;
  const point=basis(start.lat,start.lon).invert(a.x/(start.zoom*radius),a.y/(start.zoom*radius));
  const view=move(start,a,b,3.8,radius);
  const target=basis(view.lat,view.lon).project(point);
  near(target.x*radius*view.zoom,b.x);
  near(target.y*radius*view.zoom,b.y);
  assert.equal(maxZoom(175),6);
  assert.ok(maxZoom(420)<3.3);
});
test('two contacts zoom without a tap and release re-anchors the next drag',()=>{
  let view={lat:0,lon:0,zoom:1};
  const events={};
  attach({addEventListener:(key,handler)=>events[key]=handler,
    setPointerCapture(){},getBoundingClientRect:()=>({width:390,height:844,left:0,top:0})},
    {getView:()=>view,setView:v=>view=v,radius:()=>180,onTap:()=>assert.fail('pinch became tap')});
  const fire=(type,id,x)=>events[type]({type,pointerId:id,clientX:x,clientY:422,button:0,timeStamp:50});
  fire('pointerdown',1,180);fire('pointerdown',2,210);
  fire('pointermove',1,95);fire('pointermove',2,295);
  assert.equal(view.zoom,6);
  fire('pointermove',1,105);
  near(view.zoom,5.7);
  fire('pointerup',1,105);
  const lon=view.lon;
  fire('pointermove',2,290);
  assert.ok(view.lon>lon&&view.lon-lon<1);
  fire('pointerup',2,290);
});
test('five locales, 72 approved features and restrained labels on both hemispheres',()=>{
  assert.equal(chooseLanguage(['it-IT','de-AT','fr']),'de');
  assert.equal(chooseLanguage(['zh-CN']),'zh-Hans');
  assert.equal(chooseLanguage(['ja-JP']),'en');
  assert.match(coordinates('de')({lat:0,lon:12}),/O$/);
  for(const entry of Object.values(strings)){
    assert.deepEqual(Object.keys(entry).sort(),Object.keys(strings.en).sort());
    assert.equal(entry.missions.length,4);
  }
  assert.equal(names.length,72);
  assert.equal(new Set(names.map(n=>n.source)).size,names.length);
  for(const n of names){
    assert.ok(Math.abs(n.lat)<=90&&n.lon>=-180&&n.lon<180);
    assert.ok(n.source.startsWith('https://planetarynames.wr.usgs.gov/Feature/'));
    for(const lang of Object.keys(strings))assert.ok(n.names[lang].trim());
  }
  const labels=names.map(n=>({...n,halfWidth:70,halfHeight:10}));
  for(const lon of [0,178,-165]){
    const view={lat:0,lon,zoom:1};
    assert.equal(layout(view,180,390,844,labels).length,0);
    const visible=layout({...view,zoom:3.2},180,390,844,labels);
    assert.ok(visible.length>0&&visible.length<=2);
    for(const p of visible)assert.ok(basis(0,lon).project(p.label).z>.45);
  }
});
test('all four mission paths match the surface explorer, including the Apollo epoch',()=>{
  const globe=read('globe.html'),home=read('index.html');
  for(const {id} of JSON.parse(read('data/sites/index.json'))){
    const href=home.match(new RegExp('href="surface.html[?]site='+id+'[^"]*"'))[0];
    assert.ok(globe.includes(href));
  }
});
test('eclipse transmission resolves the partial phase across the Moon and reaches totality',()=>{
  const at=t=>{
    const sky=globeSky(Date.parse('2025-03-14T'+t+'Z'));
    return eclipse(basis(sky.earth.lat,sky.earth.lon),sky);
  };
  assert.equal(at('00:00:00'),null);
  const partial=at('05:40:00');
  const sides=[-.85,.85].map(x=>transmission(partial,x,0,Math.sqrt(1-x*x)));
  assert.ok(Math.abs(sides[1]-sides[0])>.4);
  assert.equal(transmission(at('06:58:51'),0,0,1),0);
});
test('software raster lights the correct side, uses local slope and leaves space clear',()=>{
  let out;
  function paint(east){
    const bytes=Uint8Array.from([180,east,128,255]);
    const draw=software({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:im=>out=im.data},
      {bytes,w:1,h:1});
    draw(21,21,10,basis(0,0),{x:1,y:0,z:0},null);
    const at=i=>out[(210+i)*4];
    assert.ok(at(15)>at(5)*2);
    assert.equal(out[3],0);
    return at(15);
  }
  assert.ok(paint(90)>paint(128));
  assert.ok(paint(128)>paint(160));
});
