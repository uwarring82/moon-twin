// Smoke-test the actual entry points under either localhost or the published Pages prefix.
// Node 22+, Chrome and a running static server are sufficient.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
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
  await command('Page.navigate', {url:url.href});
  await until(() => run(`location.pathname === ${JSON.stringify(url.pathname)} && document.readyState !== 'loading'`), url.pathname);
}
const metrics = (width,height) => command('Emulation.setDeviceMetricsOverride', {width,height,deviceScaleFactor:1,mobile:false});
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
  await metrics(1280,800);
  await visit('');
  await until(() => run(`document.querySelector('.frame img')?.naturalWidth > 0 &&
    [...document.querySelectorAll('video')].map(v=>v.duration).join(',') === '30,100,300'`), 'hero and three playable films');
  if (process.env.MOON_SITE_SCREENSHOT) {
    const shot = await command('Page.captureScreenshot');
    await writeFile(process.env.MOON_SITE_SCREENSHOT,Buffer.from(shot.data,'base64'));
  }
  await metrics(390,844);
  assert(await run('document.documentElement.scrollWidth <= innerWidth'), 'mobile page overflows');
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
  const atlas = await run("document.querySelector('.atlas-link').href");
  assert.equal(new URL(atlas).searchParams.get('time'), '1969-07-20T20:17:39.000Z');
  await visit(atlas);
  await until(() => run("!!document.querySelector('#atlas-settings:not([hidden])')"), 'sky atlas');
  assert.deepEqual(errors, []);
  console.log('Verified films, transcript seeking, mobile layout, WebGL touchdown/rewind and atlas UTC handoff.');
} finally {
  socket?.close();
  if (chrome.exitCode === null) {
    const stopped = new Promise(resolve => chrome.once('exit', resolve));
    chrome.kill();
    await Promise.race([stopped, delay(2500)]);
  }
  await rm(profile, {recursive:true, force:true, maxRetries:3, retryDelay:200});
}
