import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,copyFileSync,rmSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {parseHorizons,loadHorizonsSnapshot,DEFAULT_HORIZONS_MANIFEST} from '../benchmarks/horizons.mjs';

const root = fileURLToPath(new URL('../',import.meta.url));
const fixture = JSON.parse(readFileSync(new URL('../benchmarks/fixtures/horizons/v1/points-sun.json',import.meta.url)));
const altered = (before,after) => ({...fixture,result:fixture.result.replace(before,after)});

test('raw Horizons data retain response conventions and exact off-minute UTC',()=>{
  const parsed = parseHorizons(fixture);
  assert.equal(parsed.rows.length,5);
  assert.equal(parsed.rows[2].epoch_utc,'2025-03-14T06:58:51.000Z');
  assert.equal(parsed.rows[2].tdb_minus_utc_s,69.185532);
  assert.equal(parsed.rows[2].diameter_arcsec,1924.490);
  assert.equal(parsed.metadata.center_ephemeris,'DE441');
  assert.match(parsed.metadata.center_rotation,/MEAN_ME/);
  assert.equal(parsed.metadata.units.tdb_minus_utc_s,'s');
  assert.deepEqual(parsed.metadata.printed_resolution,{azimuth_deg:1e-9,elevation_deg:1e-9,diameter_arcsec:0.001,tdb_minus_utc_s:1e-6,time_s:0.001});
  assert.match(parsed.metadata.column_definitions,/Values beyond the next July or January/);
  assert.equal(parsed.rows[1].flags.solar_presence,'');
});

test('service error, units, time scale and apparent-column changes fail visibly',()=>{
  assert.throws(()=>parseHorizons({...fixture,error:'service unavailable'}),/service error/);
  assert.throws(()=>parseHorizons(altered('Date__(UT)__','Date__(TT)__')),/columns/);
  assert.throws(()=>parseHorizons(altered('Azimuth_(a-app)','Azimuth_(refracted)')),/columns/);
  assert.throws(()=>parseHorizons(altered('Units: ARCSECONDS','Units: DEGREES')),/unit declarations/);
  const swappedUnits = fixture.result.replace('Units: ARCSECONDS','Units: TEMP').replace('Units: DEGREES','Units: ARCSECONDS').replace('Units: TEMP','Units: DEGREES');
  assert.throws(()=>parseHorizons({...fixture,result:swappedUnits}),/unit declarations/);
  assert.throws(()=>parseHorizons(altered('Units: SECONDS','Units: DAYS')),/unit declarations/);
  assert.throws(()=>parseHorizons(altered('Times AFTER 1962 are in UTC','Times AFTER 1962 are in UT1')),/UT\/UTC/);
  assert.throws(()=>parseHorizons(altered('NO (AIRLESS)','YES (REFRACTED)')),/AIRLESS/);
  assert.throws(()=>parseHorizons(altered('$$EOE','')),/markers/);
  assert.throws(()=>parseHorizons(altered('Moon (301)','Earth (399)')),/Moon/);
  assert.throws(()=>parseHorizons(altered('Calendar mode   : Gregorian','Calendar mode   : Julian')),/header conventions/);
  assert.throws(()=>parseHorizons({...fixture,signature:{...fixture.signature,version:''}}),/signature/);
  // Version strings are preserved, not guessed from the documentation. A future
  // signature can be accepted only if all independently checked semantics match.
  assert.equal(parseHorizons({...fixture,signature:{...fixture.signature,version:'future-layout-compatible'}}).metadata.api_signature.version,'future-layout-compatible');
});

test('missing, corrupt and out-of-order numerical rows cannot become zero or pass',()=>{
  const firstLine = fixture.result.split('$$SOE')[1].split('$$EOE')[0].trim().split('\n')[0];
  const changed = text=>({...fixture,result:fixture.result.replace(firstLine,text)});
  assert.throws(()=>parseHorizons(changed(firstLine.replace('88.888877874','n.a.'))),/non-numeric/);
  assert.throws(()=>parseHorizons(changed(firstLine.replace('88.888877874','NaN'))),/non-numeric/);
  assert.throws(()=>parseHorizons(changed(firstLine.replace('88.888877874','360.000000000'))),/physical ranges/);
  assert.throws(()=>parseHorizons(changed(firstLine.replace('1969-Jul-21','1961-Jul-21'))),/before 1962/);
  assert.throws(()=>parseHorizons(changed(firstLine.replace('1969-Jul-21','1969-Feb-30'))),/calendar/);
  assert.throws(()=>parseHorizons(changed(firstLine.replace('18:00:00.000','18:00:00.0000'))),/calendar/);
  assert.throws(()=>parseHorizons(changed(firstLine+'\n'+firstLine)),/nonmonotonic/);
  assert.throws(()=>parseHorizons(changed(firstLine.replace('*,i','*,?'))),/flags/);
});

