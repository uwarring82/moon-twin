import {loadStars} from './stars.js';
import {observe, observationURL, utcStamp} from './observation.js';
import {eyesURL, RAD, dot} from './ephemeris.mjs';

const $=q=>document.querySelector(q);
const chart=$('#sky-chart'), ctx=chart.getContext('2d');
const iframe=$('iframe'), local=$('#local-chart'), controls=$('#atlas-settings');
const stars=await loadStars();
controls.hidden=false;
let route=null, observation, markers=[];
const colors={Sun:'#ffd17a',Earth:'#87c7e9',Venus:'#edd2a1',Mars:'#e59478',
  Jupiter:'#e7b795',Saturn:'#cfba93',Uranus:'#99d4d0',Neptune:'#97b9e8',Mercury:'#c6bdb0'};
function dotAt(x,y,r,color) {
  ctx.fillStyle=color; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
}
function ring(x,y,r,color) {
  ctx.strokeStyle=color; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.stroke();
}
function draw() {
  if(!observation || route) return;
  const w=chart.clientWidth, h=chart.clientHeight;
  if(!w || !h) return;
  const dpr=Math.min(devicePixelRatio,2);
  if(chart.width!==Math.round(w*dpr) || chart.height!==Math.round(h*dpr)) {
    chart.width=Math.round(w*dpr); chart.height=Math.round(h*dpr);
  }
  ctx.setTransform(chart.width/w,0,0,chart.height/h,0,0); ctx.clearRect(0,0,w,h);
  const sky=observation.sky, earth=sky.bodies.Earth, sun=sky.bodies.Sun;
  const conjunction=dot(earth.direction,sun.direction)>Math.cos(3*RAD);
  const stack=conjunction && w<h+165;
  const plotHeight=stack ? h-88 : h;
  const x=w/2,y=plotHeight/2,r=Math.min(w,plotHeight)/2-24;
  const xy=(alt,az)=>[x+r*(1-alt/90)*Math.sin(az*RAD),y-r*(1-alt/90)*Math.cos(az*RAD)];
  ctx.lineWidth=1;
  dotAt(x,y,r,'#0e171c');
  for(const a of [0,30,60]) ring(x,y,r*(1-a/90),'#344549');
  ctx.strokeStyle='#253639';
  for(let az=0;az<360;az+=45) {ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(...xy(0,az));ctx.stroke();}
  ctx.font='11px ui-monospace,monospace';ctx.textAlign='center';ctx.textBaseline='middle';
  for(const [i,n] of ['N','E','S','W'].entries()) {
    ctx.fillStyle='#c1d3cb';ctx.fillText(n,x+(r+14)*Math.sin(i*Math.PI/2),y-(r+14)*Math.cos(i*Math.PI/2));
  }
  const b=sky.basis;
  for(const [a,d,c,m] of stars) {
    const up=a*b[0][1]+d*b[1][1]+c*b[2][1]; if(up<=0) continue;
    const east=a*b[0][0]+d*b[1][0]+c*b[2][0], south=a*b[0][2]+d*b[1][2]+c*b[2][2];
    const [sx,sy]=xy(Math.asin(Math.min(1,up))/RAD,Math.atan2(east,-south)/RAD);
    ctx.globalAlpha=Math.min(.85,.20+.62*1.6**(-m));
    dotAt(sx,sy,m<1?.95:.65,'#d7e0df');
  }
  ctx.globalAlpha=1;
  const labels=[];markers=[];
  // Place the selected label first so close conjunctions remain readable.
  const names=[observation.target,...Object.keys(sky.bodies).filter(n=>n!==observation.target)];
  for(const name of names) {
    const body=sky.bodies[name]; if(body.altitude<0) continue;
    const [bx,by]=xy(body.altitude,body.azimuth);
    markers.push({name,x:bx,y:by});
    const selected=name===observation.target;
    dotAt(bx,by,name==='Sun'?4.5:3.3,colors[name]); if(selected) ring(bx,by,7.5,'#f1f1d7');
    ctx.font=(selected?'600 ':'')+'12px system-ui,sans-serif';ctx.textAlign='left';
    const width=ctx.measureText(name).width, lx=Math.max(2,Math.min(w-width-2,bx+10));
    let ly=Math.max(10,by-6);
    while(labels.some(l=>lx<l.x+l.w+3 && lx+width>l.x-3 && Math.abs(ly-l.y)<14)) ly+=15;
    if(ly>by+8) {
      ctx.strokeStyle='#617373';ctx.beginPath();ctx.moveTo(bx+2,by+3);ctx.lineTo(lx-3,ly);ctx.stroke();
    }
    labels.push({x:lx,y:ly,w:width});ctx.fillStyle=colors[name];ctx.fillText(name,lx,ly);
  }
  if(conjunction) {
    // Orthogonal directions at Earth’s centre give angular offsets in the
    // observer's image plane. The solar and terrestrial radii share one scale.
    const cx=stack?w/2-67:72,cy=stack?h-45:h-63;
    const az=earth.azimuth*RAD, el=earth.altitude*RAD;
    const right=[Math.cos(az),0,Math.sin(az)];
    const up=[-Math.sin(el)*Math.sin(az),Math.cos(el),Math.sin(el)*Math.cos(az)];
    const px=30/RAD, forward=dot(earth.direction,sun.direction);
    ctx.save();ctx.beginPath();ctx.rect(cx-64,cy-41,128,82);ctx.clip();
    ctx.fillStyle='#070a0c';ctx.fillRect(cx-64,cy-41,128,82);
    dotAt(cx+px*Math.atan2(dot(sun.direction,right),forward),
      cy-px*Math.atan2(dot(sun.direction,up),forward),px*sun.radius,'#fff2c7');
    dotAt(cx,cy,px*earth.radius,'#0b1013');
    ring(cx,cy,px*earth.radius,sky.solarFraction<.05?'#d27851':'#7f9094');
    ctx.restore();ctx.strokeStyle='#344549';ctx.strokeRect(cx-64,cy-41,128,82);
    ctx.font='11px ui-monospace,monospace';ctx.textAlign='left';ctx.fillStyle='#c1d3cb';
    ctx.fillText('Eclipse detail',stack?cx+75:cx-64,stack?cy-6:cy-53);
    if(stack) ctx.fillText('4.3° across',cx+75,cy+10);
  }
}
function refresh(state,kind) {
  observation=state;
  $('#chart-time').textContent=utcStamp(state.date);
  const {Earth,Sun}=state.sky.bodies;
  const overlap=1-state.sky.solarFraction;
  $('#chart-status').textContent=overlap>0?'Solar disk covered '+(100*overlap).toFixed(1)+'%':
    'Sun '+Sun.altitude.toFixed(1)+'° · Earth '+Math.round(100*Earth.phase)+'% illuminated';
  const surface=observationURL('surface.html',state);
  $('#open-surface').href=$('#sight-link').href=surface;
  $('#soil-link').href=observationURL('surface.html?soil=1',state);
  const body=state.sky.bodies[state.target];
  $('#sight-link').textContent=body.altitude>=0?'Sight '+state.target+' from the surface →':'Explore the surface →';
  for(const tab of document.querySelectorAll('[data-route]')) tab.href=eyesURL(tab.dataset.route,state.date,state.rate);
  const url=eyesURL(route || state.target.toLowerCase(),state.date,state.rate);
  $('#open-scene').href=url;
  if(route && kind!=='tick' && kind!=='target') {
    iframe.src=url;
  }
  draw();
}
const clock=observe($('#observation'),refresh);
function switchScene(path) {
  route=path;
  iframe.hidden=!path; local.hidden=!!path;
  for(const node of document.querySelectorAll('#sky nav a')) {
    if((node.dataset.route || null)===path) node.setAttribute('aria-current','true');
    else node.removeAttribute('aria-current');
  }
  if(!path) iframe.removeAttribute('src');
  refresh(clock.state,'scene');
}
for(const tab of document.querySelectorAll('#sky nav a')) tab.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
  e.preventDefault();switchScene(tab.dataset.route||null);
};
chart.onclick=e=>{
  const bounds=chart.getBoundingClientRect();
  const x=e.clientX-bounds.left,y=e.clientY-bounds.top;
  let distance=16, name;
  for(const m of markers) {const diff=Math.hypot(m.x-x,m.y-y);if(diff<distance){distance=diff;name=m.name;}}
  if(name) clock.select(name);
};
new ResizeObserver(draw).observe(chart);
