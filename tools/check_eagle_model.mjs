import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {EAGLE_PLACEMENT,eagleGeometryFor} from '../explorer/eagle-model.mjs';
import {eagleHistoryAt,eagleTouchdown,eagleAscent} from '../explorer/history.mjs';

const root=new URL('../',import.meta.url);
const manifest=JSON.parse(readFileSync(new URL('data/models/eagle/manifest.json',root)));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');

function glb(path) {
  const bytes=readFileSync(new URL(path,root));
  assert.equal(bytes.readUInt32LE(0),0x46546c67);
  assert.equal(bytes.readUInt32LE(4),2);
  assert.equal(bytes.readUInt32LE(8),bytes.length);
  const jsonLength=bytes.readUInt32LE(12);
  assert.equal(bytes.readUInt32LE(16),0x4e4f534a);
  const document=JSON.parse(bytes.subarray(20,20+jsonLength).toString());
  const binStart=20+jsonLength;
  assert.equal(bytes.readUInt32LE(binStart+4),0x004e4942);
  const binary=bytes.subarray(binStart+8,binStart+8+bytes.readUInt32LE(binStart));
  const view=index=>{
    const row=document.bufferViews[index], offset=row.byteOffset||0;
    assert.equal(row.buffer,0);
    assert(offset+row.byteLength<=binary.length);
    return binary.subarray(offset,offset+row.byteLength);
  };
  return {bytes,document,binary,view};
}

const original=glb(manifest.native.path);
const derived=glb(manifest.derivative.path);
const primitives=model=>model.document.meshes.flatMap(mesh=>mesh.primitives);
const triangleCount=model=>primitives(model).reduce((sum,primitive)=>sum+model.document.accessors[primitive.indices].count/3,0);
function bounds(model) {
  const positions=primitives(model).map(primitive=>model.document.accessors[primitive.attributes.POSITION]);
  return {min:[0,1,2].map(axis=>Math.min(...positions.map(row=>row.min[axis]))),
    max:[0,1,2].map(axis=>Math.max(...positions.map(row=>row.max[axis])))};
}

test('native NASA acquisition and browser derivative retain their exact provenance',()=>{
  for(const [record,model] of [[manifest.native,original],[manifest.derivative,derived]]) {
    assert.equal(hash(model.bytes),record.sha256);
    assert.equal(model.bytes.length,record.size_bytes);
    assert.equal(triangleCount(model),record.triangles);
    assert.equal(primitives(model).length,record.primitives);
    assert.deepEqual(bounds(model),record.bounds_model_units);
  }
  assert.equal(hash(readFileSync(new URL(manifest.transformation.code,root))),manifest.transformation.sha256);
  assert.equal(manifest.display_registration.uncertainty_m,null);
  assert(manifest.display_registration.uncertainty_note);
});

test('offline derivative preserves all source triangles, materials and image bytes',()=>{
  assert.equal(triangleCount(derived),triangleCount(original));
  assert.equal(triangleCount(derived),97588);
  assert(primitives(derived).length<primitives(original).length);
  for(const field of ['materials','textures','samplers']) assert.deepEqual(derived.document[field],original.document[field]);
  original.document.images.forEach((source,index)=>{
    const image=derived.document.images[index];
    assert.equal(image.mimeType,source.mimeType);
    assert.equal(hash(derived.view(image.bufferView)),hash(original.view(source.bufferView)));
  });
  assert(!derived.document.extensionsUsed.includes('KHR_draco_mesh_compression'));
  assert(!derived.document.extensionsRequired?.length);
  assert(!derived.document.animations);
  for(const row of [...derived.document.images,...derived.document.buffers]) assert(!row.uri);
});

test('decoded geometry has valid finite vertices and in-range triangle indices',()=>{
  for(const primitive of primitives(derived)) {
    assert.equal(primitive.mode,4);
    const position=derived.document.accessors[primitive.attributes.POSITION];
    for(const accessorIndex of Object.values(primitive.attributes)) {
      const accessor=derived.document.accessors[accessorIndex];
      assert.equal(accessor.componentType,5126);
      assert.equal(accessor.count,position.count);
      const data=derived.view(accessor.bufferView);
      for(let offset=0;offset<data.length;offset+=4) assert(Number.isFinite(data.readFloatLE(offset)));
    }
    const accessor=derived.document.accessors[primitive.indices];
    assert.equal(accessor.componentType,5125);
    assert.equal(accessor.count%3,0);
    const indices=derived.view(accessor.bufferView);
    assert.equal(indices.length,4*accessor.count);
    for(let offset=0;offset<indices.length;offset+=4) assert(indices.readUInt32LE(offset)<position.count);
  }
});

test('complete vehicle retains the descent registration and adds upper hardware',()=>{
  const complete=bounds(derived), native=bounds(original), descent=bounds(glb('explorer/assets/eagle-descent.glb'));
  for(const bound of ['min','max']) for(let axis=0;axis<3;axis++) {
    // This is a decoded-mesh check, not a physical uncertainty estimate.
    assert(Math.abs(complete[bound][axis]-native[bound][axis])<.001);
  }
  for(const axis of [0,2]) for(const bound of ['min','max']) {
    assert(Math.abs(complete[bound][axis]-descent[bound][axis])<.01,'native and simplified landing-gear frames must match');
  }
  assert(Math.abs(complete.min[1]-descent.min[1])<.001);
  assert(complete.max[1]>descent.max[1]+2,'upper stage must be present in landed geometry');
  assert.equal(EAGLE_PLACEMENT.scale,manifest.display_registration.scale);
  assert.equal(EAGLE_PLACEMENT.yawRadians,manifest.display_registration.yaw_radians);
  assert.equal(EAGLE_PLACEMENT.centreGroundOffsetM,manifest.display_registration.centre_ground_offset_m);
});

test('historical geometry changes at both exact boundaries and reverses deterministically',()=>{
  for(const [time,expected] of [[eagleTouchdown-1,'absent'],[eagleTouchdown,'landed'],
    [eagleAscent-1,'landed'],[eagleAscent,'descent'],[eagleAscent+1,'descent'],
    [eagleAscent-1,'landed'],[eagleTouchdown-1,'absent']]) {
    assert.equal(eagleGeometryFor(eagleHistoryAt(time)),expected);
  }
  assert.throws(()=>eagleGeometryFor(null),TypeError);
});
