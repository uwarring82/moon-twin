// Smoke-test the actual entry points under either localhost or the published Pages prefix.
// Node 22+, Chrome and a running static server are sufficient.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdir, mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';

// The explicit publication-only route remains separate from the default full
// regression suite, which still requires a working WebGL 2 renderer.
const args = process.argv.slice(2);
const visitorOnly = args.includes('--visitor-only');
const addresses = args.filter(arg => arg !== '--visitor-only');
assert(addresses.length <= 1, 'Usage: node tools/smoke_browser.mjs [URL] [--visitor-only]');
const base = new URL(addresses[0] || 'http://127.0.0.1:8000/');
const profile = await mkdtemp(join(tmpdir(), 'moon-site-'));
const executable = process.env.CHROME_BIN || (process.platform === 'darwin'
  ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'google-chrome');
const chrome = spawn(executable, ['--headless', '--no-first-run', '--disable-sync', '--disable-extensions',
  '--disable-background-networking', '--remote-debugging-port=0', '--remote-debugging-address=127.0.0.1',
  '--user-data-dir=' + profile, ...(process.platform === 'darwin' ? ['--use-angle=metal']
    : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']), 'about:blank'], {stdio:'ignore'});

let socket, fatal, counter = 0;
const waiting = new Map(), errors = [];
chrome.on('error', error => { fatal = error; });
async function until(get, description, milliseconds = 60000) {
  const end = Date.now() + milliseconds;
  while (Date.now() < end) {
    if (fatal) throw fatal;
    if (chrome.exitCode !== null) throw Error('Chrome exited with code ' + chrome.exitCode);
    if (errors.length) throw Error(errors.join('\n'));
    const result = await get();
    if (result) return result;
    await delay(120);
  }
  throw Error('Timed out waiting for ' + description);
}
function command(method, params = {}) {
  const id = ++counter;
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {waiting.delete(id); reject(Error(method + ' timed out'));}, 60000);
    waiting.set(id, message => {
      clearTimeout(timeout);
      if (message.error) reject(Error(message.error.message)); else resolve(message.result);
    });
    socket.send(JSON.stringify({id, method, params}));
  });
}
async function run(expression) {
  const response = await command('Runtime.evaluate', {expression, awaitPromise:true, returnByValue:true});
  if (response.exceptionDetails) throw Error(response.exceptionDetails.exception?.description || response.exceptionDetails.text);
  return response.result.value;
}
async function visit(path) {
  const url = new URL(path, base);
  const previous = await run('performance.timeOrigin');
  await command('Page.navigate', {url:url.href});
  await pageReady(url, previous);
}
async function pageReady(url, previous) {
  await until(() => run(`location.pathname === ${JSON.stringify(url.pathname)} &&
    performance.timeOrigin !== ${previous} && document.readyState === 'complete'`), url.pathname);
}
async function followLink(selector, path) {
  const previous = await run('performance.timeOrigin');
  await run(`document.querySelector(${JSON.stringify(selector)}).click()`);
  await pageReady(new URL(path, base), previous);
}
async function metrics(width,height,mobile=false) {
  await command('Emulation.setDeviceMetricsOverride', {width,height,deviceScaleFactor:1,mobile});
  await command('Emulation.setTouchEmulationEnabled', {enabled:mobile});
}
async function checkPlayerNotices(name) {
  const players = await run(`(() => {
    const visible = node => {
      if (!node) return false;
      const style = getComputedStyle(node), rect = node.getBoundingClientRect();
      return !node.closest('[hidden]') && style.display !== 'none' && style.visibility !== 'hidden'
        && Number(style.opacity) > 0 && rect.width > 0 && rect.height > 0
        && rect.left >= 0 && rect.right <= innerWidth;
    };
    return [...document.querySelectorAll('video')].map(video => {
      const ids = (video.getAttribute('aria-describedby') || '').split(/\\s+/).filter(Boolean);
      const nodes = ids.map(id => document.getElementById(id));
      const notice = nodes.find(node => node?.classList.contains('recording-note'));
      return {id: video.querySelector('source').getAttribute('src').split('/').pop().replace('.mp4',''),
        recording: notice?.dataset.recording, text: notice?.textContent,
        descriptionsVisible: nodes.length > 0 && nodes.every(visible),
        adjacent: notice?.previousElementSibling === video || notice?.nextElementSibling === video,
        hasGuide: nodes.some(node => [...node.querySelectorAll('a')].some(a =>
          a.pathname.endsWith('/docs/apollo11.html') || a.pathname.endsWith('/docs/model-guide.html')))};
    });
  })()`);
  for (const player of players) {
    assert.equal(player.recording, player.id, name+' identifies each recording');
    assert.match(player.text, /earlier model snapshot/i, name+' visible snapshot warning');
    assert(player.descriptionsVisible && player.adjacent, name+' snapshot descriptions are hidden or detached');
    assert(player.hasGuide, name+' snapshot needs a route to the current model');
  }
}
async function checkReadingPage(name, heading, navigationSelector = 'header nav a') {
  assert.equal(await run("document.querySelector('main h1')?.textContent"),heading);
  await run(`(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map(image => image.decode()));
  })()`);
  // Human reading paths must not silently open unrendered Markdown on Pages.
  // Explicit alternate-format downloads are a separate machine-access path.
  assert(await run(`[...document.querySelectorAll('main a, header a')].every(a =>
    a.origin !== location.origin || !a.pathname.endsWith('.md') || a.hasAttribute('download'))`), name+' links to raw Markdown');
  for (const [view,width,height,mobile] of [['desktop',1280,900,false],['mobile',390,844,true]]) {
    await metrics(width,height,mobile);
    await run('scrollTo(0,0); new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))');
    assert(await run('document.documentElement.scrollWidth <= innerWidth'),name+' '+view+' overflows');
    assert(await run(`[...document.querySelectorAll('.table-scroll')].every(table =>
      table.scrollWidth <= table.clientWidth)`),name+' '+view+' evidence table hides columns');
    assert(await run(`(() => {
      const links=[...document.querySelectorAll(${JSON.stringify(navigationSelector)})];
      const rects=links.map(a=>a.getBoundingClientRect());
      return links.length>0 && rects.every(r=>r.width>0 && r.height>0 && r.left>=0 && r.right<=innerWidth && r.top>=0 && r.bottom<=innerHeight)
        && rects.every((a,i)=>rects.slice(i+1).every(b=>a.right<=b.left || b.right<=a.left || a.bottom<=b.top || b.bottom<=a.top));
    })()`),name+' '+view+' navigation is clipped or overlapping');
    await checkPlayerNotices(name+' '+view);
    if (await run("!!document.querySelector('details.technical')")) {
      await run("document.querySelector('details.technical summary').click()");
      assert(await run("document.querySelector('details.technical').open"),name+' technical detail must open');
      await run("document.querySelector('details.technical summary').click()");
    }
    if (process.env.MOON_SCREENSHOT_DIR) {
      const {cssContentSize: size}=await command('Page.getLayoutMetrics');
      // The software compositor can repeat content after 8192 rows in a tall
      // full-page capture. Use ordinary viewport captures for longer documents.
      if (size.height>8192) {
        const tiles=[];
        for (let top=0;top<size.height;top+=height) {
          await run(`scrollTo(0,${top}); new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))`);
          const scrollY=await run('scrollY');
          const shot=await command('Page.captureScreenshot',{captureBeyondViewport:false});
          const file=name+'-'+view+'-part-'+String(tiles.length+1).padStart(2,'0')+'.png';
          await writeFile(join(process.env.MOON_SCREENSHOT_DIR,file),Buffer.from(shot.data,'base64'));
          tiles.push({file,scroll_y_css_px:scrollY,viewport_width:width,viewport_height:height});
        }
        await writeFile(join(process.env.MOON_SCREENSHOT_DIR,name+'-'+view+'.json'),
          JSON.stringify({document_height_css_px:size.height,tiles},null,2)+'\n');
        await run('scrollTo(0,0); new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))');
      } else {
        const shot=await command('Page.captureScreenshot',{captureBeyondViewport:true,
          clip:{x:0,y:0,width:Math.ceil(size.width),height:Math.ceil(size.height),scale:1}});
        await writeFile(join(process.env.MOON_SCREENSHOT_DIR,name+'-'+view+'.png'),Buffer.from(shot.data,'base64'));
      }
    }
  }
}
async function checkTourTranscripts() {
  const tours = (await (await fetch(new URL('tours/cues.json', base))).json()).tours;
  assert.equal(tours.length, 3, 'all three published transcripts must be exercised');
  for (const tour of tours) {
    await visit('index.html');
    await followLink(`a[href="tours/${tour.id}.html"]`, `tours/${tour.id}.html`);
    await until(() => run("document.querySelector('video')?.readyState >= 1"), tour.id+' player');
    await checkReadingPage(tour.id+'-transcript',tour.title,'main > nav a');
    assert.equal(await run("document.querySelector('video').duration"),tour.duration);
    assert(await run("document.querySelector('video').getAttribute('aria-describedby').split(/\\s+/).includes('recording-snapshot')"));
    const trackSelector = 'video track[kind="captions"][srclang="en"]';
    await run(`document.querySelector(${JSON.stringify(trackSelector)}).track.mode = 'showing'`);
    await until(() => run(`(() => {
      const element = document.querySelector(${JSON.stringify(trackSelector)});
      return element.readyState === 2 && element.track.cues?.length > 0;
    })()`), tour.id+' English captions');
    const shot = tour.cues[tour.id === 'eclipse' ? 2 : 1];
    await run(`document.querySelector('video').muted = true;
      document.querySelector('[data-start="${shot.start}"]').click()`);
    // currentTime changes synchronously when a seek starts. Wait for decoded
    // playback and an active English cue in this shot before claiming success.
    // One real narration-link seek exercises both playback and displayed text.
    let caption;
    try {
      caption = await until(() => run(`(() => {
        const player = document.querySelector('video');
        const track = document.querySelector(${JSON.stringify(trackSelector)}).track;
        if (player.seeking || player.readyState < 2 || player.paused
            || player.currentTime < ${shot.start} || player.currentTime >= ${shot.end}) return null;
        const cue = [...(track.activeCues || [])].find(cue =>
          cue.startTime >= ${shot.start} && cue.endTime <= ${shot.end});
        return cue ? {text:cue.text,time:player.currentTime,language:track.language,kind:track.kind,mode:track.mode} : null;
      })()`), tour.id+' completed seek and active English caption');
    } catch (error) {
      const state = await run(`(() => {
        const player = document.querySelector('video');
        const track = document.querySelector(${JSON.stringify(trackSelector)}).track;
        return {time:player.currentTime,seeking:player.seeking,paused:player.paused,
          readyState:player.readyState,networkState:player.networkState,error:player.error?.message,
          captionMode:track.mode,cueCount:track.cues?.length,
          activeCues:[...(track.activeCues || [])].map(cue => ({start:cue.startTime,end:cue.endTime,text:cue.text}))};
      })()`);
      throw new Error(error.message+'; player state: '+JSON.stringify(state), {cause:error});
    }
    await run("document.querySelector('video').pause()");
    assert.equal(caption.language,'en');
    assert.equal(caption.kind,'captions');
    assert.equal(caption.mode,'showing');
    assert(caption.time >= shot.start && caption.time < shot.end,tour.id+' seek selects the requested shot');
    assert(shot.voice.includes(caption.text.replace(/\s+/g,' ')),tour.id+' displayed caption matches narration');
    await followLink('a[href^="../docs/apollo11.html"]','docs/apollo11.html');
    assert.equal(await run("document.querySelector('main h1').textContent"),'Begin at Tranquility Base');
    console.log('Verified transcript '+tour.id+': desktop/mobile snapshot notices, English captions and seeking, current-guide backlink.');
  }
  return tours.map(tour => tour.id);
}
async function setTime(utc) {
  await run(`{ const input = document.querySelector('[data-date]'); input.value = ${JSON.stringify(utc)};
    input.dispatchEvent(new Event('change')); }`);
  await run('new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))');
}
async function selectReference(id) {
  await run(`{const select=document.querySelector('#site-feature');select.value=${JSON.stringify(id)};
    select.dispatchEvent(new Event('change'));}`);
  await run('new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))');
}
async function assertEquipment(visible,flagGeometry,availability='ready') {
  assert.deepEqual(await run(`(() => {const data=document.querySelector('#space').dataset;
    return {visible:data.equipmentVisible,flagGeometry:data.flagGeometry,availability:data.equipmentAvailability};})()`),
    {visible:[...visible].sort().join(','),flagGeometry,availability},
    'visible equipment must follow known deployment and distinguish flag presence from its unresolved pose');
}
async function landerImage() {
  const clip = await run(`(() => {const r = document.querySelector('#space').getBoundingClientRect();
    return {x:r.x+r.width*.3, y:r.y+r.height*.30, width:r.width*.40, height:r.height*.4, scale:.6};})()`);
  return (await command('Page.captureScreenshot',{clip})).data;
}
async function assertRenderedScene() {
  // Decode the central canvas crop, excluding the HTML controls. A cleared
  // buffer can leave a perfectly healthy-looking UI around a blank scene.
  const png = await landerImage();
  const varied = await run(`(async () => {
    const image = new Image(); image.src = ${JSON.stringify('data:image/png;base64,')} + ${JSON.stringify(png)};
    await image.decode();
    const proof = document.createElement('canvas');
    proof.width = image.width; proof.height = image.height;
    const context = proof.getContext('2d'); context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, proof.width, proof.height).data;
    for (let i = 4; i < pixels.length; i += 4) {
      if (pixels[i] !== pixels[0] || pixels[i+1] !== pixels[1] || pixels[i+2] !== pixels[2]) return true;
    }
    return false;
  })()`);
  assert(varied, 'resized 3D scene is uniformly blank');
}
async function retainScene(name) {
  await run('new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))');
  await assertRenderedScene();
  if (process.env.MOON_SCREENSHOT_DIR) {
    const shot=await command('Page.captureScreenshot');
    await writeFile(join(process.env.MOON_SCREENSHOT_DIR,name+'.png'),Buffer.from(shot.data,'base64'));
  }
}
async function checkSite() {
  const port = await until(async () => {
    try {return (await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0];}
    catch (error) {if (error.code !== 'ENOENT') throw error;}
  }, 'Chrome debugging endpoint');
  const pages = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
  socket = new WebSocket(pages.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve,reject) => {socket.onopen = resolve; socket.onerror = reject;});
  socket.onmessage = ({data}) => {
    const message = JSON.parse(data);
    if (waiting.has(message.id)) {waiting.get(message.id)(message); waiting.delete(message.id);}
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.text);
    if (message.method === 'Network.responseReceived') {
      const {url,status} = message.params.response;
      if (url.startsWith(base.href) && status >= 400) errors.push(status + ' ' + url);
    }
  };
  await Promise.all(['Runtime.enable','Page.enable','Network.enable'].map(method => command(method)));
  if (process.env.MOON_SCREENSHOT_DIR) await mkdir(process.env.MOON_SCREENSHOT_DIR,{recursive:true});
  await metrics(1280,800);
  await visit('');
  await until(() => run(`document.querySelector('.frame img')?.naturalWidth > 0 &&
    [...document.querySelectorAll('video')].map(v=>v.duration).join(',') === '30,100,300'`), 'hero and three playable films');
  if (process.env.MOON_SITE_SCREENSHOT) {
    const shot = await command('Page.captureScreenshot');
    await writeFile(process.env.MOON_SITE_SCREENSHOT,Buffer.from(shot.data,'base64'));
  }
  await checkReadingPage('home','The Moon,layer by layer.');
  await followLink('a[href="knowledge/index.html"]','knowledge/index.html');
  await checkReadingPage('knowledge','Explore the evidence');
  const knowledge = await run(`(async () => {
    const manifest = await (await fetch('manifest.json')).json();
    const graph = await (await fetch('graph.jsonld')).json();
    return {snapshot:manifest.snapshot_id,claims:manifest.counts.claims,
      entities:manifest.counts.entities,graphClaims:graph['@graph'].filter(node=>node['@type']==='Claim').length};
  })()`);
  assert.equal(knowledge.claims,21);
  assert.equal(knowledge.entities,6);
  assert.equal(knowledge.graphClaims,knowledge.claims);
  assert(knowledge.snapshot.startsWith('sha256:'));
  await followLink('a[href="entities/apollo11-flag.html"]','knowledge/entities/apollo11-flag.html');
  await checkReadingPage('knowledge-flag','Apollo 11 flag');
  const flagEvidence = await run(`(async () => {
    const entity = await (await fetch('apollo11-flag.json')).json();
    const claim = entity.claims.find(row=>row.id==='a11-flag-pose-unresolved');
    return {snapshot:entity.snapshot_id,uncertainty:claim.uncertainty.status,
      limitations:claim.limitations.length,evidence:claim.evidence.length,
      visible:document.getElementById(claim.id).textContent.includes(claim.statement)};
  })()`);
  assert.equal(flagEvidence.snapshot,knowledge.snapshot);
  assert.equal(flagEvidence.uncertainty,'unknown');
  assert(flagEvidence.limitations>0 && flagEvidence.evidence>0 && flagEvidence.visible);
  await followLink('header nav a[href="../../index.html"]','index.html');
  await followLink('header nav a[href="docs/model-guide.html"]','docs/model-guide.html');
  await checkReadingPage('model-guide','How Moon Twin works');
  await followLink('header nav a[href="apollo11.html"]','docs/apollo11.html');
  await checkReadingPage('apollo11','Begin at Tranquility Base');
  if (visitorOnly) {
    const transcripts = await checkTourTranscripts();
    assert.deepEqual(errors, []);
    console.log('Verified visitor-only UI: homepage, scientific and Apollo 11 guides, desktop/mobile navigation and all 6 snapshot notices; '+
      transcripts.length+' transcripts ('+transcripts.join(', ')+') with English captions, seeking and current-guide backlinks. WebGL/3D not exercised.');
    return;
  }
  await followLink('a[href="apollo11-equipment.html"]','docs/apollo11-equipment.html');
  await checkReadingPage('apollo11-equipment','What remained at Tranquility Base');
  await followLink('a[href="apollo11-engineering.html"]','docs/apollo11-engineering.html');
  await checkReadingPage('apollo11-engineering','From engineering archives to Apollo 11 models');
  await followLink('a[href="apollo11-photographic.html"]','docs/apollo11-photographic.html');
  await until(() => run("document.querySelector('.photo-workbench')?.dataset.photoStatus==='ready' && window.__photoBenchmark?.caseId==='B008'"), 'retained photographic diagnostic');
  const photo=await run(`(async()=>{
    const suite=await (await fetch('../benchmarks/results/2026-12-12-apollo11-photo.json')).json();
    const result=suite.cases.find(row=>row.case_id==='B008');
    const image=new Image();image.src=new URL(document.querySelector('#photo-scan').getAttribute('href'),location.href);await image.decode();
    return {caseId:result.case_id,measured:result.checks.measured_count,expected:result.checks.expected_count,
      missing:result.checks.missing_ids,rms:result.checks.rms_px,physicalStatus:result.status,sourceHash:result.source_image.sha256,
      controls:result.calibration.rows.length,measuredIds:result.checks.rows.filter(row=>row.status==='measured').map(row=>row.id),
      imageSize:[image.naturalWidth,image.naturalHeight]};
  })()`);
  const {controls:photoControlCount,measuredIds:photoMeasuredIds,imageSize:photoImageSize,...photoState}=photo;
  assert.deepEqual(await run('window.__photoBenchmark'),photoState,'the page must display the retained diagnostic, not refit it');
  assert.equal(photo.physicalStatus,'indeterminate');
  assert.equal(photo.expected,16);
  assert(photo.measured>0 && photo.measured<=photo.expected);
  assert(Number.isFinite(photo.rms));
  assert.equal(photo.missing.length,photo.expected-photo.measured);
  assert.equal(photoControlCount,4);
  assert.deepEqual(photoImageSize,[4400,4600]);
  assert.equal(photo.sourceHash,'db879b485c96b063d58ff412f14aaf776734bdaaaa76aedd5c45150df028520e');
  assert.equal(await run("document.querySelectorAll('#photo-control-points rect').length"),4);
  assert.equal(await run("document.querySelectorAll('#photo-observed-points circle').length"),photo.measured);
  assert.equal(await run("document.querySelectorAll('#photo-model-points path').length"),16);
  assert.equal(await run("document.querySelectorAll('#photo-residual-lines line').length"),photo.measured);
  assert.equal(await run("document.querySelectorAll('#photo-grid-points circle').length"),100);
  assert.equal(await run("document.querySelector('#photo-residual-table').children.length"),16);
  assert(await run("document.querySelector('.photo-badge').textContent.toLowerCase().includes('indeterminate')"));
  assert(await run(`document.querySelector('#photo-metrics').textContent.includes(${JSON.stringify(photo.rms.toFixed(2)+' px')})`));
  await checkReadingPage('apollo11-photographic','Checking the reflector against a photograph');
  for(const [control,layer] of [['#photo-observed','#photo-observed-points'],['#photo-predicted','#photo-model-points'],
    ['#photo-residuals','#photo-residual-lines'],['#photo-grid','#photo-grid-points']]) {
    const original=await run(`document.querySelector(${JSON.stringify(control)}).checked`);
    for(const expected of [!original,original]) {
      await run(`document.querySelector(${JSON.stringify(control)}).click()`);
      assert.equal(await run(`getComputedStyle(document.querySelector(${JSON.stringify(layer)})).display!=='none'`),expected,
        control+' controls its visible photographic overlay');
    }
  }
  for(const expected of [false,true]) {
    await run("document.querySelector('#photo-contrast').click()");
    assert.equal(await run("document.querySelector('#photo-scan').hasAttribute('filter')"),expected);
  }
  const photoDetailView=await run("document.querySelector('#photo-overlay').getAttribute('viewBox')");
  await run("document.querySelector('#photo-full').click()");
  assert.deepEqual(await run("document.querySelector('#photo-overlay').getAttribute('viewBox').split(' ').map(Number)"),[-.5,-.5,4400,4600]);
  await run("document.querySelector('#photo-full').click()");
  assert.equal(await run("document.querySelector('#photo-full').getAttribute('aria-pressed')"),'false');
  assert.equal(await run("document.querySelector('#photo-overlay').getAttribute('viewBox')"),photoDetailView);
  await run(`{const select=document.querySelector('#photo-feature');select.value=${JSON.stringify(photoMeasuredIds[0])};select.dispatchEvent(new Event('change'));}`);
  assert.equal(await run("document.querySelectorAll('#photo-selected circle').length"),1);
  assert(await run(`document.querySelector('#photo-feature-detail').textContent.includes(${JSON.stringify(photoMeasuredIds[0]+': observed')})`));
  if(photo.missing.length) {
    await run(`{const select=document.querySelector('#photo-feature');select.value=${JSON.stringify(photo.missing[0])};select.dispatchEvent(new Event('change'));}`);
    assert(await run("document.querySelector('#photo-feature-detail').textContent.includes('missing observation')"),
      'a model projection of an unmeasured feature must not become an observed image point');
  }
  await run("{const select=document.querySelector('#photo-feature');select.value='';select.dispatchEvent(new Event('change'));}");
  assert.equal(await run("document.querySelectorAll('#photo-selected circle').length"),0);
  await followLink('header nav a[href="apollo11.html"]','docs/apollo11.html');
  await followLink('a[href="apollo11-site.html"]','docs/apollo11-site.html');
  await until(() => run("document.querySelector('#equipment-rows')?.children.length===8 && !document.querySelector('.plan-workspace').hidden"), 'mapped Apollo 11 plan');
  assert.equal(await run("document.querySelector('#plan-status').textContent"),
    '8 equipment locations · 453 mapped route segments · 86 photograph stations');
  assert.equal(await run("document.querySelectorAll('#equipment-rows tr').length"),8);
  assert.equal(await run("document.querySelectorAll('#photo-rows tr').length"),86);
  assert.equal(await run("document.querySelectorAll('#site-plan [data-route] polyline').length"),453);
  await checkReadingPage('apollo11-site','A place for each piece of evidence');
  for (const [control,layer] of [['#route-cdr','[data-route=CDR]'],['#route-lmp','[data-route=LMP]'],
    ['#photo-stations','[data-layer=photos]'],['#reference-image','#site-plan image']]) {
    const original = await run(`document.querySelector(${JSON.stringify(control)}).checked`);
    for (const expected of [!original,original]) {
      await run(`document.querySelector(${JSON.stringify(control)}).click()`);
      assert.equal(await run(`getComputedStyle(document.querySelector(${JSON.stringify(layer)})).display!=='none'`),
        expected,control+' changes its visible reference layer');
    }
  }
  await run("document.querySelector('#equipment-rows tr[data-feature=lrrr] button').click()");
  assert.equal(await run("document.querySelector('#site-plan').dataset.selectedFeature"),'lrrr');
  assert.equal(new URL(await run("document.querySelector('#feature-explore').href")).searchParams.get('feature'),'lrrr');
  await followLink('#feature-explore','surface.html');
  await until(() => run("!!document.querySelector('#status[hidden]') && document.querySelector('#space').dataset.referenceFeature==='lrrr'"), 'mapped LRRR annotation in the explorer');
  assert.equal(await run("document.querySelector('#site-feature').value"),'lrrr');
  await assertEquipment(['lrrr','psep','tv-camera'],'unresolved');
  for (const id of ['psep','','lrrr']) {
    await run(`{const select=document.querySelector('#site-feature');select.value=${JSON.stringify(id)};select.dispatchEvent(new Event('change'));}`);
    assert.deepEqual(await run(`({selected:document.querySelector('#site-feature').value,
      rendered:document.querySelector('#space').dataset.referenceFeature,
      linked:new URL(location.href).searchParams.get('feature')})`),
      {selected:id,rendered:id,linked:id || null},'reference selection and clearing must keep shareable URLs current');
  }
  await run("document.querySelector('[data-site=eagle]').click()");
  assert.equal(await run("new URL(location.href).searchParams.has('feature')"),false,'a standard viewpoint clears the mapped feature URL');
  assert.equal(await run("document.querySelector('#space').dataset.referenceFeature"),'');
  await run("{const select=document.querySelector('#site-feature');select.value='lrrr';select.dispatchEvent(new Event('change'));}");
  assert(await run("document.querySelector('#reference-status').textContent.includes('Historical presence recorded')"));
  await setTime('1969-07-21T04:00:00');
  await assertEquipment([],'unresolved');
  assert.equal(await run("document.querySelector('#space').dataset.referenceFeature"),'lrrr');
  assert(await run("document.querySelector('#reference-status').textContent.includes('Deployment time unresolved')"),
    'mapped location must not turn an unresolved EVA deployment into a historical presence claim');
  await setTime('1969-07-20T20:17:39');
  await assertEquipment([],'absent');
  assert(await run("document.querySelector('#reference-status').textContent.includes('Not deployed here')"));

  // The mapped point remains available during an unknown deployment interval.
  // Its physical reconstruction appears only once deployment is established.
  await metrics(1040,700);
  // Keep the selected instrument viewpoint but remove the annotation so a
  // changing cyan mast cannot stand in for rendered equipment in this check.
  await selectReference('');
  await setTime('1969-07-21T05:11:12');
  await assertEquipment([],'unresolved');
  const undeployedInstrumentView=await landerImage();
  await setTime('1969-07-21T05:11:13');
  await assertEquipment(['flag','lrrr','psep','tv-camera'],'standing');
  assert.notEqual(await landerImage(),undeployedInstrumentView,'the known-deployed instrument must affect rendered pixels');
  await setTime('1969-07-21T05:11:12');
  await assertEquipment([],'unresolved');
  assert.equal(await landerImage(),undeployedInstrumentView,'rewind removes future equipment and restores its shadows');
  await setTime('1969-07-21T06:00:00');
  for(const id of ['tv-camera','lrrr','psep','flag']) {
    await selectReference(id);
    assert.equal(await run("document.querySelector('#space').dataset.referenceFeature"),id);
    await assertEquipment(['flag','lrrr','psep','tv-camera'],'standing');
    await retainScene('equipment-'+id+'-desktop');
  }
  await metrics(390,844,true);
  await selectReference('psep');
  assert(await run('document.documentElement.scrollWidth <= innerWidth'),'mobile equipment view overflows');
  await retainScene('equipment-psep-mobile');
  await metrics(1040,700);

  // Missing geometry evidence must not silently fall back to a known-looking
  // equipment scene. The independently loaded mapped location remains useful.
  await command('Network.setBlockedURLs',{urls:['*data/models/apollo11-equipment/manifest.json']});
  await visit('surface.html?mode=replay&time=1969-07-21T06:00:00Z&feature=psep');
  await until(() => run("!!document.querySelector('#status[hidden]') && document.querySelector('#space').dataset.equipmentAvailability==='unavailable'"), 'visible equipment-evidence outage');
  assert.equal(await run("document.querySelector('#space').dataset.equipmentVisible"),'');
  assert.equal(await run("document.querySelector('#space').dataset.referenceFeature"),'psep');
  assert(await run("document.querySelector('#equipment-status').textContent.toLowerCase().includes('unavailable')"));
  await command('Network.setBlockedURLs',{urls:[]});

  await visit('docs/apollo11-site.html');
  await followLink('header a[href="../index.html"]','index.html');
  await checkTourTranscripts();
  await metrics(1040,700);

  await visit('surface.html?time=1969-07-20T20:17:39Z');
  await until(() => run("!!document.querySelector('#status[hidden]')"), 'rendered surface');
  const label = () => run("document.querySelector('[data-site=eagle] span').textContent");
  const geometry = () => run("document.querySelector('#space').dataset.eagleGeometry");
  assert.equal(await label(), 'Future Eagle landing site');
  assert.equal(await geometry(), 'absent');
  const before = await landerImage();
  await setTime('1969-07-20T20:17:40');
  assert.equal(await label(), 'Eagle landed');
  assert.equal(await geometry(), 'landed');
  assert.notEqual(await landerImage(), before, 'stage must change rendered pixels');
  await setTime('1969-07-20T20:17:39');
  assert.equal(await label(), 'Future Eagle landing site');
  assert.equal(await geometry(), 'absent');
  assert.equal(await landerImage(), before, 'rewinding restores the same surface and shadows');

  assert.equal(await run("document.querySelector('[data-evidence-mode]').value"),'replay');
  assert.equal(await run("document.querySelector('#orbital-imagery').checked"),false);
  await run("document.querySelector('#scuff').click()");
  assert.equal(await run("document.querySelector('[data-evidence-mode]').value"),'sandbox');
  assert.equal(await run("document.querySelector('#print-count').textContent"),'1 print');
  await run("{const mode=document.querySelector('[data-evidence-mode]'); mode.value='replay'; mode.dispatchEvent(new Event('change'));}");
  assert.equal(await run("document.querySelector('#print-count').textContent"),'Sandbox inactive');
  assert.equal(await run("document.querySelector('#footfall').hidden"),true);

  // The URL retains millisecond epochs. The visible UTC input intentionally
  // accepts whole seconds, so check exact boundaries by entry and cross them
  // in both directions through the unmodified visitor controls.
  await visit('surface.html?mode=replay&time=1969-07-21T17:54:00.789Z');
  await until(() => run("!!document.querySelector('#status[hidden]') && document.querySelector('#space').dataset.eagleGeometry==='landed'"), 'attached Eagle immediately before ascent');
  await assertEquipment(['flag','lrrr','psep','tv-camera'],'standing');
  assert.equal(await label(), 'Eagle landed');
  assert.equal(await run("new URL(location.href).searchParams.get('time')"),'1969-07-21T17:54:00.789Z');
  await retainScene('eagle-landed');
  const exactLanded = await landerImage();
  await visit('surface.html?mode=replay&time=1969-07-21T17:54:00.790Z');
  await until(() => run("!!document.querySelector('#status[hidden]') && document.querySelector('#space').dataset.eagleGeometry==='descent'"), 'descent stage at the adopted ascent boundary');
  await assertEquipment(['lrrr','psep','tv-camera'],'unresolved');
  assert.equal(await label(), 'Eagle descent stage');
  assert.equal(await run("new URL(location.href).searchParams.get('time')"),'1969-07-21T17:54:00.790Z');
  await retainScene('eagle-descent');
  assert.notEqual(await landerImage(), exactLanded, 'ascent boundary must change rendered hardware, beyond its state label');
  await setTime('1969-07-21T17:54:00');
  await assertEquipment(['flag','lrrr','psep','tv-camera'],'standing');
  assert.equal(await geometry(), 'landed');
  assert.equal(await label(), 'Eagle landed');
  const attached = await landerImage();
  await setTime('1969-07-21T17:54:01');
  await assertEquipment(['lrrr','psep','tv-camera'],'unresolved');
  assert.equal(await geometry(), 'descent');
  assert.equal(await label(), 'Eagle descent stage');
  assert.notEqual(await landerImage(), attached, 'ascent departure must change hardware and shadows without reloading');
  await setTime('1969-07-21T17:54:00');
  await assertEquipment(['flag','lrrr','psep','tv-camera'],'standing');
  assert.equal(await geometry(), 'landed');
  assert.equal(await label(), 'Eagle landed');
  assert.equal(await landerImage(), attached, 'rewinding ascent restores the attached model and its shadows');

  await setTime('2025-03-14T06:58:51');
  await until(()=>run("document.querySelector('[data-feed-status]').textContent.includes('Archived ARTEMIS')"),'matching historical observations');
  assert(await run("document.querySelector('[data-feed-values]').textContent.includes('ARTEMIS P1')"));
  assert(!await run("document.querySelector('[data-feed-values]').textContent.includes('SOLAR1')"));
  // A fresh epoch entry initializes display adaptation at its declared target.
  // Do not brighten the physical model or wait an arbitrary exposure delay just
  // to make the review artifact useful after the preceding daylight-to-night jump.
  const previousPage = await run('performance.timeOrigin');
  await visit('surface.html?time=2025-03-14T06:58:51Z');
  await until(() => run(`performance.timeOrigin !== ${previousPage} && !!document.querySelector('#status[hidden]') && document.querySelector('[data-feed-status]').textContent.includes('Archived ARTEMIS')`), 'reloaded historical scene');
  await metrics(1280,900);
  await run('new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))');
  await assertRenderedScene();
  if(process.env.MOON_EXPLORER_SCREENSHOT) {
    const shot=await command('Page.captureScreenshot');
    await writeFile(process.env.MOON_EXPLORER_SCREENSHOT,Buffer.from(shot.data,'base64'));
  }

  // Replay actual captured NOAA bytes through browser Fetch/CORS-facing code
  // without making CI depend on the operational service or today's solar wind.
  await run(`(async()=>{
    const nativeFetch=window.fetch.bind(window);
    const manifestURL=new URL('data/environment/live/manifest.json',location.href);
    const manifest=await (await nativeFetch(manifestURL)).json();
    const bodies=new Map();
    for(const input of manifest.inputs) {
      const response=await nativeFetch(new URL(input.raw_path,manifestURL));
      bodies.set(input.url,await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).text());
    }
    window.testClock=Date.parse(manifest.coverage.end)+60000;
    Date.now=()=>window.testClock;
    window.failObservationFetch=false;
    window.fetch=(url,options)=>{
      if(bodies.has(String(url))) {
        if(window.failObservationFetch) return Promise.reject(new TypeError('Fixture outage'));
        return Promise.resolve(new Response(bodies.get(String(url)),{headers:{'content-type':'application/json'}}));
      }
      return nativeFetch(url,options);
    };
    const create=URL.createObjectURL.bind(URL);
    URL.createObjectURL=blob=>{if(blob.type==='application/json') window.exportedEvidence=blob;return create(blob);};
    const mode=document.querySelector('[data-evidence-mode]');mode.value='now';mode.dispatchEvent(new Event('change'));
  })()`);
  await until(()=>run("document.querySelector('[data-feed-export]').textContent==='Download evidence'"),'validated current observation capture');
  assert(await run("document.querySelector('[data-feed-status]').textContent.includes('Upstream observations')"));
  await run("document.querySelector('[data-feed-export]').click()");
  assert(await run(`(async()=>{
    const bundle=JSON.parse(await exportedEvidence.text());
    const digest=async text=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))].map(v=>v.toString(16).padStart(2,'0')).join('');
    for(const input of bundle.raw_inputs) if(await digest(input.text)!==input.sha256) return false;
    return await digest(bundle.transform_source.text)===bundle.manifest.transform.sha256;
  })()`),'download must preserve exact inputs and executing adapter');

  // Back/forward cache must resume Now and its refresh/age timer.
  await run("window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));window.testClock+=120000;window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));");
  assert.equal(await run("document.querySelector('[data-evidence-mode]').value"),'now');
  assert.equal(await run("Date.parse(document.querySelector('[data-date]').value+'Z')"),await run('Date.now()'));
  await run('window.failObservationFetch=true;window.testClock+=61000');
  await until(()=>run("Date.parse(document.querySelector('[data-date]').value+'Z')===Date.now()"),'scene UTC after mocked clock advance');
  await until(()=>run("!document.querySelector('[data-feed-refresh]').disabled"),'resumed observation refresh timer');
  await run("document.querySelector('[data-feed-refresh]').click()");
  await until(()=>run("document.querySelector('[data-feed-status]').textContent.includes('refresh failed')"),'visible outage with retained observation');
  await until(()=>run("document.querySelector('[data-feed-values]').textContent.includes('SOLAR1')"),'retained source after failed refresh');
  await setTime('1969-07-20T20:17:39');
  assert.equal(await run("document.querySelector('[data-evidence-mode]').value"),'replay');
  assert(!await run("document.querySelector('[data-feed-values]').textContent.includes('SOLAR1')"));
  const atlas = await run("document.querySelector('.atlas-link').href");
  assert.equal(new URL(atlas).searchParams.get('time'), '1969-07-20T20:17:39.000Z');
  await visit(atlas);
  await until(() => run("!!document.querySelector('#atlas-settings:not([hidden])')"), 'sky atlas');
  assert.deepEqual(errors, []);
  console.log('Verified welcome and guides, desktop/mobile navigation and disclosures, all 6 snapshot notices, all 3 transcripts with caption loading/seeking and current-guide links, mapped site layers and reference navigation, instrument views and deployment/flag geometry boundaries, films, WebGL touchdown/ascent/rewind, unresolved equipment deployment, Sandbox isolation, dated observations, raw evidence export, Now resume, outage preservation and atlas UTC/mode handoff.');
}
try {
  await checkSite();
} finally {
  socket?.close();
  if (chrome.exitCode === null) {
    const stopped = new Promise(resolve => chrome.once('exit', resolve));
    chrome.kill();
    await Promise.race([stopped, delay(2500)]);
  }
  await rm(profile, {recursive:true, force:true, maxRetries:3, retryDelay:200});
}
