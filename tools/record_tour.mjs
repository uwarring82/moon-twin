// Run against a local checkout served over loopback. No external browser automation dependencies.
import {spawn} from 'node:child_process';
import {open, mkdtemp, writeFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';

const stills=process.argv.includes('--stills');
const [id, workdir, base='http://127.0.0.1:8000'] = process.argv.slice(2).filter(arg=>arg!=='--stills');
const posters={'first-steps':15, eclipse:28, fieldwork:7};
if (!Object.hasOwn(posters,id) || !workdir) throw Error('Usage: node tools/record_tour.mjs TOUR TEMP_DIR [SERVER_URL]');
if (!['127.0.0.1','localhost','[::1]'].includes(new URL(base).hostname)) throw Error('Use a loopback server');
const profile=await mkdtemp(join(tmpdir(),'moon-tour-chrome-'));
const executable=process.env.CHROME_BIN || (process.platform==='darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'chromium');
const chrome=spawn(executable,['--headless','--disable-background-networking','--disable-sync','--no-default-browser-check',
  '--no-first-run','--disable-extensions','--remote-debugging-pipe','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[]),
  '--user-data-dir='+profile,'about:blank'],{stdio:['ignore','ignore','pipe','pipe','pipe']});
chrome.stderr.resume();
const pending=new Map();
let buffer='',sequence=0,sessionId;
function abort(error) {for (const {reject} of pending.values()) reject(error);pending.clear();}
chrome.on('error',abort);
chrome.on('exit',code=>abort(new Error('Chrome exited '+code)));
chrome.stdio[4].setEncoding('utf8');
chrome.stdio[4].on('data',data=>{
  const messages=(buffer+data).split('\0'); buffer=messages.pop();
  for(const message of messages){
    const reply=JSON.parse(message), waiter=pending.get(reply.id);
    if(!waiter) continue;
    pending.delete(reply.id);
    if(reply.error) waiter.reject(new Error(reply.error.message)); else waiter.resolve(reply.result);
  }
});
function call(method,params={}){
  return new Promise((resolve,reject)=>{
    const id=++sequence;
    pending.set(id,{resolve,reject});chrome.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0');
  });
}
async function evaluate(expression){
  const reply=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(reply.exceptionDetails) throw Error(reply.exceptionDetails.exception?.description || reply.exceptionDetails.text);
  return reply.result.value;
}
const visual=stills ? null : await open(join(workdir,id+'.h264'),'w');
try {
  const target=await call('Target.createTarget',{url:'about:blank'});
  sessionId=(await call('Target.attachToTarget',{targetId:target.targetId,flatten:true})).sessionId;
  await call('Page.navigate',{url:new URL('/tools/tour-frame.html',base).href});
  let loaded=false;
  for(let i=0;i<240&&!loaded;i++){await delay(250);loaded=await evaluate('Boolean(window.ready)');}
  if(!loaded) throw Error('Capture page failed to initialize');
  const {fps,duration}=await evaluate(`(async()=>{window.tourCamera=await window.ready;return tourCamera.begin(${JSON.stringify(id)});})()`);
  if(stills) {
    const shots=[[id,posters[id]]];
    if(id==='eclipse') shots.push(['tranquility-base',6]);
    for(const [name,time] of shots) {
      const image=await evaluate(`tourCamera.still(${time*fps},${name==='eclipse'})`);
      await writeFile(new URL('../tours/'+name+'.webp',import.meta.url),Buffer.from(image,'base64'));
    }
  } else {
    for(let frame=0;frame<duration*fps;frame+=24){
      const payload=await evaluate(`tourCamera.frames(${frame},24)`);
      await visual.writeFile(Buffer.from(payload,'base64'));
      if((frame/fps+1)%10===0) console.log(`${id} ${frame/fps+1} / ${duration} s`);
    }
  }
} finally {
  await visual?.close();
  await call('Browser.close').catch(()=>chrome.kill());
  await rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:200}).catch(()=>{});
}
