import * as T from './vendor/three.module.min.js';
import {displayScaleGLSL} from './display-scale.mjs';

// Capture every surface path before clipping/encoding, including unlit markers,
// custom multiplicative shadows and environment reflections. Never capture sky.
export const displayComparisonSupported=renderer=>
  ['EXT_color_buffer_float','EXT_color_buffer_half_float'].some(name=>renderer.extensions.has(name));

export function makeDisplayComparison(renderer) {
  let target=null;
  const size=new T.Vector2(),clear=new T.Color();
  const scene=new T.Scene(),camera=new T.Camera();
  const material=new T.ShaderMaterial({
    uniforms:{signal:{value:null},logarithmic:{value:false}},
    depthTest:false,depthWrite:false,transparent:true,toneMapped:false,
    vertexShader:`varying vec2 uvDisplay;
      void main() { uvDisplay=uv; gl_Position=vec4(position.xy,0.0,1.0); }`,
    fragmentShader:`uniform sampler2D signal; uniform bool logarithmic;
      varying vec2 uvDisplay;
      ${displayScaleGLSL}
      void main() {
        vec4 sampleValue=texture2D(signal,uvDisplay);
        // Transparent edge samples contain premultiplied surface radiance.
        vec3 colour=sampleValue.a>0.0 ? sampleValue.rgb/sampleValue.a : vec3(0.0);
        gl_FragColor=vec4(displayScale(colour,logarithmic),sampleValue.a);
        #include <colorspace_fragment>
      }`,
  });
  scene.add(new T.Mesh(new T.PlaneGeometry(2,2),material));
  return function render(surface,cameraSurface,scale) {
    if(scale==='off') { renderer.render(surface,cameraSurface); return; }
    renderer.getDrawingBufferSize(size);
    if(!target) target=new T.WebGLRenderTarget(size.x,size.y,{
      type:T.HalfFloatType,colorSpace:T.LinearSRGBColorSpace,
      minFilter:T.NearestFilter,magFilter:T.NearestFilter,samples:4,
    });
    target.setSize(size.x,size.y);
    const previous=renderer.getRenderTarget(),tone=renderer.toneMapping;
    const exposure=renderer.toneMappingExposure,alpha=renderer.getClearAlpha();
    renderer.getClearColor(clear);
    try {
      renderer.toneMapping=T.NoToneMapping;
      renderer.toneMappingExposure=1;
      renderer.setRenderTarget(target);
      renderer.setClearColor(0,0);
      renderer.clear();
      renderer.render(surface,cameraSurface);
    } finally {
      renderer.setRenderTarget(previous);
      renderer.setClearColor(clear,alpha);
      renderer.toneMapping=tone;
      renderer.toneMappingExposure=exposure;
    }
    material.uniforms.signal.value=target.texture;
    material.uniforms.logarithmic.value=scale==='logarithmic';
    renderer.render(scene,camera);
  };
}
