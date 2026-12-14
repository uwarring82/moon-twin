import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {ARTIFACTS,MOONWALK,captionArtifacts,photosNear,selectOriginals,getLabel} from '../explorer/originals.mjs';

const read=path=>readFile(new URL('../'+path,import.meta.url));
const {photos}=JSON.parse(await read('data/originals/apollo11-photos.json'));
const {documents}=JSON.parse(await read('data/originals/apollo11-documents.json'));
const [header,...lines]=(await read('data/sources.tsv')).toString().trimEnd().split('\n').map(line=>line.split('\t'));
const sources=new Map(lines.map(line=>[line[0],Object.fromEntries(header.map((key,i)=>[key,line[i]]))]));

test('every document is a registered source at the registered address',()=>{
  for(const doc of documents) {
    const source=sources.get(doc.source_id);
    assert.ok(source,doc.source_id);
    assert.equal(doc.url,source.url);
    assert.equal(doc.title,source.product);
    assert.ok(doc.artifacts.every(id=>ARTIFACTS.some(([known])=>known===id)),doc.source_id);
  }
});

test('embedded thumbnails match the index',async()=>{
  for(const photo of photos.filter(photo=>photo.thumbnail))
    assert.equal(createHash('sha256').update(await read(photo.thumbnail)).digest('hex'),photo.thumbnail_sha256,photo.frame);
});

test('a time selects the photographs of nearby stations',()=>{
  const near=photosNear(photos,Date.parse('1969-07-21T03:59:08Z'));
  assert.ok(near.some(photo=>photo.frame==='AS11-40-5878'));
  assert.ok(near.every(photo=>Math.abs(Date.parse(photo.station_utc)-Date.parse('1969-07-21T03:59:08Z'))<=180000));
  // Outside all windows the nearest station still answers.
  assert.ok(photosNear(photos,MOONWALK.start).length>0);
  assert.deepEqual(photosNear([],MOONWALK.start),[]);
});

test('an object selects only photographs whose NASA caption names it',()=>{
  const flag=selectOriginals({photos,documents},{utcMs:MOONWALK.start,artifact:'flag'});
  assert.equal(flag.photoBasis,'caption');
  assert.ok(flag.photos.some(photo=>photo.frame==='AS11-40-5875'));
  assert.ok(flag.photos.every(photo=>captionArtifacts(photo).includes('flag')));
  assert.ok(flag.documents.every(doc=>doc.artifacts.includes('flag')));
  assert.ok(selectOriginals({photos,documents},{utcMs:MOONWALK.start,artifact:''}).documents.every(doc=>!doc.artifacts.length));
});

test('ground elapsed time counts from launch',()=>{
  assert.equal(getLabel(Date.parse('1969-07-21T02:56:00Z')),'109:24');
});
