// Browser-only numerical regressions of the production relief GLSL. Analytic
// slopes are compared with finite differences of the actual returned profile;
// the reference never reimplements its hash, interpolation, or slope formula.
import * as T from '../explorer/vendor/three.module.min.js';
import {surfaceRelief,surfaceReliefGLSL} from '../explorer/surface-appearance.mjs';

export function checkSurfaceRelief() {
  const require=(condition,message)=>{if(!condition)throw Error(message);};
  const grid=16,width=4*grid,height=grid;
  const renderer=new T.WebGLRenderer({antialias:false});
  renderer.setSize(width,height,false);
  const uniforms={
    centre:{value:new T.Vector2()},span:{value:0},pixelM:{value:0},mode:{value:0},
    periodM:{value:1},heightM:{value:1},angle:{value:0},
    derivePixel:{value:false},light:{value:new T.Vector3(1,.23,0).normalize()},
  };
  const material=new T.RawShaderMaterial({glslVersion:T.GLSL3,uniforms,
    vertexShader:`precision highp float;in vec3 position;out vec2 vUV;
      void main(){vUV=position.xy*.5+.5;gl_Position=vec4(position,1.);}`,
    fragmentShader:`precision highp float;precision highp int;
      in vec2 vUV;out vec4 colour;
      uniform vec2 centre;uniform float span,pixelM,periodM,heightM,angle;
      uniform int mode;uniform bool derivePixel;uniform vec3 light;
      ${surfaceReliefGLSL}
      void main(){
        // Four adjacent pixels transport four scalars for one sampled site.
        // Encoding float bits in RGBA8 needs no floating-point colour target.
        vec2 cell=vec2(floor(gl_FragCoord.x/4.)+.5,gl_FragCoord.y);
        vec2 site=centre+span*(cell/${grid.toFixed(1)}-.5);
        if(derivePixel)site=centre+span*(vUV-.5);
        float footprint=derivePixel?max(length(dFdx(site)),length(dFdy(site))):pixelM;
        float cs=cos(angle),sn=sin(angle);
        vec3 result=mode==0?soilReliefNoise(site):
          mode==1?soilReliefBand(site,footprint,periodM,heightM,mat2(cs,sn,-sn,cs)):
          soilReliefAt(site,footprint);
        vec3 normal=normalize(vec3(-result.y,1.,-result.z));
        vec4 values=vec4(result,max(0.,dot(normal,light)));
        float value=values[int(gl_FragCoord.x)%4];
        uint bits=floatBitsToUint(value);
        colour=vec4(float(bits&255u),float((bits>>8u)&255u),
          float((bits>>16u)&255u),float((bits>>24u)&255u))/255.;
      }`,depthTest:false,depthWrite:false});
  const geometry=new T.PlaneGeometry(2,2),mesh=new T.Mesh(geometry,material);
  const scene=new T.Scene();scene.add(mesh);
  const target=new T.WebGLRenderTarget(width,height,{depthBuffer:false,stencilBuffer:false});
  const camera=new T.Camera(),bytes=new Uint8Array(width*height*4);
  function render({centre=[-.37,.21],span=.6,pixelM=0,mode=2,
    band=surfaceRelief.bands[0],light=[1,.23,0],derivePixel=false}={}) {
    uniforms.centre.value.set(...centre);uniforms.span.value=span;
    uniforms.pixelM.value=pixelM;uniforms.mode.value=mode;
    uniforms.periodM.value=band.periodM;uniforms.heightM.value=band.heightM;
    uniforms.angle.value=band.rotation;uniforms.derivePixel.value=derivePixel;
    uniforms.light.value.set(...light).normalize();
    renderer.setRenderTarget(target);renderer.render(scene,camera);
    renderer.readRenderTargetPixels(target,0,0,width,height,bytes);
    const data=new DataView(bytes.buffer),values=new Float32Array(width*height);
    for(let i=0;i<values.length;i++)values[i]=data.getFloat32(4*i,true);
    require(values.every(Number.isFinite),'Relief shader returned a nonfinite value or invalid float encoding');
    return values;
  }
  const close=(a,b,tolerance,message)=>require(Math.abs(a-b)<=tolerance,message+`: ${a} versus ${b}`);
  try {
    // Both positive and negative positions occur in this grid. The plane has
    // fixed pixel footprint so the finite difference does not alter LOD.
    let largestGradientError=0;
    for(const mode of [0,1]) for(const band of mode===0?[surfaceRelief.bands[0]]:surfaceRelief.bands) {
      const step=mode===0?.002:band.periodM*.004,scale=mode===0?1:band.heightM;
      const options={mode,band,centre:[-.37,.21],span:1.2};
      const middle=render(options);
      for(const axis of [0,1]) {
        const low=[...options.centre],high=[...options.centre];low[axis]-=step;high[axis]+=step;
        const before=render({...options,centre:low}),after=render({...options,centre:high});
        for(let i=0;i<middle.length;i+=4) {
          const numerical=scale*(after[i]-before[i])/(2*step),analytic=middle[i+axis+1];
          const error=Math.abs(numerical-analytic);largestGradientError=Math.max(largestGradientError,error);
          close(analytic,numerical,mode===0?.0015:.0015+.008*Math.abs(analytic),
            'Analytic relief gradient disagrees with finite difference');
        }
      }
    }

    // Cross the simplex lattice edges: constant skewed x, constant skewed y and
    // the diagonal. The height may only change by its slope times the offset,
    // and the gradient must not jump.
    let largestSeamStep=0;
    const F=(Math.sqrt(3)-1)/2,offset=1e-5,t=.371;
    for(const k of [-4,-1,0,1,3]) for(const [point,axis] of [
      [[(k-t*F)/(1+F),t],0],[[t,(k-t*F)/(1+F)],1],[[t+k,t],0]]) {
      const low=[...point],high=[...point];low[axis]-=offset;high[axis]+=offset;
      const before=render({mode:0,centre:low,span:0}),after=render({mode:0,centre:high,span:0});
      const rise=offset*(before[1+axis]+after[1+axis]);
      const errors=[Math.abs(after[0]-before[0]-rise),
        Math.abs(after[1]-before[1]),Math.abs(after[2]-before[2])];
      largestSeamStep=Math.max(largestSeamStep,...errors);
      require(errors[0]<2e-5&&errors[1]<.01&&errors[2]<.01,
        'Noise height or analytic gradient is discontinuous at a lattice edge');
    }

    let largestFadeError=0;
    for(const band of surfaceRelief.bands) {
      const full=render({mode:1,band});
      for(const fraction of [0,.5,1]) {
        const pixelM=band.periodM*(surfaceRelief.fadeStartFraction+
          fraction*(surfaceRelief.fadeEndFraction-surfaceRelief.fadeStartFraction));
        const actual=render({mode:1,band,pixelM});
        // smoothstep is exactly 0, 1/2, 1 at the three queried boundaries.
        for(let i=0;i<actual.length;i++)if(i%4!==3) {
          const expected=full[i]*(1-fraction),error=Math.abs(actual[i]-expected);
          largestFadeError=Math.max(largestFadeError,error);
          close(actual[i],expected,2e-6,'A relief band does not fade height/profile and slopes together');
        }
      }
    }
    const farPixel=2*Math.max(...surfaceRelief.bands.map(b=>b.periodM*surfaceRelief.fadeEndFraction));
    const neutralLight=.23/Math.hypot(1,.23);
    for(const options of [{pixelM:farPixel},{span:farPixel*grid*2,derivePixel:true}]) {
      const far=render(options);
      for(let i=0;i<far.length;i++) {
        if(i%4===3)close(far[i],neutralLight,1e-6,'Unresolved relief changes flat-plane illumination');
        else require(far[i]===0,'Unresolved relief must have exactly neutral profile and slopes');
      }
    }

    const origin={centre:[-11.78,6.94],span:.6},first=render(origin);
    for(let i=1;i<=5;i++)render({centre:[origin.centre[0]+i*.173,origin.centre[1]-.119*i],span:.6});
    const returned=render(origin);
    require(first.every((v,i)=>Object.is(v,returned[i])),'Relief changes on returning to the same world location');
    const opposite=render({...origin,light:[-1,.23,0]});
    let changedLighting=0,largestSlope=0;
    // 11 bounds |noise gradient| × (0.2 + 4.2 n²); the sampled maximum is 10.3.
    const bound=surfaceRelief.bands.reduce((sum,b)=>sum+11*b.heightM/b.periodM,0);
    for(let i=0;i<first.length;i+=4) {
      for(let channel=0;channel<3;channel++)require(first[i+channel]===opposite[i+channel],
        'Changing illumination alters the world-space material field');
      if(Math.abs(first[i+3]-opposite[i+3])>.002)changedLighting++;
      const slope=Math.hypot(first[i+1],first[i+2]);largestSlope=Math.max(largestSlope,slope);
      require(slope<=bound+1e-6,'Relief gradient exceeds its analytic height/period bound');
      require(first[i+3]>=0&&first[i+3]<=1,'Synthetic Lambert illumination is outside its physical range');
    }
    require(changedLighting>grid*grid/4,'Resolved relief does not respond to changed low-Sun direction');
    require(largestSlope>.005,'Resolved relief became effectively flat');
    require(renderer.getContext().getError()===0,'Surface relief WebGL error');
    return {
      finite_difference_max_absolute_error:largestGradientError,
      cell_boundary_max_absolute_step:largestSeamStep,
      fade_max_absolute_error:largestFadeError,
      world_return_float_identical:true,
      unresolved_profile_and_slopes_zero:true,
      screen_derivative_minification_zero:true,
      illumination_responsive_sites:changedLighting,
      sampled_sites:grid*grid,largest_sampled_slope:largestSlope,
      scope:'Production relief GLSL on a synthetic plane; rendering regression, not surveyed microtopography or lunar reflectance validation',
    };
  } finally {
    geometry.dispose();material.dispose();target.dispose();renderer.dispose();renderer.forceContextLoss();
  }
}
