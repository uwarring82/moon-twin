// WP3 model-side feature list for the B009 live registration protocol (draft).
// Reads the live explorer reflector (construction v2) and prints each candidate
// feature with its panel-local and site-frame coordinates. It makes no pick, no
// fit and no overlay; it only reports where the CURRENT model puts each point.
// Usage: node tools/wp3_feature_list.mjs [--write]   (--write updates the JSON)
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import * as T from '../explorer/vendor/three.module.min.js';
import {makeEquipment} from '../explorer/equipment.mjs';
import {loadTerrain} from '../explorer/terrain.js';

const root=new URL('../',import.meta.url),json=p=>JSON.parse(readFileSync(new URL(p,root)));
const sha=p=>createHash('sha256').update(readFileSync(new URL(p,root))).digest('hex');
const manifest=json('data/models/apollo11-equipment/manifest.json'),spec=manifest.models.find(r=>r.id==='lrrr'),g=spec.geometry;
const out=new URL('data/models/apollo11-equipment/lrrr-b009-feature-list.json',root);

const originalFetch=globalThis.fetch;let terrain;
try {globalThis.fetch=async url=>new Response(readFileSync(url));terrain=await loadTerrain();}
finally {globalThis.fetch=originalFetch;}
const equipment=makeEquipment(terrain,json('data/missions/artifacts.json'),manifest);
const model=equipment.models.get('lrrr'),panel=model.getObjectByName('lrrr-array-panel');
equipment.group.updateMatrixWorld(true);

const half=g.panel_width_m/2,halfD=g.panel_depth_m/2,front=g.panel_thickness_m/2,back=front-g.web_depth_m;
const pitchX=g.panel_width_m/(g.columns+1),pitchZ=g.panel_depth_m/(g.rows+1);
const webX=(g.columns/2-g.columns/4)*2*pitchX,webZ=(g.rows/2-g.rows/4)*2*pitchZ;
const names=['xm_zm','xp_zm','xp_zp','xm_zp'], signs=[[-1,-1],[1,-1],[1,1],[-1,1]]; // panel-local x,z signs (m minus, p plus); not compass labels

// uniqueness: 'unique' = one defined point in the model AND a source-nominal counterpart in the real object;
// 'model-only' = defined in the model, but the value is illustrative or has no counterpart in the real object.
const rows=[];
const add=(id,group,local,uniqueness,note)=>rows.push({id,group,panel_local_m:local,uniqueness,note});
signs.forEach(([sx,sz],i)=>add('F-'+names[i],'front outline corner',[sx*half,front,sz*halfD],'unique',
  'Corner of the 460 x 460 mm front surface (retained nominal outline). Front datum y=+15 mm is a registration parameter, not a measured datum.'));
// Mid-edge points: midpoint of two adjacent front corners (a derived point; its position follows from two unique corners).
for(const [id,local] of [['M-zm',[0,front,-halfD]],['M-zp',[0,front,halfD]],['M-xm',[-half,front,0]],['M-xp',[half,front,0]]])
  add(id,'front mid-edge point',local,'derived','Midpoint of a front outline edge (half the distance between its two corners); unique once the corners are. Visibility and markability in the image are not established.');
signs.forEach(([sx,sz],i)=>add('R-'+names[i],'rear outline corner',[sx*half,back,sz*halfD],'model-only',
  'Same x,z as the front corner; depth 60 mm below the front datum is illustrative (source web depth about 101.6 mm, unapplied), so the rear point can be off by about 42 mm along the panel normal.'));
signs.forEach(([sx,sz],i)=>add('A-'+names[i],'corner aperture centre',[sx*4.5*pitchX,front-g.optical_recess_m,sz*4.5*pitchZ],'model-only',
  'Optical centre of the extreme aperture; layout is the retained adopted 460/11 mm pitch, not measured. Aperture faces were not resolvable in 5946 (protocol section 9).'));
signs.forEach(([sx,sz],i)=>add('P-'+names[i],'rear mount pad centre',[sx*webX,back-g.mount_pad_width_m/4,sz*webZ],'model-only',
  'Four rear interfaces exist in the source, their positions and sizes are chosen here.'));
for(const r of rows) { // site frame: x east, z south (three.js), y up; report east/north/up in metres from the model origin
  const v=new T.Vector3(...r.panel_local_m); panel.localToWorld(v); v.sub(model.position);
  r.site_offset_east_north_up_m=[v.x,-v.z,v.y].map(n=>+n.toFixed(5));
  r.panel_local_m=r.panel_local_m.map(n=>+n.toFixed(5));
}
// feet: terrain dependent, no counterpart in the real object
const feet=signs.map(([sx,sz],i)=>{
  const f=model.getObjectsByProperty?.('name','lrrr-foot')?.[i];
  return {id:'S-'+names[i],group:'stand foot',uniqueness:'none',
    note:'Illustrative retained stand; the real pallet is not modelled and the foot follows display terrain. Not a usable registration point.',
    site_offset_east_north_up_m:f?(()=>{const v=new T.Vector3();f.getWorldPosition(v);v.sub(model.position);return [v.x,-v.z,v.y].map(n=>+n.toFixed(5));})():null};
});
const normal=new T.Vector3(0,1,0).transformDirection(panel.matrixWorld);
const gitHead=execFileSync('git',['rev-parse','HEAD'],{cwd:root}).toString().trim();
const result={
  schema_version:'1.0.0',purpose:'B009 model-side feature list with 3D counterparts (draft; nothing frozen, no pick, no fit)',
  model_revision:model.userData.modelRevision,
  model_anchor:{east_m:model.position.x,north_m:-model.position.z,ground_up_m:model.position.y,source:'data/missions/artifacts.json mapped position of lrrr (display anchor, terrain.ground)'},
  frame:'site-offset: east, north, up in metres from the model anchor; panel-local: x,z in the array plane, y along the outward normal, front datum y=+0.015',
  panel_normal_east_north_up:[normal.x,-normal.z,normal.y].map(n=>+n.toFixed(5)),
  inputs_sha256:{'explorer/equipment.mjs':sha('explorer/equipment.mjs'),'data/models/apollo11-equipment/manifest.json':sha('data/models/apollo11-equipment/manifest.json'),'data/missions/artifacts.json':sha('data/missions/artifacts.json')},
  generated_by:'tools/wp3_feature_list.mjs',
  features:[...rows,...feet]
};
const text=JSON.stringify(result,null,2)+'\n';
if(process.argv.includes('--write')) {writeFileSync(out,text);console.log('wrote',out.pathname);} else process.stdout.write(text);
for(const part of equipment.models.values()) part.traverse(o=>{o.geometry?.dispose?.();});
void gitHead;
