// Smoke-test the actual entry points under either localhost or the published Pages prefix.
// Node 22+, Chrome and a running static server are sufficient.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdir, mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';

const base = new URL(process.argv[2] || 'http://127.0.0.1:8000/');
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
async function checkReadingPage(name, heading) {
  assert.equal(await run("document.querySelector('main h1')?.textContent"),heading);
  await run(`(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map(image => image.decode()));
  })()`);
  // Human reading paths must not silently open unrendered Markdown on Pages.
  assert(await run(`[...document.querySelectorAll('main a, header a')].every(a =>
    a.origin !== location.origin || !a.pathname.endsWith('.md'))`), name+' links to raw Markdown');
  for (const [view,width,height,mobile] of [['desktop',1280,900,false],['mobile',390,844,true]]) {
    await metrics(width,height,mobile);
    await run('scrollTo(0,0); new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))');
    assert(await run('document.documentElement.scrollWidth <= innerWidth'),name+' '+view+' overflows');
    assert(await run(`[...document.querySelectorAll('.table-scroll')].every(table =>
      table.scrollWidth <= table.clientWidth)`),name+' '+view+' evidence table hides columns');
    assert(await run(`(() => {
      const links=[...document.querySelectorAll('header nav a')];
      const rects=links.map(a=>a.getBoundingClientRect());
      return links.length>0 && rects.every(r=>r.width>0 && r.height>0 && r.left>=0 && r.right<=innerWidth && r.top>=0 && r.bottom<=innerHeight)
        && rects.every((a,i)=>rects.slice(i+1).every(b=>a.right<=b.left || b.right<=a.left || a.bottom<=b.top || b.bottom<=a.top));
    })()`),name+' '+view+' navigation is clipped or overlapping');
    if (await run("!!document.querySelector('details.technical')")) {
      await run("document.querySelector('details.technical summary').click()");
      assert(await run("document.querySelector('details.technical').open"),name+' technical detail must open');
      await run("document.querySelector('details.technical summary').click()");
    }
    if (process.env.MOON_SCREENSHOT_DIR) {
      const {cssContentSize: size}=await command('Page.getLayoutMetrics');
      const shot=await command('Page.captureScreenshot',{captureBeyondViewport:true,
        clip:{x:0,y:0,width:Math.ceil(size.width),height:Math.ceil(size.height),scale:1}});
      await writeFile(join(process.env.MOON_SCREENSHOT_DIR,name+'-'+view+'.png'),Buffer.from(shot.data,'base64'));
    }
  }
}
async function setTime(utc) {
  await run(`{ const input = document.querySelector('[data-date]'); input.value = ${JSON.stringify(utc)};
    input.dispatchEvent(new Event('change')); }`);
  await run('new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))');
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
try {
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
  await followLink('header nav a[href="docs/model-guide.html"]','docs/model-guide.html');
  await checkReadingPage('model-guide','How Moon Twin works');
  await followLink('header nav a[href="apollo11.html"]','docs/apollo11.html');
  await checkReadingPage('apollo11','Begin at Tranquility Base');
  await followLink('header nav a[href="../index.html"]','index.html');
  await metrics(1040,700);
  await visit('tours/eclipse.html');
  await until(() => run("document.querySelector('video')?.readyState >= 1"), 'eclipse player');
  await run("document.querySelector('video').muted = true; document.querySelector('[data-start=\"35\"]').click()");
  await until(() => run('document.querySelector("video").currentTime >= 35 && !document.querySelector("video").paused'), 'transcript seeking');

  await visit('surface.html?time=1969-07-20T20:17:39Z');
  await until(() => run("!!document.querySelector('#status[hidden]')"), 'rendered surface');
  const label = () => run("document.querySelector('[data-site=eagle] span').textContent");
  assert.equal(await label(), 'Future Eagle landing site');
  const before = await landerImage();
  await setTime('1969-07-20T20:17:40');
  assert.equal(await label(), 'Eagle descent stage');
  assert.notEqual(await landerImage(), before, 'stage must change rendered pixels');
  await setTime('1969-07-20T20:17:39');
  assert.equal(await label(), 'Future Eagle landing site');
  assert.equal(await landerImage(), before, 'rewinding restores the same surface and shadows');

  assert.equal(await run("document.querySelector('[data-evidence-mode]').value"),'replay');
  assert.equal(await run("document.querySelector('#orbital-imagery').checked"),false);
  await run("document.querySelector('#scuff').click()");
  assert.equal(await run("document.querySelector('[data-evidence-mode]').value"),'sandbox');
  assert.equal(await run("document.querySelector('#print-count').textContent"),'1 print');
  await run("{const mode=document.querySelector('[data-evidence-mode]'); mode.value='replay'; mode.dispatchEvent(new Event('change'));}");
  assert.equal(await run("document.querySelector('#print-count').textContent"),'Sandbox inactive');
  assert.equal(await run("document.querySelector('#footfall').hidden"),true);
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
  console.log('Verified welcome and guides, desktop/mobile navigation and disclosures, films, WebGL history/rewind, Sandbox isolation, dated observations, raw evidence export, Now resume, outage preservation and atlas UTC/mode handoff.');
} finally {
  socket?.close();
  if (chrome.exitCode === null) {
    const stopped = new Promise(resolve => chrome.once('exit', resolve));
    chrome.kill();
    await Promise.race([stopped, delay(2500)]);
  }
  await rm(profile, {recursive:true, force:true, maxRetries:3, retryDelay:200});
}
