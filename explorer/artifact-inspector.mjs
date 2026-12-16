// Reference views share the explorer's renderer, but never enter its historical
// scene. Object bounds are fitted independently; this is not a common scale.
import * as T from './vendor/three.module.min.js';
import {createEquipmentModel} from './equipment.mjs';
import {createHasselbladModel} from './hasselblad.mjs';

export const artifactViews=Object.freeze([
  {id:'hasselblad',title:'Hasselblad lunar-surface camera',mapId:null,
    status:'Schematic body and lens · final surface location unknown. Film magazines returned to Earth.',
    description:'Silver Hasselblad Data Camera with a Zeiss Biogon 60 mm lens, shown without its detachable film magazine. Identity and principal features follow historical sources; proportions, small details and material response are illustrative. This is separate from the TV camera and the black cabin Hasselblad.',
    source:'docs/apollo11-equipment.html#hasselblad',yaw:2.55,pitch:.30},
  {id:'tv-camera',title:'Television camera and tripod',mapId:'tv-camera',
    status:'Approximate deployed reconstruction · later condition unknown.',
    description:'The Westinghouse monochrome television camera. Its nominal tapered housing follows the original manual; lens-family equivalence, tripod dimensions, pointing and material response retain explicit uncertainties.',
    source:'docs/apollo11-equipment.html#instruments',yaw:2.55,pitch:.22},
  {id:'lrrr',title:'Laser ranging retroreflector',mapId:'lrrr',
    status:'Approximate construction · no optical-return calculation or new photographic validation.',
    description:'The current 100-element reflector reconstruction, with open retainer mouths, recessed optical proxies and covered structure. The working depth, rib spacing and several details remain illustrative; source constraints and unresolved dimensions are recorded.',
    source:'docs/visual-fidelity.html#reflector-v2',yaw:2.55,pitch:.65},
  {id:'psep',title:'Passive seismic experiment',mapId:'psep',
    status:'Approximate deployed reconstruction · ceased responding on 25 August 1969.',
    description:'The covered sensor, thermal brim, two solar wings and supported antenna use the existing source-constrained model on a flat reference support. Seeing this model does not imply continued operation or known present condition.',
    source:'docs/apollo11-equipment.html#instruments',yaw:2.55,pitch:.42},
  {id:'flag',title:'Apollo 11 flag',mapId:'flag',
    status:'Standing reference form · the flag’s later pose and condition are unresolved.',
    description:'The approximate pre-ascent form, with static folded cloth and its supporting crossbar. This inspection is independent of scene UTC. The historical landscape still hides the standing flag after ascent.',
    source:'docs/apollo11-equipment.html#flag',yaw:2.55,pitch:.12},
  {id:'eagle-descent',title:'Eagle descent stage',mapId:'lm-descent-stage',
    status:'NASA-model derivative · approximate geometry and display registration.',
    description:'The descent-stage reconstruction used in the explorer after ascent, including its illustrative exposed deck. This isolated reference is available at any scene time; the historical landscape retains the complete landed vehicle before ascent.',
    source:'docs/assumptions.html#eagle-geometry',yaw:2.55,pitch:.36},
]);

export function artifactView(id) { return artifactViews.find(row=>row.id===id) ?? null; }

// Copies have independent scene transforms/visibility. Geometry and materials
// borrowed from Eagle are only read; all normalization happens on new groups.
export function fitReferenceModel(model) {
  const bounds=new T.Box3().setFromObject(model);
  const center=bounds.getCenter(new T.Vector3()),radius=bounds.getSize(new T.Vector3()).length()/2;
  if(!(radius>0)||![radius,...center].every(Number.isFinite)) throw new RangeError('Reference model needs finite nonzero bounds');
  const anchor=new T.Group(),root=new T.Group();
  anchor.position.copy(center).negate(); anchor.add(model);
  root.scale.setScalar(1/radius); root.add(anchor);
  root.userData={viewType:'reference-inspection',scaleMeaning:'independently fitted; not a shared physical scale'};
  return root;
}

export function makeArtifactInspector({equipmentManifest,hasselbladManifest,eagleModel}) {
  const display=new T.Scene(); display.background=new T.Color(0x1b201e);
  const camera=new T.PerspectiveCamera(38,1,.01,100);
  const ambient=new T.HemisphereLight(0xe5eaf2,0x676056,2);
  const key=new T.DirectionalLight(0xffeed9,3.0); key.position.set(3,5,-4);
  const fill=new T.DirectionalLight(0xa6c8ed,1.4); fill.position.set(-4,1,3);
  display.add(ambient,key,fill);
  const cache=new Map();
  const availableIds=artifactViews.filter(row=>row.id==='hasselblad'?!!hasselbladManifest:
    row.id==='eagle-descent'?!!eagleModel:!!equipmentManifest?.models?.some(model=>model.id===row.id)).map(row=>row.id);
  let active=null,root=null,yaw=0,pitch=0,zoom=1;
  function reset() {
    if(!active) return;
    yaw=active.yaw; pitch=active.pitch; zoom=1;
  }
  function select(id) {
    const entry=artifactView(id);
    if(!entry||!availableIds.includes(id)) return false;
    if(!cache.has(id)) {
      let model;
      if(id==='hasselblad') model=createHasselbladModel(hasselbladManifest);
      else if(id==='eagle-descent') { model=eagleModel.clone(true); model.visible=true; }
      else model=createEquipmentModel(equipmentManifest.models.find(row=>row.id===id));
      model.traverse(part=>{part.castShadow=false;part.receiveShadow=false;});
      cache.set(id,fitReferenceModel(model));
    }
    if(root) display.remove(root);
    root=cache.get(id); display.add(root); active=entry; reset();
    return true;
  }
  function close() { if(root) display.remove(root); root=null; active=null; }
  function orbit(dx,dy) {
    if(!Number.isFinite(dx)||!Number.isFinite(dy)) return;
    yaw+=dx; pitch=T.MathUtils.clamp(pitch+dy,-1.45,1.45);
  }
  function changeZoom(factor) {
    if(Number.isFinite(factor)&&factor>0) zoom=T.MathUtils.clamp(zoom*factor,.65,2.4);
  }
  function resize(w,h) {
    camera.aspect=w/h;
    camera.fov=T.MathUtils.radToDeg(2*Math.atan(Math.tan(38*Math.PI/360)/Math.min(1,camera.aspect)));
    camera.updateProjectionMatrix();
  }
  function draw(renderer,render=(scene,camera)=>renderer.render(scene,camera)) {
    if(!active) return false;
    // Fit a unit bounding sphere using the smaller field of view. At maximum
    // zoom the camera remains outside it; close inspection may crop the object.
    const distance=1.18/Math.sin(38*Math.PI/360)/zoom;
    camera.position.set(distance*Math.cos(pitch)*Math.sin(yaw),distance*Math.sin(pitch),distance*Math.cos(pitch)*Math.cos(yaw));
    camera.lookAt(0,0,0);
    const shadows=renderer.shadowMap.enabled;
    renderer.shadowMap.enabled=false;
    renderer.clear(); render(display,camera);
    renderer.shadowMap.enabled=shadows;
    return true;
  }
  return {availableIds,select,close,reset,orbit,changeZoom,resize,draw};
}
