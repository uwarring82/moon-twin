// Browser-only regressions of the production GLSL sampler. Synthetic material
// input isolates seams, periodicity and filtering from terrain/lighting changes.
import * as T from '../explorer/vendor/three.module.min.js';
import {soilSamplingGLSL,surfaceAppearance} from '../explorer/surface-appearance.mjs';

export function checkSurfaceSampling() {
  const require=(condition,message)=>{if(!condition)throw Error(message);};
  const renderer=new T.WebGLRenderer({antialias:false});
  renderer.setSize(32,32,false);
  const pixels=new Uint8Array(32*32*4);
  for(let y=0;y<32;y++) for(let x=0;x<32;x++) {
    const value=Math.round(128+50*Math.sin(2*Math.PI*x/32)+30*Math.cos(2*Math.PI*y/16)+20*Math.sin(2*Math.PI*(x+y)/8));
    pixels.set([value,value,value,255],4*(y*32+x));
  }
  const texture=new T.DataTexture(pixels,32,32,T.RGBAFormat);
  texture.wrapS=texture.wrapT=T.MirroredRepeatWrapping;
  texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;
  texture.generateMipmaps=true;texture.needsUpdate=true;
  const material=new T.RawShaderMaterial({glslVersion:T.GLSL3,uniforms:{
    soil:{value:texture},centre:{value:new T.Vector2()},span:{value:0},blended:{value:true},fadeMode:{value:0},
  },vertexShader:`precision highp float;in vec3 position;out vec2 vUV;
    void main(){vUV=position.xy*.5+.5;gl_Position=vec4(position,1.);}`,
  fragmentShader:`precision highp float;precision highp int;
    in vec2 vUV;out vec4 colour;uniform sampler2D soil;
    uniform vec2 centre;uniform float span;uniform bool blended;uniform int fadeMode;
    ${soilSamplingGLSL}
    void main(){vec2 uv=centre+span*(vUV-.5);
      float h=blended?soilSample(uv):textureGrad(soil,uv,dFdx(uv),dFdy(uv)).r;
      if(fadeMode>0) {
        vec2 dx=dFdx(uv),dy=dFdy(uv);
        float weight=1.-smoothstep(${surfaceAppearance.detailFadeStartMPerPixel},${surfaceAppearance.detailFadeEndMPerPixel},${surfaceAppearance.detailFadeEndMPerPixel}*(.1+vUV.x*1.1));
        h=.5;
        if(fadeMode==1||weight>0.)h=soilSampleGrad(uv,dx,dy);
        vec2 slope=vec2(dFdx(h),dFdy(h))*weight;
        colour=vec4(mix(.5,h,weight),.5+slope.x,.5+slope.y,1.);return;
      }
      colour=vec4(h,h,h,1.);}`});
  const geometry=new T.PlaneGeometry(2,2),mesh=new T.Mesh(geometry,material),scene=new T.Scene();scene.add(mesh);
  const target=new T.WebGLRenderTarget(32,32,{depthBuffer:false,stencilBuffer:false});
  const camera=new T.Camera(),buffer=new Uint8Array(32*32*4);
  function render(x,y,span=0,blended=true,fadeMode=0) {
    material.uniforms.centre.value.set(x,y);material.uniforms.span.value=span;material.uniforms.blended.value=blended;
    material.uniforms.fadeMode.value=fadeMode;
    renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.readRenderTargetPixels(target,0,0,32,32,buffer);
    return Uint8Array.from(buffer);
  }
  const sample=(x,y,blended=true)=>render(x,y,0,blended)[4*(16*32+16)];
  try {
    let largestSeamStep=0,changedPairs=0;
    for(const boundary of [-4,-1,0,1,3]) for(const fraction of [.17,.43,.81]) {
      largestSeamStep=Math.max(largestSeamStep,
        Math.abs(sample(boundary-1e-5,fraction)-sample(boundary+1e-5,fraction)),
        Math.abs(sample(fraction,boundary-1e-5)-sample(fraction,boundary+1e-5)));
    }
    require(largestSeamStep<=1,'World-patch boundary introduces a visible sampler step');
    for(let i=0;i<12;i++) {
      const x=-2.3+i*.173,y=.37+i*.119;
      require(Math.abs(sample(x,y,false)-sample(x+2,y,false))<=1,'Synthetic control must repeat after two mirrored crops');
      if(Math.abs(sample(x,y)-sample(x+2,y))>3)changedPairs++;
    }
    require(changedPairs>=6,'Blended material retains the source crop repeat');
    const first=render(-1.3,.7,.15);
    for(let i=0;i<9;i++)render(-1.3+i*.01,.7,.15);
    const returned=render(-1.3,.7,.15);
    require(first.every((v,i)=>v===returned[i]),'Sampler is not deterministic on camera return');
    const tiny=render(-31.5,-19.5,4096),grey=[];
    for(let i=0;i<tiny.length;i+=4)grey.push(tiny[i]);
    const minifiedRange=Math.max(...grey)-Math.min(...grey);
    require(minifiedRange<=1,'Subpixel patch selection changes the minified texture mean');
    require(grey[0]>100&&grey[0]<150,'Synthetic mip mean is not retained');
    const always=render(-1.3,.7,.5,true,1),branched=render(-1.3,.7,.5,true,2);
    const fadeDifference=Math.max(...always.map((v,i)=>Math.abs(v-branched[i])));
    require(fadeDifference<=1,'Skipping fully faded taps changes visible colour or derivative shading at the branch boundary');
    require(branched.some((v,i)=>i%4===0&&Math.abs(v-128)>3),'Fade control must include resolved material');
    for(let y=0;y<32;y++)for(let x=28;x<32;x++)for(let channel=0;channel<3;channel++)
      require(Math.abs(branched[4*(y*32+x)+channel]-128)<=1,'Fully faded material is not neutral');
    require(renderer.getContext().getError()===0,'Surface sampler WebGL error');
    return {largest_seam_step_8bit:largestSeamStep,nonrepeating_pairs:changedPairs,
      minified_range_8bit:minifiedRange,camera_return_byte_identical:true,fade_branch_difference_8bit:fadeDifference,
      scope:'Production GLSL on synthetic texture; software rendering regression, not lunar reflectance validation'};
  } finally {
    geometry.dispose();material.dispose();texture.dispose();target.dispose();renderer.dispose();renderer.forceContextLoss();
  }
}
