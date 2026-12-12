import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mappedFeature,mappedFeatureStatus,explorerFeatureURL} from '../explorer/site-data.mjs';
import {artifactStateAt} from '../explorer/history.mjs';

const site=JSON.parse(readFileSync(new URL('../data/sites/apollo11/site.json',import.meta.url)));
const registry=JSON.parse(readFileSync(new URL('../data/missions/artifacts.json',import.meta.url)));

test('mapped PSEP/LRRR coordinates and missing covariance agree across evidence and history',()=>{
  for(const id of ['psep','lrrr']) {
    const point=mappedFeature(site,id);
    const artifact=registry.artifacts.find(row=>row.id==='apollo11-'+id);
    assert.equal(artifact.position.local_east_m,point.east_m);
    assert.equal(artifact.position.local_north_m,point.north_m);
    assert.equal(artifact.position.uncertainty_m,null);
    assert.equal(artifact.position.height_m,null);
    assert.equal(point.position_covariance_m2,null);
    assert.equal(artifact.position.mapped_feature.id,point.id);
  }
});

test('a known mapped position never resolves an unknown historical deployment',()=>{
  const point=mappedFeature(site,'lrrr');
  const before=Date.parse('1969-07-20T20:17:30Z');
  const during=Date.parse('1969-07-21T04:30:00Z');
  const after=Date.parse('1969-07-21T18:00:00Z');
  assert.match(mappedFeatureStatus(point,before,registry),/Not deployed/);
  assert.match(mappedFeatureStatus(point,during,registry),/Deployment time unresolved/);
  assert.match(mappedFeatureStatus(point,after,registry),/condition and operation.*unresolved/);
  assert.equal(artifactStateAt(during,registry).find(p=>p.id==='apollo11-lrrr').surface_present,null);
  assert.match(mappedFeatureStatus(mappedFeature(site,'swc'),after,registry),/state.*not resolved/);
  assert.match(mappedFeatureStatus(site.photo_stations[0],after,registry),/no astronaut or camera pose/);
  assert.match(mappedFeatureStatus(point,after,null),/state.*not resolved/);
});

test('equipment and photo references are individually addressable and preserve explicit epoch',()=>{
  const points=[...site.equipment,...site.photo_stations];
  assert.equal(new Set(points.map(p=>p.id)).size,points.length);
  for(const point of points) {
    assert.equal(mappedFeature(site,point.id),point);
    const url=new URL(explorerFeatureURL(point,'https://example.test/moon-twin/surface.html'));
    assert.equal(url.pathname,'/moon-twin/surface.html');
    assert.equal(url.searchParams.get('feature'),point.id);
    assert.equal(url.searchParams.get('mode'),'replay');
    assert.equal(url.searchParams.get('time'),'1969-07-21T18:00:00Z');
  }
  assert.equal(mappedFeature(site,'missing'),null);
  assert.equal(mappedFeature(null,'lrrr'),null);
});
