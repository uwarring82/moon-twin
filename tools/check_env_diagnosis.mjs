import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync,copyFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const json=path=>JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'));
const near=(actual,expected,tolerance)=>assert.ok(Math.abs(actual-expected)<=tolerance,`${actual} vs ${expected}`);

test('dated forcing agrees with both Horizons snapshots',async()=>{
  const {compareHorizons}=await import('../benchmarks/environment/diagnose-b104.mjs');
  const result=await compareHorizons(json('../benchmarks/environment/horizons-sun.json'));
  assert.equal(result.apollo11.count,25);assert.equal(result.chandrayaan3.count,81);
  for(const site of Object.values(result)){assert.ok(site.maxElevation_deg<0.01);assert.ok(site.maxCrossAzimuth_deg<0.01);}
});

test('radiative arithmetic pinned at 591 W/m2 and emissivity 0.88',async()=>{
  const {balance}=await import('../benchmarks/environment/diagnose-b104.mjs');
  const row=balance().rows.find(r=>r.flux_W_m2===591&&r.emissivity===0.88);
  near(row.space_K,329.8931273699416,1e-9);near(row.surrounding250_K,354.25897483594576,1e-9);
});

test('column surface temperatures reproduce the recorded diagnostic within 0.5 K',async()=>{
  const {columnSensitivity}=await import('../benchmarks/environment/diagnose-b104.mjs');
  const pinned=json('../benchmarks/environment/b104-diagnosis.json').column;
  assert.ok(Array.isArray(pinned),'Column baseline unavailable: missing bundled forcing dependencies');
  const actual=await columnSensitivity();
  for(let i=0;i<3;i++)for(const key of ['atInstant','maximum']){
    near(actual[i][key].surfaceTemperature_K,pinned[i][key].surfaceTemperature_K,0.5);
    assert.equal(actual[i].atInstant.utc,'2023-08-28T12:30:00.000Z');
  }
});

test('Horizons reduction reproduces the retained JSON',()=>{
  const dir=mkdtempSync(join(root,'.diagnosis-test-'));
  try{
    copyFileSync(join(root,'benchmarks/environment/reduce_horizons_sun.py'),join(dir,'reduce.py'));
    const result=spawnSync('python3',['-I',join(dir,'reduce.py'),'benchmarks/fixtures/horizons/env-sun-apollo11.txt','benchmarks/fixtures/horizons/env-sun-chandrayaan3.txt'],{cwd:root,encoding:'utf8'});
    assert.equal(result.status,0,result.stderr);
    assert.equal(readFileSync(join(dir,'horizons-sun.json'),'utf8'),readFileSync(join(root,'benchmarks/environment/horizons-sun.json'),'utf8'));
  }finally{rmSync(dir,{recursive:true,force:true});}
});

test('Diviner streaming reader: CRLF/LF, selection, missing data and strict schema',()=>{
  const dir=mkdtempSync(join(root,'.diagnosis-test-'));
  const python=(...args)=>spawnSync('python3',['-I',...args],{cwd:root,encoding:'utf8'});
  try{
    const make=python('-c',`
import pathlib, sys, zipfile
out=pathlib.Path(sys.argv[1])
lines=pathlib.Path('benchmarks/fixtures/diviner/202308010450_rdr-head44.tab').read_text().splitlines()
header=lines[3]
base=lines[4]
def row(lat,lon,tb,local='13.08417'):
    s=list(base)
    for start,width,value in [(263,9,lat),(274,9,lon),(253,8,tb),(318,8,local)]:
        s[start-1:start-1+width]=value.rjust(width)
    return ''.join(s)
rows=[row('0.67416','359.90000','300.0'),row('0.67416','0.10000','-9999.0'),
      row('0.67416','0.00000','-9998.0','-9999.0'),row('0.67416','1.00000','300.0'),row('-9999.0','0.00000','300.0')]
def save(name,text,extra=False):
    with zipfile.ZipFile(out/name,'w') as z:
        z.writestr('data.TAB',text)
        if extra:z.writestr('second.TAB',text)
save('good.zip','\\r\\n'.join([header,*rows])+'\\r\\n')
save('lf.zip','\\n'.join([header,*rows])+'\\n')
save('header.zip',header.replace('clat','oops')+'\\n'+rows[0]+'\\n')
save('short.zip',header+'\\n'+rows[0][:-1]+'\\n')
save('time.zip',header+'\\n'+rows[0].replace('04:50:00','04:51:00')+'\\n')
save('multiple.zip',header+'\\n',True)
save('sample.zip','\\r\\n'.join(lines)+'\\r\\n')
`,dir);
    assert.equal(make.status,0,make.stderr);
    const run=(name,extra=[])=>python('benchmarks/environment/diviner_rdr.py',join(dir,name+'.zip'),'--out',join(dir,name),...extra);
    for(const name of ['good','lf']){
      const result=run(name,['--longitude','0']);assert.equal(result.status,0,result.stderr);
      const report=JSON.parse(readFileSync(join(dir,name,'coverage.json'))).products[0];
      assert.equal(report.records_read,5);assert.equal(report.records_in_box,3);assert.equal(report.valid_tb,1);
      assert.deepEqual(report.by_channel,{'1':3});assert.deepEqual(report.by_local_time_hour,{'13':2,missing:1});
      assert.deepEqual(report.by_emission_angle_10deg,{'0':3});assert.deepEqual(report.by_quality,{'8,12,0':3});
      const csv=readFileSync(join(dir,name,'footprints.csv'),'utf8');
      assert.equal(csv.trim().split('\n').length,4);assert.ok(!csv.includes('-9999'));assert.ok(!csv.includes('-9998'));
    }
    for(const [name,line] of [['header',1],['short',2],['time',2],['multiple',0]]){
      const result=run(name);assert.notEqual(result.status,0);
      assert.ok(result.stderr.includes(`${name}.zip: line ${line}:`),result.stderr);
      assert.ok(!result.stderr.includes('01-Aug-2023'));
    }
    const sample=run('sample');assert.equal(sample.status,0,sample.stderr);
    const report=JSON.parse(readFileSync(join(dir,'sample','coverage.json'))).products[0];
    assert.equal(report.records_read,40);assert.equal(report.records_in_box,0);
  }finally{rmSync(dir,{recursive:true,force:true});}
});

test('footprint solar comparison on a synthetic Horizons row',async()=>{
  const {compareFootprints}=await import('../benchmarks/environment/compare-footprint-sun.mjs');
  const report=compareFootprints([{product:'synthetic',utc:'1969-07-20T00:00:00Z',clat:0.67416,clon:23.47314,
    csunzen:89.637298,csunazi:88.689809}]);
  assert.equal(report.azimuth,'not comparable');
  const p=report.products.synthetic;assert.equal(p.zenith.count,1);assert.ok(p.zenith.maxAbsolute_deg<0.01);
  assert.ok(p.compassMinusCsunazi.maxAbsolute_deg<0.01);assert.equal(p.compassPlusCsunazi.constant,null);
});
