// Offline film camera. All geometry, lighting, UTC and boot interactions come from the explorer.
import {loadTerrain} from '../explorer/terrain.js';
import {makeScene} from '../explorer/scene.js';
import {RAD, skyAt} from '../explorer/ephemeris.mjs';
import {argonPressurePa, samplePatch, soilAt} from '../explorer/soil.mjs';

const width = 1280, height = 720, fps = 24;
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const labels = {regional:'Regional survey', eagle:'Eagle descent stage', 'eagle-before':'Landing coordinates',
  soil:'Regolith close-up', crater:'Crater rim', earth:'Earth', sun:'Sun tracking'};

export async function setup(surface) {
  const terrain = await loadTerrain();
  const world = await makeScene(surface, terrain);
  world.resize(width, height);
  const output = document.createElement('canvas');
  output.width = width; output.height = height;
  const ctx = output.getContext('2d', {alpha:false});
  const shade = ctx.createLinearGradient(0, 0, 0, 115);
  shade.addColorStop(0, 'rgba(0,0,0,0.82)'); shade.addColorStop(1, 'rgba(0,0,0,0)');
  const manifest = await (await fetch('../tours/cues.json')).json();
  let tour, previousCue, sky, previousMs, latestMark, markX = -11.65, markZ = 6.78;
  let gauge = '', soilShot = 0, encoder, chunks = [], failure;

  function aimed(x, z, h, tx, tz, targetHeight = 0, zoom = 1) {
    const dy = terrain.ground(tx,tz) + targetHeight - terrain.ground(x,z) - h;
    return {x,z,height:h,heading:Math.atan2(tx-x,z-tz),pitch:Math.atan2(dy,Math.hypot(tx-x,tz-z)),zoom};
  }
  function camera(cue, u) {
    switch (cue.scene) {
      case 'regional': {
        const s = cue.start === 0 ? 1-u : u;
        return aimed(mix(128,630,s), mix(310,990,s), mix(226,780,s), mix(-80,36,s), 24);
      }
      case 'eagle-before': case 'eagle': {
        const angle = mix(-1.16,-.52,u), r = mix(13.7,11.8,u);
        return aimed(Math.sin(angle)*r,Math.cos(angle)*r,1.65,.2,-.25,1.42);
      }
      case 'soil': {
        // A close camera moves beside the same patch across the two consecutive inspection shots.
        const close = soilShot === 2, a = mix(-1.2,-.75,u) + (close ? .65 : 0);
        const r = close ? .36 : mix(.57,.45,u);
        return aimed(markX+Math.sin(a)*r,markZ+Math.cos(a)*r,close ? .32 : mix(.57,.50,u),markX,markZ,.005);
      }
      case 'crater': return aimed(mix(53,60,u),mix(2,5,u),1.65,72,-9,0);
      case 'earth': case 'sun': {
        const body = sky.bodies[cue.scene === 'earth' ? 'Earth' : 'Sun'];
        return {x:-12.4,z:7.2,height:1.65,zoom:6,heading:body.azimuth*RAD,pitch:body.altitude*RAD};
      }
      default: throw new Error('Undefined tour camera '+cue.scene);
    }
  }
  function draw(frame) {
    const t = frame/fps, cue = tour.cues.find(c => t >= c.start && t < c.end);
    const local = t-cue.start, fraction = local/(cue.end-cue.start);
    const ms = Math.round(mix(Date.parse(cue.utcStart),Date.parse(cue.utcEnd ?? cue.utcStart),fraction));
    const date = new Date(ms);
    if (ms !== previousMs) { sky = skyAt(date); previousMs = ms; }
    const cut = cue !== previousCue;
    if (cut && cue.scene === 'soil') {
      soilShot++;
      if (soilShot === 3) { markX -= .46; markZ += .23; }
    }
    const view = camera(cue,ease(fraction));
    if (cue.scene === 'soil' && soilShot !== 2 && frame === fps*cue.start+15) {
      latestMark = world.tracks.stamp(markX,markZ,1.12,1,true);
    }
    world.tracks.tick(1/fps);
    world.adapt(sky,cut && previousCue?.scene !== cue.scene ? 120 : 1/fps);
    world.draw(view,sky);
    ctx.drawImage(surface,0,0);
    ctx.fillStyle=shade; ctx.fillRect(0,0,width,115);
    ctx.textAlign='left'; ctx.fillStyle='#ffcb9c'; ctx.font='600 15px sans-serif';
    ctx.fillText('MOON TWIN  /  TRANQUILITY BASE',36,34);
    ctx.fillStyle='white'; ctx.font='24px sans-serif'; ctx.fillText(labels[cue.scene],36,66);
    ctx.textAlign='right'; ctx.font='17px monospace';
    ctx.fillText(date.toISOString().slice(0,19).replace('T',' ')+' UTC',width-36,34);
    const groundReadout = ['crater','eagle'].includes(cue.scene);
    if (groundReadout && (frame % fps === 0 || cut)) {
      const p=samplePatch(terrain,view.x,view.z), s=soilAt(ms,p);
      gauge=`MODEL  ${Math.round(s.temperature)} K   ${Math.round(s.absorbed)} W/m² absorbed   ${(1e12*argonPressurePa(s.gas,world.gravity)).toFixed(1)} pPa Ar`;
    }
    let reading = groundReadout ? gauge : '';
    if (cue.scene === 'sun') reading = `6×   ${Math.round(100*(1-sky.solarFraction))}% of solar disk covered`;
    if (cue.scene === 'earth') reading = '6×   Reference cloud cover';
    if (cue.scene === 'soil') reading = latestMark ? `MODEL  ${(1000*latestMark.depth).toFixed(1)} mm imprint depth` : 'Simulated boot contact';
    if (cue.scene === 'regional') reading = `${Math.round(view.height)} m above local terrain`;
    ctx.fillStyle='#e2e4df'; ctx.font='16px sans-serif'; ctx.fillText(reading,width-36,63);
    previousCue=cue;
    return cue;
  }
  return {
    async begin(id) {
      tour=manifest.tours.find(t=>t.id===id);
      if(!tour) throw new Error('Unknown tour '+id);
      const config={codec:'avc1.42001f',width,height,bitrate:1800000,framerate:fps,avc:{format:'annexb'},latencyMode:'realtime'};
      if(!(await VideoEncoder.isConfigSupported(config)).supported) throw new Error('H.264 WebCodecs encoder unavailable');
      encoder=new VideoEncoder({output(chunk){const out=new Uint8Array(chunk.byteLength);chunk.copyTo(out);chunks.push(out);},error:e=>{failure=e;}});
      encoder.configure(config);
      return {duration:tour.duration,fps};
    },
    still(frame, crop = false) {
      world.resize(1920,1080);
      draw(frame);
      const image=document.createElement('canvas');
      image.width=crop ? 800 : 1920; image.height=crop ? 450 : 1080;
      image.getContext('2d').drawImage(surface,(1920-image.width)/2,(1080-image.height)/2,
        image.width,image.height,0,0,image.width,image.height);
      world.resize(width,height);
      return image.toDataURL('image/webp',.9).split(',')[1];
    },
    async frames(start,count) {
      for(let f=start;f<start+count;f++) {
        const cue=draw(f);
        const frame=new VideoFrame(output,{timestamp:Math.round(f*1e6/fps),duration:Math.round(1e6/fps)});
        encoder.encode(frame,{keyFrame:f%48===0 || f===cue.start*fps}); frame.close();
      }
      await encoder.flush(); if(failure) throw failure;
      const payload=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(new Blob(chunks));});
      chunks=[]; return payload;
    }
  };
}
