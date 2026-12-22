// Use the same browser session as the Pages smoke suite, before visiting home.
import assert from 'node:assert/strict';

export async function checkGlobe({command,metrics,run,until,visit,visitorOnly}){
  await metrics(390,844,true);
  await visit('', 'globe.html');
  const controls="document.querySelector('#entrance').classList.contains('controls-visible')";
  const labels="[...document.querySelectorAll('#reliefNames span')].filter(s=>getComputedStyle(s).visibility==='visible').length";
  await until(()=>run(`document.querySelector('#clock').dateTime && document.querySelectorAll('#sites li button').length===4 &&
    document.querySelectorAll('#reliefNames span').length===72 &&
    (document.querySelector('.gpu')?.width===390 || document.querySelector('#moon').width===390)`),'live lunar globe');
  if(!visitorOnly)assert.equal(await run("!!document.querySelector('.gpu')"),true,'WebGL globe shader failed');
  assert.equal(await run(controls),false);
  assert.equal(await run(labels),0);
  assert.equal(await run("document.querySelector('#error').hidden"),true);
  const hint="!document.querySelector('#firstHint').hidden && getComputedStyle(document.querySelector('#firstHint')).display!=='none'";
  assert.equal(await run(hint),true,'first draw should reveal the hint');
  assert.equal(await run("getComputedStyle(document.querySelector('#firstHint')).pointerEvents"),'none');
  assert.equal(await run("document.querySelector('#firstHint').getBoundingClientRect().top>document.querySelector('#clock').getBoundingClientRect().bottom"),true);
  const touch=(type,...xs)=>command('Input.dispatchTouchEvent',{
    type,touchPoints:xs.map((x,id)=>({x,y:422,id:id+1}))});
  await touch('touchStart',163,227);
  assert.equal(await run(hint),false,'pointer down dismisses hint before a tap resolves');
  await touch('touchMove',98,292);
  await touch('touchMove',72,318);
  await touch('touchEnd');
  await until(()=>run(labels),'zoomed-in IAU names');
  assert.ok((await run(labels))<=2);
  assert.equal(await run(controls),false);
  await touch('touchStart',195);
  await touch('touchEnd');
  await until(()=>run(controls),'tap to reveal controls');
  await run("document.querySelector('#explorer').click()");
  assert.equal(await run("document.querySelector('#sites').open"),true);
  await run("document.querySelector('#sites li:nth-child(2) button').click()");
  await until(()=>run("!document.querySelector('#sites').open && "+controls),'centre on Chang’e 4');
  await run("document.querySelector('#info').click()");
  await until(()=>run("document.querySelector('#centre').textContent.includes('177.59')"),'far side landing site longitude');
  await run("document.querySelector('#details').close(); document.querySelector('#reset').click()");
  await until(()=>run("document.querySelector('#minus').disabled && !("+labels+")"),'reset to Earth-facing Moon');
  await until(()=>run('!('+controls+')'),'temporary controls to fade',8000);
  assert.equal(await run(hint),false,'hint must not return with hidden controls');
  await visit('', 'globe.html');
  await until(()=>run(hint),'fresh hint');
  await until(()=>run('!('+hint+')'),'eight second hint expiry',10000);
  await visit('', 'globe.html');
  await until(()=>run(hint),'fresh keyboard hint');
  await command('Input.dispatchKeyEvent',{type:'keyDown',key:'Shift',code:'ShiftLeft',windowsVirtualKeyCode:16});
  await command('Input.dispatchKeyEvent',{type:'keyUp',key:'Shift',code:'ShiftLeft',windowsVirtualKeyCode:16});
  assert.equal(await run(hint),false,'any key dismisses the hint');
  await command('Network.enable');
  try{
    for(const path of ['entrance.mjs','language.mjs']){
      await command('Network.setBlockedURLs',{urls:['*/globe/'+path]});
      await visit('', 'globe.html');
      await until(()=>run("!document.querySelector('#error').hidden"),'module failure fallback');
      assert.equal(await run("document.querySelector('#error span').textContent"),'The Moon could not be displayed.');
      assert.equal(await run(hint),false);
    }
  }finally{
    await command('Network.setBlockedURLs',{urls:[]});
  }
  console.log('Verified lunar entry, touch pinch, sparse names, site centring, reset and timeout.');
}