test('printed increments preserve decimal and exponent precision across number formats',()=>{
  const firstLine = fixture.result.split('$$SOE')[1].split('$$EOE')[0].trim().split('\n')[0];
  for (const [printed,value,step] of [
    ['88.8889',88.8889,0.0001],
    ['8.88889e+1',88.8889,0.0001],
    ['888889E-4',88.8889,0.0001],
    ['88.88890',88.8889,0.00001],
    ['88.',88,1],
    ['8.8888877874e1',88.888877874,0.000000001],
  ]) {
    const changed = {...fixture,result:fixture.result.replace(firstLine,firstLine.replace('88.888877874',printed))};
    const parsed = parseHorizons(changed);
    assert.equal(parsed.rows[0].azimuth_deg,value,printed);
    assert.equal(parsed.metadata.printed_resolution.azimuth_deg,step,printed);
    assert.match(parsed.metadata.resolution_note,/not physical accuracy or standard uncertainty/);
  }
});

test('full archived snapshot is hash-verified and covers exact predeclared epochs',()=>{
  const snapshot = loadHorizonsSnapshot();
  assert.equal(Object.keys(snapshot.datasets).length,4);
  for (const body of ['sun','earth']) {
    const points = snapshot.datasets['points-'+body].rows;
    const series = snapshot.datasets['eclipse-'+body].rows;
    assert.equal(points.length,5);
    assert.equal(series.length,721);
    assert.equal(series[0].epoch_utc,'2025-03-14T04:00:00.000Z');
    assert.equal(series.at(-1).epoch_utc,'2025-03-14T10:00:00.000Z');
    assert.equal(Date.parse(series[1].epoch_utc)-Date.parse(series[0].epoch_utc),30000);
  }
  assert.ok(Object.values(snapshot.sha256).every(h=>/^[a-f0-9]{64}$/.test(h)));
  assert.equal(snapshot.sha256[snapshot.manifest.acquired_by.path],snapshot.manifest.acquired_by.sha256);
  assert.equal(snapshot.manifest.acquired_by.canonical_path,'tools/fetch_benchmark_horizons.py');
  assert.equal(snapshot.querySpec.point_epochs.filter(p=>p.role === 'prospective_model_comparison').length,3);
});

function withSnapshot(edit,check) {
  const temp = mkdtempSync(join(tmpdir(),'moon-horizons-'));
  const original = JSON.parse(readFileSync(join(root,DEFAULT_HORIZONS_MANIFEST)));
  try {
    for (const path of [DEFAULT_HORIZONS_MANIFEST,original.acquired_by.path,original.query_spec_path,...original.records.map(r=>r.path)]) {
      mkdirSync(dirname(join(temp,path)),{recursive:true});
      copyFileSync(join(root,path),join(temp,path));
    }
    edit(temp,original);
    check(()=>loadHorizonsSnapshot(DEFAULT_HORIZONS_MANIFEST,temp));
  } finally { rmSync(temp,{recursive:true,force:true}); }
}

test('tampered source bytes, dropped references and altered site are rejected',()=>{
  withSnapshot((temp,manifest)=>{
    const path = join(temp,manifest.records[0].path);
    writeFileSync(path,readFileSync(path)+'\n');
  },load=>assert.throws(load,/SHA-256 mismatch/));
  withSnapshot((temp,manifest)=>{
    manifest.records.pop();
    writeFileSync(join(temp,DEFAULT_HORIZONS_MANIFEST),JSON.stringify(manifest));
  },load=>assert.throws(load,/datasets/));
  withSnapshot((temp,manifest)=>{
    const spec = JSON.parse(readFileSync(join(temp,manifest.query_spec_path)));
    spec.common_parameters.SITE_COORD='0,0,0';
    const bytes=Buffer.from(JSON.stringify(spec));
    writeFileSync(join(temp,manifest.query_spec_path),bytes);
    manifest.query_spec_sha256=createHash('sha256').update(bytes).digest('hex');
    writeFileSync(join(temp,DEFAULT_HORIZONS_MANIFEST),JSON.stringify(manifest));
  },load=>assert.throws(load,/observer differs/));
});

