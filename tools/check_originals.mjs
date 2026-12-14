import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {ARTIFACTS,MOONWALK,captionArtifacts,photosNear,selectOriginals,getLabel,radioAt,radioTime} from '../explorer/originals.mjs';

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

const radio=JSON.parse(await read('data/originals/apollo11-radio.json'));

test('each recording is a registered source and time maps to a position and back',()=>{
  for(const track of radio.tracks) {
    assert.ok(sources.has(track.source_id),track.id);
    assert.match(track.url,/^https:\/\/archive\.org\/download\/Apollo11Audio\//);
    const position=(track.from_s+track.duration_s)/2;
    const found=radioAt(radio.tracks,radioTime(track,position));
    assert.equal(found.track.id,track.id);
    assert.ok(Math.abs(found.position-position)<0.01);
  }
});

test('the recordings cover the moonwalk from its start to the end of the second tape',()=>{
  const at=text=>radioAt(radio.tracks,Date.parse(text));
  assert.equal(at('1969-07-21T02:40:00Z').track.id,'174-AAA');
  assert.equal(at('1969-07-21T03:43:00Z').track.id,'175-AAA');
  assert.equal(at('1969-07-21T06:00:00Z'),null);
  // No gap or jump where one tape takes over from the other.
  const [first,second]=radio.tracks;
  assert.ok(Math.abs(radioTime(first,first.duration_s)-Date.parse(second.start_utc))<=10000);
});

const television=JSON.parse(await read('data/originals/apollo11-television.json'));

test('television scenes are ordered stretches of one NASA file inside the moonwalk',()=>{
  const scenes=television.tracks;
  assert.equal(scenes.length,14);
  assert.match(scenes[0].url,/^https:\/\/images-assets\.nasa\.gov\//);
  scenes.forEach((scene,i)=>{
    assert.equal(scene.url,scenes[0].url);
    assert.ok(scene.duration_s>scene.from_s);
    assert.ok(radioTime(scene,scene.from_s)>=MOONWALK.start&&radioTime(scene,scene.duration_s)<=MOONWALK.end,scene.id);
    if(!i)return;
    const before=scenes[i-1];
    assert.ok(scene.from_s>=before.duration_s,scene.id+' follows in the file');
    // Neighbouring scenes may overlap on the clock only within the stated uncertainty.
    assert.ok(radioTime(scene,scene.from_s)>radioTime(before,before.duration_s)-2000*scene.uncertainty_s,scene.id);
  });
});

test('television scenes hold the events their titles name, by the mission timeline',()=>{
  // Ground elapsed times of the flight journals; launch 1969-07-16 13:32 UTC.
  const at=(hours,minutes,seconds)=>Date.parse('1969-07-16T13:32:00Z')+((hours*60+minutes)*60+seconds)*1000;
  for(const [event,id] of [[at(109,24,15),'scene-01'],[at(110,9,50),'scene-06'],[at(110,16,30),'scene-08'],[at(111,37,32),'scene-14']]) {
    assert.equal(radioAt(television.tracks,event)?.track.id,id);
  }
});
