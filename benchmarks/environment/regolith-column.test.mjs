import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {RegolithColumn,CONSTANTS as C,rho,Kc,capacity,conductivity,albedo} from './regolith-column.mjs';
import {createForcing} from './forcing.mjs';
import {slabStep,runCase} from './run-env.mjs';
import {solarAt} from '../../explorer/ephemeris.mjs';
import {soilAt} from '../../explorer/soil.mjs';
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

test('B104 refuses observations before opening the file, including CLI',async()=>{
  await assert.rejects(runCase({caseId:'B104',obs:'does-not-exist.json'}),/holdout is not unblinded/);
  assert.throws(()=>execFileSync(process.execPath,[fileURLToPath(new URL('./run-env.mjs',import.meta.url)),'--case','B104','--obs','does-not-exist.json'],{stdio:'pipe'}),e=>e.status===1&&/holdout is not unblinded/.test(e.stderr.toString()));
});
