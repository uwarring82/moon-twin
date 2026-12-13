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
