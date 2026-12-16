import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {RegolithColumn,CONSTANTS as C,rho,Kc,capacity,conductivity,albedo,enthalpy} from './regolith-column.mjs';
import {createForcing} from './forcing.mjs';
import {slabStep,runCase} from './run-env.mjs';
import {solarAt} from '../../explorer/ephemeris.mjs';
import {soilAt} from '../../explorer/soil.mjs';
import {score,scoreFiles,RULES} from './score-b104.mjs';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
const near=(a,b,tol)=>assert.ok(Math.abs(a-b)<=tol,`${a} versus ${b}, tolerance ${tol}`);

test('specified property formulas and input validation',()=>{
  assert.ok(Object.isFrozen(C));near(rho(0),1100,1e-12);near(rho(100),1800,1e-12);
  near(Kc(0),7.4e-4,1e-15);near(Kc(100),3.4e-3,1e-15);
  for(const T of [100,300])near(capacity(T),-3.6125+2.7431*T+2.3616e-3*T**2-1.2340e-5*T**3+8.9093e-9*T**4,1e-10);
  near(conductivity(0,350),7.4e-4*3.7,1e-15);near(albedo(0),0.12,1e-15);
  for(const fn of [()=>rho(-1),()=>capacity(0),()=>conductivity(0,NaN),()=>new RegolithColumn({dt:0}),()=>new RegolithColumn({H:Infinity}),()=>createForcing({latitude:91}),()=>createForcing()(NaN)])assert.throws(fn,RangeError);
});

test('no sunlight converges to geothermal radiative equilibrium and steady flux',()=>{
  const expected=(C.Q/(C.emissivity*C.sigma))**0.25;
  const c=new RegolithColumn({initialTemperature:expected});
  const result=c.equilibrate(()=>({incidentOnSurface:0,incidence:0}),{tolerance:1e-5,maxPeriods:250});
  assert.ok(result.converged);near(c.T[0],expected,0.002);
  near(C.emissivity*C.sigma*c.T[0]**4,C.Q,1e-5);
  for(const f of c.fluxes())near(f,-C.Q,1e-5);
  // Independent continuous Q/K quadrature, not the discrete face equation.
  let t=expected,z=0;
  for(let i=1;i<c.z.length;i++){
    const n=Math.ceil((c.z[i]-z)/0.0005),dz=(c.z[i]-z)/n;
    for(let k=0;k<n;k++){const mid=t+C.Q/conductivity(z,t)*dz/2;t+=C.Q/conductivity(z+dz/2,mid)*dz;z+=dz;}
    near(c.T[i],t,0.25);
  }
});

test('periodic flux balance, time-step and grid convergence',()=>{
  const forcing=createForcing();
  function solve(options){
    const c=new RegolithColumn(options),r=c.equilibrate(forcing);assert.ok(r.converged);
    const result=c.cycle(forcing);
    for(let i=0;i<result.flux.length;i++)if((c.z[i]+c.z[i+1])/2>0.5)near(result.flux[i],-C.Q,C.Q*0.1);
    const noon=c.T[0];
    // t=3P/4 is sunrise; sample immediately before central-ray sunrise.
    const end=3*C.P/4-1800;
    for(let t=0;t<end;){const dt=Math.min(c.dt,end-t);t+=dt;c.step(forcing(t),dt);}
    return {noon,predawn:c.T[0]};
  }
  const base=solve({}),half=solve({dt:900}),fine=solve({refinement:2});
  for(const key of ['noon','predawn']){near(base[key],half[key],1);near(base[key],fine[key],1);}
});

test('dated arbitrary-site frame reproduces Apollo 11 solar geometry',()=>{
  const f=createForcing({mode:'dated',latitude:0.67416,longitude:23.47314});
  for(const epoch of ['1969-07-21T18:00:00Z','2023-08-24T00:00:00Z','2025-03-14T06:58:51Z']){
    const date=new Date(epoch),a=f(date),b=solarAt(date).sun;
    near(a.sunAltitude*180/Math.PI,b.altitude,0.01);
    near(a.sunAzimuth*180/Math.PI,b.azimuth,0.01);
  }
});

test('finite disc, slope geometry, and periodicity',()=>{
  const flat=createForcing(),slope=createForcing({latitude:45,slope:45,slopeAzimuth:180});
  near(slope(0).incidence,0,1e-7);near(flat(0).incidentOnSurface,1361,1e-8);
  near(flat(C.P).incidentOnSurface,flat(0).incidentOnSurface,1e-8);
  assert.equal(flat(C.P/2).incidentOnSurface,0);
  assert.ok(flat(C.P/4-100).incidentOnSurface>0);
});

test('slab matches soilAt for the same non-eclipse flat patch forcing',()=>{
  const ms=Date.parse('1969-07-21T18:00:00Z');
  const f=createForcing({mode:'dated',latitude:0.67416,longitude:23.47314});let t=240;
  for(let time=ms-48*3600000+300000;time<=ms;time+=300000)t=slabStep(t,f(time/1000).incidentOnSurface,300);
  const reference=soilAt(ms,{normal:[0,1,0],horizon:Array(48).fill(0)});
  near(t,reference.temperature,0.5);
});

