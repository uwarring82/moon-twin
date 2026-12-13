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
});

// Keep relief, colour and footprint tiles on exactly the same metre-based UVs.
export const surfaceUV=(x,z)=>[x/surfaceAppearance.cropWidthM,-z/surfaceAppearance.cropDepthM];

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
