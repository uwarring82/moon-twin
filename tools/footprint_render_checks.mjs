// Browser-only regressions of the production boot-print fragment shader.
// Measure its grayscale modulation in RGBA8, before ground compositing.
import * as T from '../explorer/vendor/three.module.min.js';
import {footprintAppearance as A,makeFragmentShader} from '../explorer/footprints.mjs';

export function checkFootprintShadows() {
  const require=(condition,message)=>{if(!condition)throw Error(message);};
  const renderer=new T.WebGLRenderer({antialias:false,alpha:true});
  let geometry,material,unshadowedMaterial,target;
  try {
    renderer.setPixelRatio(1);
    renderer.setSize(256,512,false);
    renderer.setClearColor(0,0);
    const span=[.256,.512],nearSize=[256,512],farSize=[32,64];
    const pixelMetres=([width,height])=>Math.hypot(span[0]/width,span[1]/height);
    require(pixelMetres(nearSize)<A.shadowFadeStart,'Near render must resolve cast shadows');
    require(pixelMetres(farSize)>A.shadowFadeEnd,'Far render must be beyond the shadow fade');

    const uniforms={span:{value:new T.Vector2(...span)},
      light:{value:new T.Vector3()},sunWorld:{value:new T.Vector3()}};
    const vertexShader=`
      uniform vec2 span;uniform vec3 light;
      varying vec2 soleMetres;varying float soleSide;varying vec3 sunLocal;
      void main(){
        // One right print at the origin: local x across the boot, y heel to toe,
        // z up. The flat world frame is (world X, -world Z, world Y).
        soleMetres=position.xy*.5*span;soleSide=1.;sunLocal=light;
        gl_Position=vec4(position.xy,0.,1.);
      }`;
    const fragmentShader=makeFragmentShader();
    // Keep the entire production shader, including normals, rib filtering and
    // fade. The reference bypasses only the visibility call; fail if it moves.
    const marchCall='sunVisibility(soleMetres, ribDetail)';
    require(fragmentShader.split(marchCall).length===2,
      'Expected exactly one production shadow-march call for the disabled reference');
    const options={uniforms,vertexShader,depthTest:false,depthWrite:false,
      blending:T.NoBlending,toneMapped:false};
    material=new T.ShaderMaterial({...options,fragmentShader});
    unshadowedMaterial=new T.ShaderMaterial({...options,
      fragmentShader:fragmentShader.replace(marchCall,'1.0')});
    geometry=new T.PlaneGeometry(2,2);
    const mesh=new T.Mesh(geometry,material);mesh.frustumCulled=false;
    const scene=new T.Scene();scene.add(mesh);
    const camera=new T.Camera();
    target=new T.WebGLRenderTarget(...nearSize,{depthBuffer:false,stencilBuffer:false,
      minFilter:T.NearestFilter,magFilter:T.NearestFilter});

    function render(light,size=nearSize,shadows=true) {
      const [width,height]=size;
      uniforms.light.value.set(...light).normalize();
      const sun=uniforms.light.value;
      uniforms.sunWorld.value.set(sun.x,sun.z,-sun.y);
      mesh.material=shadows?material:unshadowedMaterial;
      target.setSize(width,height);
      renderer.setRenderTarget(target);renderer.render(scene,camera);
      const bytes=new Uint8Array(width*height*4);
      renderer.readRenderTargetPixels(target,0,0,width,height,bytes);
      // Protect valid shader execution/readback, including the distant pair.
      require(renderer.getContext().getError()===0,'Footprint shadow WebGL error');
      for(let i=0;i<bytes.length;i+=4)require(bytes[i+3]===255&&
        bytes[i]===bytes[i+1]&&bytes[i]===bytes[i+2],
      'Footprint shader must cover the target with opaque grayscale modulation');
      return {bytes,width,height};
    }
    // readPixels starts at the lower left, just like soleMetres in the vertex
    // shader. All masks are conservative interior rectangles, excluding rims.
    function mean(frame,inside) {
      let sum=0,count=0;
      for(let y=0;y<frame.height;y++)for(let x=0;x<frame.width;x++) {
        const px=((x+.5)/frame.width-.5)*span[0];
        const py=((y+.5)/frame.height-.5)*span[1];
        if(inside(px,py)) {sum+=frame.bytes[4*(y*frame.width+x)]/255;count++;}
      }
      require(count>=32,'Footprint measurement mask has too few samples');
      return sum/count;
    }
    const interior=(x,y)=>Math.abs(x)<.35*A.width&&Math.abs(y)<.35*A.length;
    const awayFacing=(x,y)=>x>.25*A.width&&x<.375*A.width&&Math.abs(y)<.24*A.length;
    const sunFacing=(x,y)=>awayFacing(-x,y);
    function ribVariation(frame) {
      // Ribs run across x; average along them, then measure RMS variation
      // across successive y rows. The centre excludes wall/end shadows.
      const rows=[];
      for(let y=0;y<frame.height;y++) {
        const py=((y+.5)/frame.height-.5)*span[1];
        if(Math.abs(py)>=.2*A.length)continue;
        let sum=0,count=0;
        for(let x=0;x<frame.width;x++) {
          const px=((x+.5)/frame.width-.5)*span[0];
          if(Math.abs(px)<.05*A.width) {sum+=frame.bytes[4*(y*frame.width+x)]/255;count++;}
        }
        require(count>=8,'Rib profile has too few samples along a rib');
        rows.push(sum/count);
      }
      require(rows.length>=64,'Rib profile has too few rows across the ribs');
      const average=rows.reduce((sum,v)=>sum+v,0)/rows.length;
      return Math.sqrt(rows.reduce((sum,v)=>sum+(v-average)**2,0)/rows.length);
    }

    const lowSun=[1,0,.25],highSun=[0,0,1];
    const low=render(lowSun),high=render(highSun);
    const dark=mean(low,awayFacing),lit=mean(low,sunFacing);
    const lowMean=mean(low,interior),highMean=mean(high,interior);
    const wallMargin=8/255,meanMargin=4/255,ribMargin=4/255,fadeTolerance=1/255;
    // A recessed wall facing away from the Sun shadows the adjacent floor;
    // low sunlight also leaves more of the interior in shadow than high Sun.
    // For a depression that wall is on the +x (Sun-near) side, not the -x side.
    require(lit-dark>wallMargin,
      `Away-facing wall must be darker by >${wallMargin}: lit ${lit}, dark ${dark}`);
    require(highMean-lowMean>meanMargin,
      `Low-Sun interior must be darker by >${meanMargin}: high ${highMean}, low ${lowMean}`);

    // Grazing light across the ribs reveals their relief and cast shadows;
    // light along the ribs should produce a weaker heel-to-toe stripe profile.
    const across=render([0,1,.25]);
    const acrossVariation=ribVariation(across),alongVariation=ribVariation(low);
    require(acrossVariation-alongVariation>ribMargin,
      `Across-rib RMS variation must exceed along-rib by >${ribMargin}: ${acrossVariation} versus ${alongVariation}`);

    // Unresolved prints must lose the march contribution, while resolved
    // prints retain it. Real pixel derivatives drive both shadow and rib LOD.
    const nearReference=render(lowSun,nearSize,false);
    const nearShadow=mean(nearReference,awayFacing)-dark;
    require(nearShadow>wallMargin,
      `Resolved shadow march must darken the wall region by >${wallMargin}: ${nearShadow}`);
    const far=render(lowSun,farSize),farReference=render(lowSun,farSize,false);
    let farDifference=0;
    for(let i=0;i<far.bytes.length;i++)farDifference=Math.max(farDifference,
      Math.abs(far.bytes[i]-farReference.bytes[i])/255);
    require(farDifference<=fadeTolerance,
      `Shadow march must contribute nothing beyond shadowFadeEnd (1/255 tolerance): ${farDifference}`);

    // Rendering, target resizing and readback must leave the GL state healthy.
    require(renderer.getContext().getError()===0,'Footprint shadow WebGL error');
    return {
      away_facing_wall_mean:dark,sun_facing_wall_mean:lit,wall_contrast:lit-dark,
      low_sun_interior_mean:lowMean,high_sun_interior_mean:highMean,
      across_rib_rms_variation:acrossVariation,along_rib_rms_variation:alongVariation,
      resolved_shadow_darkening:nearShadow,unresolved_max_channel_difference:farDifference,
      near_pixel_metres:pixelMetres(nearSize),far_pixel_metres:pixelMetres(farSize),
      wall_margin:wallMargin,interior_margin:meanMargin,rib_margin:ribMargin,
      fade_tolerance:fadeTolerance,webgl_error:0,
      scope:'Production footprint fragment GLSL on one fixed, flat right print; RGBA8 modulation before ground blending, not terrain placement or lunar reflectance validation',
    };
  } finally {
    geometry?.dispose();material?.dispose();unshadowedMaterial?.dispose();target?.dispose();
    renderer.dispose();renderer.forceContextLoss();
  }
}
