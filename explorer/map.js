const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// Build two north-up hillshades once. The close chart also uses the registered orbital photograph.
function mapImage(terrain, ortho, east, south, span, local) {
  const size = local ? 512 : 320, cell = span/size;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(ortho, 0, 0, size, size);
  const image = ctx.getImageData(0, 0, size, size);
  let k = 0;
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = east + (i+.5-size/2)*cell, z = south + (j+.5-size/2)*cell;
      const h = terrain.ground(x,z), dx = terrain.ground(x+cell,z)-h, dz = terrain.ground(x,z+cell)-h;
      const shade = clamp((dx + dz*.6) / cell, -1, 1);
      const grey = local ? image.data[k]*.74 + 10 + 85*shade : 64 + image.data[k]*.57 + 240*shade;
      const contour = local ? 2 : 10;
      const crosses = Math.floor(h/contour) !== Math.floor((h+dx)/contour) ||
                      Math.floor(h/contour) !== Math.floor((h+dz)/contour);
      const value = crosses ? grey*.72 : grey;
      image.data.set([value*1.04, value*1.035, value*.97, 255], k);
      k += 4;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

export function makeMap(canvas, terrain, scene, travel) {
  const ctx = canvas.getContext('2d');
  const charts = [
    {x: 0, z: 0, width: 2*terrain.half},
    {x: terrain.stationE, z: terrain.stationS, width: terrain.x.at(-1)-terrain.x[0]},
  ];
  charts.forEach((c,i) => { c.image = mapImage(terrain, i === 0 ? scene.ortho : scene.regional, c.x,c.z,c.width, i === 0); });
  let extent;
  function draw(view,referencePoint=null) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(2, devicePixelRatio);
    const pw = Math.round(w*dpr), ph = Math.round(h*dpr);
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    ctx.setTransform(pw/w,0,0,ph/h,0,0);
    const regional = Math.max(Math.abs(view.x),Math.abs(view.z)) > terrain.half || view.height > 150;
    const c = charts[Number(regional)];
    const mpp = c.width / w, cropHeight = h*mpp;
    const left = c.x-c.width/2;
    const top = clamp(view.z-cropHeight/2, c.z-c.width/2, c.z+c.width/2-cropHeight);
    extent = {left, top, mpp};
    ctx.drawImage(c.image, 0, (top - c.z + c.width/2)*c.image.height/c.width,
      c.image.width, c.image.height*h/w, 0,0,w,h);
    ctx.strokeStyle = '#ecebd836'; ctx.lineWidth = .6;
    for (let i=1; i<4; i++) {
      ctx.beginPath(); ctx.moveTo(w*i/4,0); ctx.lineTo(w*i/4,h);
      ctx.moveTo(0,h*i/4); ctx.lineTo(w,h*i/4); ctx.stroke();
    }
    const ex = -left/mpp, ey = -top/mpp;
    ctx.strokeStyle = '#fff9e7'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(ex-4,ey); ctx.lineTo(ex+4,ey);
    ctx.moveTo(ex,ey-4); ctx.lineTo(ex,ey+4); ctx.stroke();
    if(referencePoint) {
      ctx.strokeStyle='#63d7ec';ctx.lineWidth=2;
      ctx.beginPath();ctx.arc((referencePoint.east_m-left)/mpp,(-referencePoint.north_m-top)/mpp,5,0,Math.PI*2);ctx.stroke();
    }
    ctx.save(); ctx.translate((view.x-left)/mpp, (view.z-top)/mpp); ctx.rotate(view.heading);
    ctx.fillStyle = '#ffae6c'; ctx.strokeStyle = '#512d1d'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0,-8); ctx.lineTo(5,5); ctx.lineTo(0,3); ctx.lineTo(-5,5);
    ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    document.querySelector('#map-scale').textContent = regional ? '10 km' : '512 m';
    const bar = document.querySelector('#map-bar');
    bar.style.width = (regional ? 2000 : 100)/mpp + 'px';
    bar.textContent = regional ? '2 km' : '100 m';
  }
  canvas.addEventListener('click', event => {
    if (!extent) return;
    const rect = canvas.getBoundingClientRect();
    travel(extent.left+(event.clientX-rect.left)*extent.mpp,
      extent.top+(event.clientY-rect.top)*extent.mpp);
  });
  canvas.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      travel(0, 12);
    }
  });
  return draw;
}
