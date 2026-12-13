import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../explorer/vendor/three.module.min.js';
import {artifactViews,artifactView,fitReferenceModel,makeArtifactInspector} from '../explorer/artifact-inspector.mjs';
const read=path=>JSON.parse(readFileSync(new URL('../'+path,import.meta.url)));
const equipmentManifest=read('data/models/apollo11-equipment/manifest.json');
const hasselbladManifest=read('data/models/hasselblad/manifest.json');
const site=read('data/sites/apollo11/site.json');

test('only mapped artifacts offer site navigation; Hasselblad remains an unlocated reference',()=>{
  assert.equal(artifactViews.length,6);
  assert.equal(new Set(artifactViews.map(row=>row.id)).size,6);
  assert.equal(artifactView('missing'),null);
  assert.equal(artifactView('hasselblad').mapId,null);
  for(const entry of artifactViews) {
    assert(entry.status&&entry.description&&entry.source);
    if(entry.mapId) assert(site.equipment.some(row=>row.id===entry.mapId));
  }
  assert.match(artifactView('flag').description,/historical landscape.*hides/);
});

test('bounds fitting preserves mesh bytes and leaves borrowed source models untouched',()=>{
  const source=new T.Group();
  const mesh=new T.Mesh(new T.BoxGeometry(2,3,4),new T.MeshStandardMaterial());
  mesh.position.set(1,2,-3);source.add(mesh);source.position.set(5,2,7);source.visible=false;
  const bytes=new Float32Array(mesh.geometry.attributes.position.array);
  const clone=source.clone(true);clone.visible=true;
  const fitted=fitReferenceModel(clone),bounds=new T.Box3().setFromObject(fitted);
  assert(bounds.getCenter(new T.Vector3()).length()<1e-10);
  assert(Math.abs(bounds.getSize(new T.Vector3()).length()/2-1)<1e-10);
  assert.deepEqual(mesh.geometry.attributes.position.array,bytes);
  assert.deepEqual(source.position.toArray(),[5,2,7]);
  assert.equal(source.visible,false);
  assert.equal(mesh.parent,source);
  assert.throws(()=>fitReferenceModel(new T.Group()),/finite nonzero/);
});

test('six reference views fit portrait/landscape, reset deterministically and restore renderer shadow policy',()=>{
  const eagleModel=new T.Group();
  eagleModel.add(new T.Mesh(new T.BoxGeometry(8,4,8),new T.MeshStandardMaterial()));
  eagleModel.visible=false;
  const inspector=makeArtifactInspector({equipmentManifest,hasselbladManifest,eagleModel});
  let recorded;
  const renderer={shadowMap:{enabled:true},clear(){},render(scene,camera){
    scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
    recorded={scene,camera,position:camera.position.toArray()};
    assert.equal(this.shadowMap.enabled,false,'inspection does not overwrite surface shadow maps');
  }};
  for(const id of inspector.availableIds) {
    assert(inspector.select(id));
    for(const [w,h] of [[1040,460],[390,400]]) {
      inspector.resize(w,h);assert(inspector.draw(renderer));
      const {scene,camera}=recorded;
      const root=scene.children.find(child=>child.userData.viewType==='reference-inspection');
      const bounds=new T.Box3().setFromObject(root);
      for(const x of [bounds.min.x,bounds.max.x]) for(const y of [bounds.min.y,bounds.max.y]) for(const z of [bounds.min.z,bounds.max.z]) {
        const projected=new T.Vector3(x,y,z).project(camera);
        assert(Math.abs(projected.x)<1&&Math.abs(projected.y)<1&&Math.abs(projected.z)<1,id+' initial bounds fit');
      }
    }
    const position=recorded.position;
    inspector.orbit(.4,.2);inspector.changeZoom(1.2);inspector.draw(renderer);
    assert.notDeepEqual(recorded.position,position);
    inspector.reset();inspector.draw(renderer);assert.deepEqual(recorded.position,position);
    inspector.orbit(0,100);inspector.changeZoom(1e8);inspector.draw(renderer);
    assert(recorded.position.every(Number.isFinite));
    assert.equal(renderer.shadowMap.enabled,true);
  }
  assert.equal(eagleModel.visible,false);
  assert.equal(eagleModel.parent,null);
  inspector.close();assert.equal(inspector.draw(renderer),false);
  assert.equal(inspector.select('unknown'),false);
});

test('optional model outages leave other references available without manufacturing scene locations',()=>{
  const eagleModel=new T.Group();eagleModel.add(new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial()));
  const inspector=makeArtifactInspector({equipmentManifest:null,hasselbladManifest:null,eagleModel});
  assert.deepEqual(inspector.availableIds,['eagle-descent']);
  assert.equal(inspector.select('hasselblad'),false);
  assert.equal(inspector.select('flag'),false);
  assert(inspector.select('eagle-descent'));
});
