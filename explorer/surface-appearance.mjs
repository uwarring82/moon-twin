// Display parameters, not a measured particle-size distribution or calibrated
// BRDF. The retained AS11-45-6700 crop inherits an adopted 66 × 53 mm scale;
// crop coordinates are not retained. Fines below its nominal ~0.17 mm texels
// are represented by roughness rather than enlarged grains.
// Evidence, interpretation and open calibration: docs/assumptions.html#optics.
export const surfaceAppearance=Object.freeze({
  cropWidthM:.066,
  cropDepthM:.053,
  // Three.js bumpScale is an uncalibrated shading strength, not metres of displacement.
  bumpStrength:.00018,
  broadPeriodM:27.1,
  aggregatePeriodM:.22,
  broadContrast:.12,
  aggregateContrast:.18,
  grainContrast:.36,
  meanMultiplier:1.16,
  detailFadeStartMPerPixel:.00045,
  detailFadeEndMPerPixel:.003,
  aggregateFadeStartMPerPixel:.004,
  aggregateFadeEndMPerPixel:.03,
  // Four translated samples blend over one adopted crop in each direction.
  // No rescaling, grain enlargement, histogram reconstruction or physical fit.
  patchBlendSpanCrops:1,
});

// Keep relief, colour and footprint tiles on exactly the same metre-based UVs.
export const surfaceUV=(x,z)=>[x/surfaceAppearance.cropWidthM,-z/surfaceAppearance.cropDepthM];

// Continuous, world-anchored patch blending. Explicit pre-hash gradients keep
// mip selection independent of the discrete patch indices at their borders.
// Integer hashing is deterministic on WebGL2; no camera/time seed is involved.
// This simple convex blend reduces contrast; it does not preserve the source
// histogram or claim to synthesize a measured grain population.
export const soilSamplingGLSL=`
  vec2 soilPatchOffset(ivec2 cell) {
    uvec2 p=uvec2(cell);
    uint h=(p.x*1664525u+p.y*1013904223u)^2246822519u;
    h=(h^(h>>16u))*2246822519u; h=(h^(h>>13u))*3266489917u;
    uint k=(h^(h>>16u))*668265263u;
    return 2.*vec2(h&16777215u,k&16777215u)/16777216.;
  }
  float soilSampleGrad(vec2 uv,vec2 dx,vec2 dy) {
    vec2 patchUV=uv/${surfaceAppearance.patchBlendSpanCrops.toFixed(1)};
    ivec2 cell=ivec2(floor(patchUV));
    vec2 f=fract(patchUV);f=f*f*(3.-2.*f);
    float a=textureGrad(soil,uv+soilPatchOffset(cell),dx,dy).r;
    float b=textureGrad(soil,uv+soilPatchOffset(cell+ivec2(1,0)),dx,dy).r;
    float c=textureGrad(soil,uv+soilPatchOffset(cell+ivec2(0,1)),dx,dy).r;
    float d=textureGrad(soil,uv+soilPatchOffset(cell+ivec2(1,1)),dx,dy).r;
    return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
  }
  float soilSample(vec2 uv) {
    return soilSampleGrad(uv,dFdx(uv),dFdy(uv));
  }
`;

// Added mesoscopic normal relief. These are illustrative shading heights in m,
// NOT sampled topography, particle diameters, or changes to the collision field.
// The fine photographic crop remains at its inherited scale. Analytic slopes
// let the new relief follow illumination without treating photo shadows as height.
export const surfaceRelief=Object.freeze({
  bands:Object.freeze([
    Object.freeze({periodM:.18,heightM:.0015,rotation:.43}),
    Object.freeze({periodM:.047,heightM:.0011,rotation:1.17}),
    Object.freeze({periodM:.011,heightM:.00022,rotation:2.41}),
    Object.freeze({periodM:.0024,heightM:.000045,rotation:.86}),
  ]),
  fadeStartFraction:.10,
  fadeEndFraction:.42,
  albedoContrast:.075,
});

// Quintic-interpolated value noise with an analytic (not screen-differenced)
// gradient. Rotation differs across bands, avoiding aligned cell structures.
// Unsigned hashes have no camera/time seed and work on negative world cells.
export const surfaceReliefGLSL=`
  float soilReliefHash(ivec2 cell) {
    uvec2 p=uvec2(cell);
    uint h=(p.x*1597334677u)^(p.y*3812015801u)^2798796415u;
    h=(h^(h>>16u))*2246822519u; h=(h^(h>>13u))*3266489917u;
    return float((h^(h>>16u))&16777215u)/8388608.-1.;
  }
  vec3 soilReliefNoise(vec2 p) {
    ivec2 c=ivec2(floor(p));vec2 f=fract(p);
    vec2 s=f*f*f*(f*(f*6.-15.)+10.);
    vec2 ds=30.*f*f*(f*(f-2.)+1.);
    float a=soilReliefHash(c), b=soilReliefHash(c+ivec2(1,0));
    float e=soilReliefHash(c+ivec2(0,1)), d=soilReliefHash(c+ivec2(1,1));
    float crossTerm=a-b-e+d;
    return vec3(a+(b-a)*s.x+(e-a)*s.y+crossTerm*s.x*s.y,
      ds.x*((b-a)+crossTerm*s.y),ds.y*((e-a)+crossTerm*s.x));
  }
  vec3 soilReliefBand(vec2 site,float pixelM,float period,float height,mat2 turn) {
    float weight=1.-smoothstep(period*${surfaceRelief.fadeStartFraction},period*${surfaceRelief.fadeEndFraction},pixelM);
    // No derivatives occur inside this branch; an unresolved band is free of
    // both normal contrast and expensive hash evaluations.
    if(weight<=0.)return vec3(0.);
    vec3 n=soilReliefNoise(turn*site/period);
    // The asymmetric profile leaves quieter fines between irregular aggregates.
    float profile=.65*n.x+.35*n.x*n.x;
    vec2 slope=(transpose(turn)*n.yz)*(.65+.70*n.x)*height/period;
    return vec3(profile*weight,slope*weight);
  }
  vec3 soilReliefAt(vec2 site,float pixelM) {
    vec3 relief=vec3(0.);
    ${surfaceRelief.bands.map(b=>`relief+=soilReliefBand(site,pixelM,${b.periodM},${b.heightM},mat2(${Math.cos(b.rotation)},${Math.sin(b.rotation)},${-Math.sin(b.rotation)},${Math.cos(b.rotation)}));`).join('\n    ')}
    return relief;
  }
`;

// The simulation transports representative equal-mass packets. A smaller glyph
// must not shrink its deposited mass or change its deposition kernel. These
// radii are display/transport settings, never physical radii inferred from mass.
export function packetAppearance(sizeSample) {
  if(!Number.isFinite(sizeSample)||sizeSample<0||sizeSample>1) throw new RangeError('Packet size sample must lie in [0,1]');
  const square=sizeSample*sizeSample;
  return {
    glyphRadiusM:.00015+.00035*square,
    depositRadiusM:.018+2*(.0015+.003*square),
  };
}
