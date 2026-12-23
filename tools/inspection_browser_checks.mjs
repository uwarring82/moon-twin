// Exercise the actual in-explorer reference viewer. It must not turn a model
// inspection into a claim about its historical presence, location or pose.
import assert from 'node:assert/strict';

export async function checkArtifactInspection({run,visit,until,metrics,command,
  retainScene,landerImage,pressEscape,assertEquipment}) {
  const settle=()=>run('new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))');
  const path='surface.html?mode=replay&time=1969-07-21T18:00:00Z&feature=lrrr';
  const ready=()=>until(()=>run("document.body.dataset.sceneState==='ready'"),'artifact inspection scene');
  const state=()=>run(`(() => {
    const data=document.querySelector('#space').dataset;
    return {readouts:['east','north','height'].map(id=>document.getElementById(id).textContent),
      time:document.querySelector('[data-date]').value,
      mode:document.querySelector('[data-evidence-mode]').value,
      feature:data.referenceFeature,eagle:data.eagleGeometry,
      equipment:data.equipmentVisible,flag:data.flagGeometry};
  })()`);
  const selected=async id=>{
    await until(()=>run(`document.querySelector('#space').dataset.inspectedArtifact===${JSON.stringify(id)}`),id+' inspector');
    await settle();
    assert.equal(await run("document.body.dataset.inspection"),'active');
    assert.equal(await run("document.querySelector('#artifact-select').value"),id);
    assert.equal(await run("new URL(location.href).searchParams.get('artifact')"),id);
    assert(await run("document.querySelector('#inspection-title').textContent.trim().length>0 && document.querySelector('#inspection-description').textContent.trim().length>0"),
      id+' requires a named model and its qualifications');
  };
  const choose=async id=>{
    await run(`{const select=document.querySelector('#artifact-select');select.value=${JSON.stringify(id)};
      select.dispatchEvent(new Event('change'));}`);
    await selected(id);
  };
  const click=async selector=>{
    await run(`document.querySelector(${JSON.stringify(selector)}).click()`);
    await settle();
  };
  const hasVisibleFocus=()=>run('!!document.activeElement?.checkVisibility()');
  const checkFit=async label=>{
    assert(await run(`(() => {
      const visible=node=>{
        const r=node.getBoundingClientRect();
        return node.checkVisibility() && r.width>0 && r.height>0 && r.left>=0 && r.right<=innerWidth
          && r.top>=0 && r.bottom<=innerHeight;
      };
      const canvas=document.querySelector('#space'), r=canvas.getBoundingClientRect();
      return document.documentElement.scrollWidth<=innerWidth && visible(canvas) && r.height>80
        && ['#artifact-select','#inspection-close','#inspection-zoom-in','#inspection-zoom-out']
          .every(selector=>visible(document.querySelector(selector)));
    })()`),label+' keeps the model and essential inspection controls in view');
  };

  await metrics(1040,700);
  await visit(path);
  await ready();
  await settle();
  const surfaceState=await state(),surfaceImage=await landerImage();
  await run("document.querySelector('#artifacts-open').focus();document.querySelector('#artifacts-open').click()");
  await selected('hasselblad');
  assert.match(await run("document.querySelector('#inspection-title').textContent"),/Hasselblad/i);
  assert(await run("document.querySelector('#inspection-visit').hidden"),
    'an unlocated Hasselblad must not acquire a visit-location action');
  assert.match(await run("document.querySelector('#inspection-status').textContent"),/schematic|illustrative|approximate/i);
  assert.deepEqual(await state(),surfaceState,'inspection preserves surface pose, UTC and physical history');

  const images=[];
  for(const id of ['hasselblad','tv-camera','lrrr','psep','flag','eagle-descent']) {
    await choose(id);
    assert.equal(await run("document.querySelector('#inspection-visit').hidden"),id==='hasselblad');
    await assertEquipment(['lrrr','psep','tv-camera'],'unresolved');
    await retainScene('inspection-'+id+'-desktop');
    images.push(await landerImage());
  }
  assert.equal(new Set(images).size,6,'all six choices render different models, beyond their HTML labels');
  assert.deepEqual(await state(),surfaceState,'reference flag and Eagle views do not overwrite historical surface state');

  await choose('hasselblad');
  await click('#inspection-reset');
  const initialImage=await landerImage();
  await click('[data-inspection-orbit="right"]');
  const rotatedImage=await landerImage();
  assert.notEqual(rotatedImage,initialImage,'orbit controls change rendered model pixels');
  await click('#inspection-zoom-in');
  assert.notEqual(await landerImage(),rotatedImage,'inspection zoom changes rendered model pixels');
  await click('#inspection-reset');
  assert.equal(await landerImage(),initialImage,'reset restores the same model framing and fixed display lighting');

  const drag=await run(`(() => {const r=document.querySelector('#space').getBoundingClientRect();
    return {x:r.x+r.width*.5,y:r.y+r.height*.5};})()`);
  await command('Input.dispatchMouseEvent',{type:'mousePressed',...drag,button:'left',clickCount:1});
  await command('Input.dispatchMouseEvent',{type:'mouseMoved',x:drag.x+65,y:drag.y+20,button:'left',buttons:1});
  await command('Input.dispatchMouseEvent',{type:'mouseReleased',x:drag.x+65,y:drag.y+20,button:'left',clickCount:1});
  await settle();
  assert.notEqual(await landerImage(),initialImage,'dragging the canvas rotates the reference model');
  await click('#inspection-reset');
  await run("document.querySelector('#space').focus()");
  await command('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});
  await settle();
  await command('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});
  await settle();
  assert.notEqual(await landerImage(),initialImage,'keyboard arrows rotate the model while the surface camera stays fixed');
  await pressEscape();
  await settle();
  assert.equal(await run("document.querySelector('#space').dataset.inspectedArtifact"),'');
  assert(!await run("new URL(location.href).searchParams.has('artifact')"));
  assert.deepEqual(await state(),surfaceState,'Escape returns to the previous surface viewpoint and mapped reference');
  assert.equal(await landerImage(),surfaceImage,'return restores the rendered historical scene and its lighting');
  assert(await hasVisibleFocus(),'inspection dismissal must not strand keyboard focus in hidden controls');

  await metrics(390,844,true);
  await click('#artifacts-open');
  await selected('hasselblad');
  await checkFit('phone portrait');
  await retainScene('inspection-hasselblad-mobile');
  // A panel opened over an active inspector takes Escape first. Its ordinary
  // launcher is hidden in inspection, so focus must return to the canvas.
  await click('#panel-open');
  assert(await run("document.querySelector('#panel').classList.contains('open')"));
  await pressEscape();
  await selected('hasselblad');
  assert(await run("!document.querySelector('#panel').classList.contains('open') && document.activeElement.id==='space' && document.activeElement.checkVisibility()"),
    'phone Escape closes the site panel first and preserves inspection with visible canvas focus');
  await choose('psep');
  await checkFit('phone seismometer');
  await retainScene('inspection-psep-mobile');
  await metrics(740,430,true);
  await settle();
  await checkFit('short landscape');
  await click('#inspection-close');
  assert(await hasVisibleFocus(),'close button returns focus to a visible surface control');

  // Historical visibility can change while the reference view uses the same
  // renderer. Preserve the pending shadow invalidation until the surface draws.
  await metrics(1040,700);
  await visit('surface.html?mode=replay&time=1969-07-20T20:17:39Z');
  await ready();
  await click('[data-site="eagle"]');
  await click('#artifacts-open');
  await selected('hasselblad');
  await click('#sky-open');
  await run("{const input=document.querySelector('[data-date]');input.value='1969-07-20T20:17:40';input.dispatchEvent(new Event('change'));}");
  await settle();
  await click('#sky-close');
  await click('#inspection-close');
  const landedState=await state();
  assert.equal(landedState.eagle,'landed');
  const shadowImage=async()=>{
    const clip=await run(`(() => {const r=document.querySelector('#space').getBoundingClientRect();
      return {x:r.x+r.width*.1,y:r.y+r.height*.25,width:r.width*.8,height:r.height*.65,scale:.6};})()`);
    return (await command('Page.captureScreenshot',{clip})).data;
  };
  const returnedTouchdown=await shadowImage();
  await click('[data-site="eagle"]');
  assert.deepEqual(await state(),landedState,'forcing the same Eagle viewpoint preserves the comparison pose and UTC');
  assert.equal(await shadowImage(),returnedTouchdown,
    'touchdown during inspection refreshes Eagle shadows on return, without needing a second viewpoint selection');

  // Direct links open the same viewer, preserving the separately selected site
  // marker. A standing reference flag must never populate the post-ascent scene.
  await metrics(1040,700);
  await visit(path+'&artifact=flag');
  await ready();
  await selected('flag');
  await assertEquipment(['lrrr','psep','tv-camera'],'unresolved');
  assert.equal(await run("new URL(location.href).searchParams.get('feature')"),'lrrr');
  await click('#inspection-visit');
  assert.equal(await run("document.querySelector('#space').dataset.referenceFeature"),'flag');
  assert.equal(await run("document.querySelector('#space').dataset.inspectedArtifact"),'');
  assert(!await run("new URL(location.href).searchParams.has('artifact')"));
  await assertEquipment(['lrrr','psep','tv-camera'],'unresolved');
  assert.match(await run("document.querySelector('#reference-status').textContent"),/pose.*unresolved|unresolved.*pose/i);
  await visit(path+'&artifact=not-an-artifact');
  await ready();
  assert.equal(await run("document.querySelector('#space').dataset.inspectedArtifact"),'');
  assert(await run("document.querySelector('#artifact-notice').checkVisibility() && !new URL(location.href).searchParams.has('artifact')"));
  await retainScene('inspection-unknown-link-surface');

  await visit(path+'&artifact=hasselblad');
  await ready();
  await selected('hasselblad');
  await run("document.querySelector('#inspection-close').focus();document.querySelector('#space').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()");
  await until(()=>run("document.body.dataset.sceneState==='unavailable'"),'inspection context-loss reading route');
  assert(await run("document.querySelector('#scene-fallback').checkVisibility() && !document.querySelector('#space').checkVisibility() && !document.querySelector('#artifact-select').checkVisibility()"),
    'graphics failure hides unusable inspection controls and exposes the reading fallback');
  assert(await run("!!document.activeElement.closest('#scene-fallback') && document.activeElement.checkVisibility()"),
    'graphics failure transfers focus from inspection controls to a reading route');
  console.log('Verified six artifact renders, orbit/zoom/reset, drag and keyboard operation, preserved surface pose/history, phone layouts, direct links, mapped visits and inspection context-loss fallback.');
}
