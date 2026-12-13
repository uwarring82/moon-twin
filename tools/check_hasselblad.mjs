import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../explorer/vendor/three.module.min.js';
import {createHasselbladModel} from '../explorer/hasselblad.mjs';

const manifest=JSON.parse(readFileSync(new URL('../data/models/hasselblad/manifest.json',import.meta.url)));

test('Hasselblad reference has bounded finite geometry and exposes the rear without a magazine',()=>{
  const model=createHasselbladModel(manifest);
  let triangles=0;
  model.traverse(part=>{
    if(!part.isMesh) return;
    for(const attribute of Object.values(part.geometry.attributes)) {
      assert([...attribute.array].every(Number.isFinite),part.name+' must stay finite');
    }
    const vertices=part.geometry.attributes.position.count;
    if(part.geometry.index) assert([...part.geometry.index.array].every(index=>index<vertices));
    triangles+=(part.geometry.index?.count||vertices)/3;
  });
  assert(triangles>100&&triangles<12000,'bounded inspection geometry budget');
  const bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3());
  assert([size.x,size.y,size.z].every(value=>Number.isFinite(value)&&value>0&&value<3));
  assert(model.getObjectByName('hdc-biogon-lens-reference'));
  assert(model.getObjectByName('hdc-rear-interface'));
  assert(model.getObjectByName('hdc-reseau-window-reference'));
  const names=[]; model.traverse(part=>names.push(part.name));
  assert(!names.some(name=>/magazine|tripod|viewfinder|prism/.test(name)),names.join(', '));
  assert.equal(model.userData.filmMagazineFitted,false);
  assert.equal(model.userData.physicalScaleKnown,false);
  assert.equal(model.userData.locationKnown,false);
  assert.equal(model.userData.modelStatus,'schematic-reference');
});

test('Hasselblad inspection contract rejects physical placement or invented history',()=>{
  for(const changes of [{units:'metre'},{position:{east_m:0,north_m:0}},
    {historical_state:'left-behind'},{film_magazine_fitted:true},{physical_scale_known:true},{status:'surveyed-model'}]) {
    assert.throws(()=>createHasselbladModel({...manifest,...changes}),TypeError);
  }
  for(const value of [0,-1,Infinity,NaN]) {
    assert.throws(()=>createHasselbladModel({...manifest,geometry:{...manifest.geometry,body_width:value}}),RangeError);
  }
  assert.throws(()=>createHasselbladModel({...manifest,geometry:{...manifest.geometry,rear_window_width:2}}),RangeError);
});

test('Hasselblad evidence separates optical facts from display proportions and surface history',()=>{
  const sourceIds=new Set(manifest.sources.map(source=>source.id));
  for(const feature of manifest.supported_features) {
    assert(feature.source_ids.length>0);
    assert(feature.source_ids.every(id=>sourceIds.has(id)));
  }
  assert.equal(manifest.position,null);
  assert.equal(manifest.historical_state,null);
  assert.equal(manifest.physical_scale_known,false);
  assert.equal(manifest.units,'display-relative');
  assert(manifest.supported_features.some(row=>row.value.includes('focal length 60 mm')&&row.limitation.includes('barrel')));
  assert(manifest.display_choices.some(text=>text.includes('dimensionless')));
  assert(manifest.unresolved.some(text=>text.includes('surface coordinates')));
  assert(manifest.exclusions.some(text=>text.includes('returned 16 mm')));
  const registry=JSON.parse(readFileSync(new URL('../data/missions/artifacts.json',import.meta.url)));
  assert(!registry.artifacts.some(row=>row.id==='hasselblad'||row.id==='apollo11-hasselblad'),
    'reference construction must not quietly add a physical-history entry');
});