test('enthalpy balances boundary energy over a converged flat 26-degree cycle',t=>{
  const c=new RegolithColumn(),forcing=createForcing({latitude:26});
  assert.ok(c.equilibrate(forcing,{tolerance:1e-5,maxPeriods:1000}).converged);
  const energy=()=>c.T.reduce((sum,T,i)=>sum+rho(c.z[i],c.H)*c.vol[i]*enthalpy(T),0);
  const before=energy();let boundary=0,flux=0;
  for(let time=0;time<C.P;){const dt=Math.min(c.dt,C.P-time);time+=dt;const f=forcing(time);c.step(f,dt);
    boundary+=((1-albedo(f.incidence))*f.incidentOnSurface-C.emissivity*C.sigma*c.T[0]**4+C.Q)*dt;
    flux+=c.fluxes()[0]*dt;
  }
  const error=(energy()-before-boundary)/C.P,meanFlux=flux/C.P;
  t.diagnostic(JSON.stringify({energy_error_W_m2:error,mean_surface_conductive_flux_W_m2:meanFlux,flux_error_W_m2:meanFlux+C.Q}));
  near(error,0,1e-4);near(meanFlux,-C.Q,0.001);
});

const window=['2023-08-24T00:00:00Z','2023-09-02T23:59:59Z'];
const sample=(sensor,depth_m,temperature_K,utc=window[0])=>({sensor,depth_m,temperature_K,utc});
const obs=samples=>({case_id:'B104',source:{kind:'pradan',reference:'synthetic'},samples});
const prediction=()=>({case_id:'B104',role:'candidate',depths_m:[0,0.1],predictions:[
  {utc:window[0],temperature_K:[100,200],slabSurface_K:120},
  {utc:window[1],temperature_K:[200,400],slabSurface_K:220}
]});
test('frozen scorer: bilinear interpolation, all finite samples, maxima, slab ties and roles',()=>{
  const mid=new Date((Date.parse(window[0])+Date.parse(window[1]))/2).toISOString();
  const p=prediction(),o=obs([sample('B',0,90),sample('A',0,110),sample('deep',0.05,200,mid),
    sample('deep',0.05,300,window[1]),sample('sky',-0.01,50),sample('A',0,null),sample('A',0,Infinity),
    sample('ignored',99,5,'2020-01-01T00:00:00Z')]);
  const result=score({runs:[p,{...p,role:'sensitivity'}]},o,window),r=result.runs[0];
  assert.deepEqual(result.rules,RULES);assert.deepEqual(result.runs.map(r=>r.role),['candidate','sensitivity']);
  assert.deepEqual(result.counts,{total:8,outside_window:1,inside_window:7,null_or_non_finite:2,finite:5});
  near(r.primary.rms_K,Math.sqrt((100+100+625)/4),1e-10);assert.equal(r.primary.n,4);
  const deep=r.primary.sensors.find(s=>s.sensor==='deep');near(deep.mean_signed_residual_K,12.5,1e-10);
  assert.deepEqual(deep.observed_maximum,{temperature_K:300,utc:new Date(window[1]).toISOString()});
  assert.equal(deep.maximum_difference_K,0);assert.equal(deep.maximum_time_difference_s,0);
  assert.equal(r.above_surface.sensors[0].rms_K,50);assert.equal(r.slab.sensor,'A');assert.equal(r.slab.rms_K,10);
});
test('scorer maxima use chronological first ties and same finite observation times',()=>{
  const p=prediction();p.predictions[1].temperature_K=[100,400];
  const r=score(p,obs([sample('A',0,50,window[1]),sample('A',0,50),sample('missing',0.1,null)]),window).runs[0];
  assert.equal(r.primary.sensors[0].model_maximum.utc,new Date(window[0]).toISOString());
  assert.equal(r.primary.sensors[0].observed_maximum.utc,new Date(window[0]).toISOString());
  assert.equal(r.primary.sensors[1].n,0);assert.equal(r.primary.sensors[1].rms_K,null);
  const q=score(prediction(),obs([sample('A',0,500),sample('A',0,100,window[1])]),window).runs[0].primary.sensors[0];
  assert.equal(q.maximum_difference_K,-300);assert.equal(q.maximum_time_difference_s,(Date.parse(window[1])-Date.parse(window[0]))/1000);
});
test('scorer rejects inconsistent sensor depth, deep sensors and extrapolation',()=>{
  for(const samples of [[sample('A',0,1),sample('A',0.1,2)],[sample('A',0.11,1)],[sample('A',0.11,null)]])
    assert.throws(()=>score(prediction(),obs(samples),window),RangeError);
  const p=prediction();p.predictions[0].utc='2023-08-25T00:00:00Z';
  assert.throws(()=>score(p,obs([sample('A',0,1)]),window),RangeError);
  p.predictions.reverse();assert.throws(()=>score(p,obs([]),window),RangeError);
  assert.throws(()=>score(prediction(),{...obs([]),case_id:'B102'},window),RangeError);
});
test('scoring CLI hashes both inputs and leaves them unchanged',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'b104-score-'));
  try{
    const p=join(dir,'p.json'),o=join(dir,'o.json'),pb=JSON.stringify({runs:[prediction(),{...prediction(),role:'sensitivity'}]}),ob=JSON.stringify(obs([sample('A',0,90)]));
    await writeFile(p,pb);await writeFile(o,ob);
    const result=JSON.parse(execFileSync(process.execPath,[fileURLToPath(new URL('./score-b104.mjs',import.meta.url)),'--predictions',p,'--obs',o],{encoding:'utf8'}));
    const hash=s=>createHash('sha256').update(s).digest('hex');
    assert.deepEqual(result.sha256,{predictions:hash(pb),obs:hash(ob)});
    assert.equal(result.runs.length,2);assert.equal(await readFile(p,'utf8'),pb);assert.equal(await readFile(o,'utf8'),ob);
    assert.deepEqual(await scoreFiles(p,o),result);
  }finally{await rm(dir,{recursive:true,force:true});}
});
test('reference identity is validated and output has provenance; B104 reaches exact end',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'env-reference-')),file=join(dir,'obs.json');
  try{
    await writeFile(file,JSON.stringify({case_id:'B102',window_utc:window,sensors:[]}));
    await assert.rejects(runCase({caseId:'B104',obs:file}),RangeError);
    await writeFile(file,JSON.stringify({case_id:'B104',window_utc:[window[0],window[0]],sensors:[]}));
    await assert.rejects(runCase({caseId:'B104',obs:file}),RangeError);
    const bytes=JSON.stringify({case_id:'B104',window_utc:window,sensors:[]});await writeFile(file,bytes);
    const result=await runCase({caseId:'B104',obs:file,commit:'synthetic-commit'});
    assert.equal(result.model_commit,'synthetic-commit');assert.ok(Number.isFinite(Date.parse(result.generated)));
    assert.equal(result.sha256.obs,createHash('sha256').update(bytes).digest('hex'));
    assert.equal(Date.parse(result.predictions.at(-1).utc),Date.parse(window[1]));
    assert.equal((Date.parse(result.predictions.at(-1).utc)-Date.parse(result.predictions.at(-2).utc))/1000,1799);
    assert.deepEqual(result.depths_m,[0,.005,.01,.015,.02,.03,.04,.05,.06,.07,.08,.09,.10,.11,.12]);
  }finally{await rm(dir,{recursive:true,force:true});}
});

