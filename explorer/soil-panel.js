import {argonPressurePa,argonResidence,samplePatch,soilAt} from './soil.mjs';

export function makeSoilPanel(terrain,gravity) {
  const panel=document.querySelector('#soil-panel');
  const field=id=>panel.querySelector('#soil-'+id);
  const durationUnits=[['min',60],['s',1],['ms',1e-3],['µs',1e-6],['ns',1e-9],['ps',1e-12]];
  const chart=field('chart'), ctx=chart.getContext('2d');
  function gauge(id) {
    const meter=document.querySelector('#'+id+'-meter'), output=document.querySelector('#'+id+'-value');
    return (value,label)=>{
      meter.value=value;
      meter.setAttribute('aria-valuetext',label);
      output.textContent=label;
    };
  }
  const pressure=gauge('pressure'), heat=gauge('temperature'), sunlight=gauge('sunlight');
  let patch,lastX,lastZ,lastTime,lastUpdate=-Infinity;
  panel.open=new URLSearchParams(location.search).get('soil')==='1';
  function trend(history,ms) {
    const values=history.map(point=>point[1]);
    const low=Math.min(...values)-1, high=Math.max(...values)+1;
    const change=Math.round(values.at(-1)-values[0]);
    field('trend').textContent=(change>0?'+':'')+change+' K';
    chart.setAttribute('aria-label','Soil temperature over six hours, from '+Math.round(values[0])+' to '+Math.round(values.at(-1))+' kelvin.');
    ctx.clearRect(0,0,chart.width,chart.height);
    ctx.strokeStyle='#55574d'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(0,chart.height/2); ctx.lineTo(chart.width,chart.height/2); ctx.stroke();
    ctx.beginPath();
    for(const [t,temp] of history) {
      const x=chart.width*(1+(t-ms)/21600000);
      const y=3+(chart.height-6)*(high-temp)/(high-low);
      ctx.lineTo(x,y);
    }
    ctx.lineWidth=2.5; ctx.strokeStyle='#ecac7e'; ctx.stroke();
  }
  return function update(view,date,now) {
    const moved=view.x!==lastX || view.z!==lastZ;
    const ms=+date;
    if(lastTime===ms && (!moved || now-lastUpdate<160)) return;
    if(moved) {
      patch=samplePatch(terrain,view.x,view.z); lastX=view.x; lastZ=view.z;
    }
    const {temperature,absorbed,gas,history}=soilAt(ms,patch);
    field('temp').textContent=Math.round(temperature)+' K';
    field('flux').textContent=Math.round(absorbed)+' W/m²';
    const picoPa=argonPressurePa(gas,gravity)*1e12;
    pressure(picoPa,picoPa.toFixed(1)+' pPa · modeled Ar momentum flux');
    heat(temperature,Math.round(temperature)+' K · '+Math.round(temperature-273.15)+' °C');
    sunlight(absorbed,field('flux').textContent);
    const seconds=argonResidence(temperature);
    const [unit,scale]=durationUnits.find(([,scale])=>seconds>=scale) ?? durationUnits.at(-1);
    field('residence').textContent=Number((seconds/scale).toPrecision(2))+' '+unit;
    const percent=100*gas;
    field('gas').textContent=percent<.1?'<0.1%':percent>99.9?'>99.9%':percent.toFixed(1)+'%';
    trend(history,ms); lastTime=ms; lastUpdate=now;
  };
}