test('producer provenance, full mirrored headers, signatures and request URLs must agree',()=>{
  for (const removeHash of [m=>delete m.acquired_by.sha256,m=>delete m.query_spec_sha256,m=>delete m.records[0].sha256]) {
    withSnapshot((temp,manifest)=>{
      removeHash(manifest);
      writeFileSync(join(temp,DEFAULT_HORIZONS_MANIFEST),JSON.stringify(manifest));
    },load=>assert.throws(load,/missing\/invalid SHA-256/));
  }
  withSnapshot((temp,manifest)=>{
    const path = join(temp,manifest.acquired_by.path);
    writeFileSync(path,readFileSync(path)+'\n');
  },load=>assert.throws(load,/SHA-256 mismatch/));
  for (const key of ['center_ephemeris','center_geodetic','center_radii','eop_file','eop_coverage','header_text']) {
    withSnapshot((temp,manifest)=>{
      manifest.records[0].metadata[key]+=' changed';
      writeFileSync(join(temp,DEFAULT_HORIZONS_MANIFEST),JSON.stringify(manifest));
    },load=>assert.throws(load,/metadata mismatch/));
  }
  withSnapshot((temp,manifest)=>{
    manifest.records[0].api_signature.version='1.3';
    writeFileSync(join(temp,DEFAULT_HORIZONS_MANIFEST),JSON.stringify(manifest));
  },load=>assert.throws(load,/signature mismatch/));
  withSnapshot((temp,manifest)=>{
    const url = new URL(manifest.records[0].request_url);
    url.searchParams.set('TIME_TYPE',"'TT'");
    manifest.records[0].request_url=url.href;
    writeFileSync(join(temp,DEFAULT_HORIZONS_MANIFEST),JSON.stringify(manifest));
  },load=>assert.throws(load,/URL\/parameter mismatch/));
  withSnapshot((temp,manifest)=>{
    manifest.records[0].request_url=manifest.records[0].request_url.replace('ssd.jpl.nasa.gov','invalid.example');
    writeFileSync(join(temp,DEFAULT_HORIZONS_MANIFEST),JSON.stringify(manifest));
  },load=>assert.throws(load,/official endpoint/));
  withSnapshot((temp,manifest)=>{
    const record = manifest.records[0];
    record.request_parameters.TLIST[0]='1969-07-21 18:01:00';
    const url = new URL(record.request_url);
    url.searchParams.set('TLIST',record.request_parameters.TLIST.map(v=>"'"+v+"'").join(' '));
    record.request_url=url.href;
    writeFileSync(join(temp,DEFAULT_HORIZONS_MANIFEST),JSON.stringify(manifest));
  },load=>assert.throws(load,/request epochs/));
});

test('current acquisition validator rechecks every archived response and rejects unit/site/time drift',()=>{
  const source = `
import importlib.util, json, pathlib
path=pathlib.Path('tools/fetch_benchmark_horizons.py').resolve()
spec=importlib.util.spec_from_file_location('acquisition',path)
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
manifest=json.loads(pathlib.Path('${DEFAULT_HORIZONS_MANIFEST}').read_text())
for record in manifest['records']:
    raw=pathlib.Path(record['path']).read_bytes()
    body=next(body for body in m.SPEC['targets'] if body['body']==record['body'])
    kind='points' if record['kind']=='points' else 'eclipse'
    signature,metadata,count=m.validate(raw,kind,body)
    assert signature==record['api_signature'] and metadata==record['metadata'] and count==record['row_count']
payload=json.loads(pathlib.Path(manifest['records'][0]['path']).read_text())
body=m.SPEC['targets'][0]
changes=[('Units: SECONDS','Units: DAYS'),('23.47314, .67416','0.00000, .67416'),('18:00:00.000,','18:00:00.0000,'),('Times AFTER 1962 are in UTC','Times AFTER 1962 are in UT1')]
for before,after in changes:
    changed=dict(payload,result=payload['result'].replace(before,after))
    assert changed['result']!=payload['result']
    try: m.validate(json.dumps(changed),'points',body)
    except ValueError: pass
    else: raise AssertionError('unsafe changed response was accepted: '+before)
`;
  const result=spawnSync('python3',['-B','-c',source],{cwd:root,encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
});

test('acquisition refuses replacement and does not publish partially failed queries',()=>{
  const source = `
import importlib.util, pathlib, tempfile
path=pathlib.Path('tools/fetch_benchmark_horizons.py').resolve()
spec=importlib.util.spec_from_file_location('acquisition',path)
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
with tempfile.TemporaryDirectory() as td:
    m.ROOT=pathlib.Path(td)
    out=m.ROOT/'snapshot'
    def fail(*args): raise RuntimeError('simulated outage')
    m.fetch=fail
    try: m.acquire(out)
    except RuntimeError as e: assert str(e)=='simulated outage'
    else: raise AssertionError('outage was accepted')
    assert not out.exists()
    assert list(m.ROOT.iterdir())==[]
    out.mkdir()
    (out/'sentinel').write_text('keep')
    try: m.acquire(out)
    except ValueError as e: assert 'overwrite' in str(e)
    else: raise AssertionError('replacement was accepted')
    assert (out/'sentinel').read_text()=='keep'
`;
  const result=spawnSync('python3',['-B','-c',source],{cwd:root,encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
});