test('Apollo reduction retains flagged finite values and reports finite UTC coverage',()=>{
  const script=fileURLToPath(new URL('./reduce-apollo-hfe.py',import.meta.url));
  const code=`import runpy, sys, json
m = runpy.run_path(sys.argv[1])
data = b'''Time,depth,sensor,T,flags
1973-07-01T00:00:00Z,80,A,100,0
1973-07-01T12:00:00Z,80,A,200,1
1973-07-02T00:00:00Z,80,A,300,1
1973-07-03T00:00:00Z,80,A,nan,1
1973-07-04T00:00:00Z,80,A,inf,0
1973-07-05T00:00:00Z,80,A,-inf,0
1973-07-06T00:00:00Z,90,B,nan,1
1973-06-30T23:59:59Z,80,A,900,0
1973-07-01T00:00:00Z,79,shallow,900,0
'''
print(json.dumps(m['reduce_table'](data, 'a15p1', '1973-07-01T00:00:00Z', '1974-06-30T23:59:59Z'), allow_nan=False))`;
  const [a,b]=JSON.parse(execFileSync('python3',['-I','-c',code,script],{encoding:'utf8'}));
  assert.equal(a.median_K,200);assert.equal(a.rows,6);assert.equal(a.finite_rows,3);assert.equal(a.non_finite_rows,3);
  assert.equal(a.flagged_rows,3);assert.equal(a.finite_flagged_rows,2);assert.equal(a.distinct_utc_days,2);
  assert.equal(a.first_utc,'1973-07-01T00:00:00Z');assert.equal(a.last_utc,'1973-07-02T00:00:00Z');
  assert.equal(b.median_K,null);assert.equal(b.first_utc,null);assert.equal(b.last_utc,null);assert.equal(b.distinct_utc_days,0);
});

test('scorer counts zero and negative finite temperatures without filtering',()=>{
  const result=score(prediction(),obs([sample('A',0,0),sample('A',0,-100),sample('A',0,NaN)]),window).runs[0];
  assert.equal(result.primary.n,2);near(result.primary.rms_K,Math.sqrt(25000),1e-10);
  assert.equal(result.primary.sensors[0].null_or_non_finite,1);
});

