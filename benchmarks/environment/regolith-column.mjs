// SI constants: Hayne et al. 2017, doi:10.1002/2017JE005387,
// arXiv:1711.00977 appendix and the authors' heat1d code. No fitted values.
export const CONSTANTS=Object.freeze({rhoS:1100,rhoD:1800,H:0.06,Ks:7.4e-4,Kd:3.4e-3,chi:2.7,
  c0:-3.6125,c1:2.7431,c2:2.3616e-3,c3:-1.2340e-5,c4:8.9093e-9,
  emissivity:0.95,sigma:5.670374419e-8,A0:0.12,a:0.06,b:0.25,Q:0.018,solarFlux:1361,
  referenceTemperature:350,skinTemperature:250,dzDivisor:10,P:2.55024e6,growth:1.2,zMax:6,zc:0.5,dt:1800});
const C=CONSTANTS;
export function range(x,min,max=Infinity,name='value') {
  if(!Number.isFinite(x)||x<min||x>max)throw new RangeError(`${name} must be finite in [${min}, ${max}]`);
  return x;
}
export function rho(z,H=C.H){range(z,0);range(H,1e-6);return C.rhoD-(C.rhoD-C.rhoS)*Math.exp(-z/H);}
export function Kc(z,H=C.H){return C.Kd-(C.Kd-C.Ks)*(C.rhoD-rho(z,H))/(C.rhoD-C.rhoS);}
export function capacity(T){range(T,1,1000);return C.c0+T*(C.c1+T*(C.c2+T*(C.c3+T*C.c4)));}
// Specific enthalpy (J/kg), analytic integral of capacity; arbitrary zero at 0 K.
export function enthalpy(T){range(T,1,1000);return T*(C.c0+T*(C.c1/2+T*(C.c2/3+T*(C.c3/4+T*C.c4/5))));}
export function conductivity(z,T,H=C.H){range(T,1,1000);return Kc(z,H)*(1+C.chi*(T/C.referenceTemperature)**3);}
export function albedo(theta){range(theta,0,Math.PI);return Math.min(1,Math.max(0,C.A0+C.a*(theta/(Math.PI/4))**3+C.b*(theta/(Math.PI/2))**8));}
export class RegolithColumn {
  constructor({H=C.H,zMax=C.zMax,zc=C.zc,dt=C.dt,refinement=1,initialTemperature=250}={}) {
    range(H,1e-6,1);range(zMax,0.1,100);range(zc,0.01,zMax);range(dt,1,86400);range(refinement,1,10);range(initialTemperature,2,900);
    Object.assign(this,{H,zMax,zc,dt,refinement});
    const zs=Math.sqrt(conductivity(0,C.skinTemperature,H)/(rho(0,H)*capacity(C.skinTemperature))*C.P/Math.PI);
    this.z=[0];let dz=zs/C.dzDivisor/refinement;
    while(this.z.at(-1)<zMax){this.z.push(this.z.at(-1)+dz);dz*=C.growth**(1/refinement);}
    this.T=this.z.map(()=>initialTemperature);this.match=this.z.findIndex(z=>z>=zc);
    // Massless radiating boundary. First material volume extends to z=0.
    this.vol=this.z.map((z,i,a)=>i===0?0:i===a.length-1?(z-a[i-1])/2:(z+a[i+1])/2-(i===1?0:(a[i-1]+z)/2));
  }
  conductances(T=this.T){return this.z.slice(1).map((z,j)=>2/(1/conductivity(this.z[j],T[j],this.H)+1/conductivity(z,T[j+1],this.H))/(z-this.z[j]));}
  fluxes(){return this.conductances().map((g,i)=>g*(this.T[i]-this.T[i+1]));}
  step(forcing,dt=this.dt){
    range(dt,1e-6,86400);range(forcing.incidentOnSurface,0,1e6);range(forcing.incidence,0,Math.PI);
    const absorbed=(1-albedo(forcing.incidence))*forcing.incidentOnSurface,old=this.T,n=old.length;
    let t=old.slice();
    for(let iteration=0;iteration<60;iteration++){
      const g=this.conductances(t),a=new Float64Array(n),b=new Float64Array(n),d=new Float64Array(n),upper=new Float64Array(n),e=C.emissivity*C.sigma;
      b[0]=4*e*t[0]**3+g[0];upper[0]=-g[0];d[0]=absorbed+3*e*t[0]**4;
      for(let i=1;i<n;i++){
        const mass=rho(this.z[i],this.H)*capacity(t[i])*this.vol[i]/dt;
        a[i]=-g[i-1];upper[i]=i<n-1?-g[i]:0;b[i]=mass-a[i]-upper[i];d[i]=mass*t[i]-rho(this.z[i],this.H)*this.vol[i]/dt*(enthalpy(t[i])-enthalpy(old[i]))+(i===n-1?C.Q:0);
      }
      for(let i=1;i<n;i++){const f=a[i]/b[i-1];b[i]-=f*upper[i-1];d[i]-=f*d[i-1];}
      const next=new Array(n);next[n-1]=d[n-1]/b[n-1];
      for(let i=n-2;i>=0;i--)next[i]=(d[i]-upper[i]*next[i+1])/b[i];
      let error=0;for(let i=0;i<n;i++){range(next[i],2,900,'solved temperature');error=Math.max(error,Math.abs(next[i]-t[i]));}
      t=next;if(error<1e-7){this.T=t;return t;}
    }
    throw new RangeError('Nonlinear solve failed to converge');
  }
  at(depth,temperatures=this.T){
    range(depth,0,this.z.at(-1),'depth');const i=this.z.findIndex(z=>z>=depth);
    if(i===0)return temperatures[0];const f=(depth-this.z[i-1])/(this.z[i]-this.z[i-1]);return temperatures[i-1]*(1-f)+temperatures[i]*f;
  }
  cycle(forcing,{period=C.P,start=0}={}){
    range(period,1);range(start,-1e13,1e13);const mean=this.T.map(()=>0),flux=this.z.slice(1).map(()=>0);
    for(let t=0;t<period;){const dt=Math.min(this.dt,period-t);t+=dt;this.step(forcing(start+t),dt);
      this.T.forEach((v,i)=>mean[i]+=v*dt/period);this.fluxes().forEach((v,i)=>flux[i]+=v*dt/period);}
    return {mean,flux};
  }
  equilibrate(forcing,{period=C.P,maxPeriods=500,tolerance=0.001}={}){
    range(period,1);range(maxPeriods,1,10000);if(!Number.isInteger(maxPeriods))throw new RangeError('integer maxPeriods required');range(tolerance,1e-8,1);
    const history=[];let previous=null,result;
    for(let p=1;p<=maxPeriods;p++){
      const before=this.T.slice();result=this.cycle(forcing,{period});const target=result.mean.slice();
      // Q/K integrated with the FV harmonic face resistance; preserve anomalies.
      for(let i=this.match+1;i<target.length;i++){
        let v=target[i-1];const dz=this.z[i]-this.z[i-1];
        for(let k=0;k<12;k++)v=target[i-1]+C.Q*dz/2*(1/conductivity(this.z[i-1],target[i-1],this.H)+1/conductivity(this.z[i],v,this.H));
        target[i]=v;this.T[i]+=v-result.mean[i];
      }
      const change=Math.max(...this.T.map((v,i)=>Math.abs(v-before[i])),...(previous?result.mean.map((v,i)=>Math.abs(v-previous[i])):[Infinity]));
      history.push({period:p,maxChange_K:Number.isFinite(change)?change:null});previous=result.mean;
      if(change<tolerance)return {...result,history,converged:true};
    }
    return {...result,history,converged:false};
  }
}
