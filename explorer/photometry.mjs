// Lunar regolith photometry: Hapke (2012) with the Hapke (1984) macroscopic
// roughness correction. Parameters are the 643 nm values of the LROC WAC
// resolved parameter map (Sato et al. 2014, doi:10.1002/2013JE004580), cell
// 0-1 deg N, 23-24 deg E, which contains Tranquility Base. They are a fit to
// orbital data at 1 degree resolution, not a measurement of the soil beside
// Eagle. The scene multiplies an illustrative grey albedo by the result,
// normalised at incidence 30, emission 0, phase 30 degrees.
// See docs/assumptions.html#lunar-photometry. Check: tools/check_photometry.mjs.
const DEG = Math.PI / 180;
const TINY = 1e-30;

export const LUNAR_PHOTOMETRY = Object.freeze({
  wavelengthNm: 643,
  w: 0.2224,
  b: 0.2543,
  c: 0.16,
  Bs0: 1.9933,
  hs: 0.0597,
  Bc0: 0,
  thetaBar: 23.657, // Degrees.
  K: 1,
  reference: Object.freeze({
    incidenceDeg: 30,
    emissionDeg: 0,
    phaseDeg: 30,
  }),
});

const clampCos = x => Math.max(-1, Math.min(1, x));
const sinFromCos = x => Math.sqrt(Math.max(0, (1 - x) * (1 + x)));

// The small-x polynomial avoids cancellation in 1 - exp(-x) in highp GLSL.
// Use it in JS as well so both implementations take the same numerical path.
function oneMinusExp(x) {
  return x < 0.001
    ? x * (1 - x * (0.5 - x / 6))
    : 1 - Math.exp(-x);
}

function roughness(mu0, mu, cosG, tanTheta) {
  if (tanTheta <= 0) return [mu0, mu, 1];

  const si = sinFromCos(mu0);
  const se = sinFromCos(mu);
  const sinProduct = si * se;
  // At a zenith the plane is undefined, but the correction is independent
  // of its azimuth. Use psi = 0 there.
  const cosPsi = sinProduct > TINY
    ? clampCos((cosG - mu0 * mu) / sinProduct)
    : 1;
  const sh2 = 0.5 * (1 - cosPsi);
  const ch2 = 0.5 * (1 + cosPsi);
  const fArg = 2 * Math.sqrt(Math.max(0, sh2 / Math.max(TINY, ch2)));
  const f = Math.exp(-fArg);

  const chi = 1 / Math.sqrt(1 + Math.PI * tanTheta * tanTheta);
  // q = cot(angle) * cot(thetaBar). Above 128, both exponentials
  // are negligible, including at an exact zenith.
  const qi = Math.min(128, mu0 / Math.max(TINY, si * tanTheta));
  const qe = Math.min(128, mu / Math.max(TINY, se * tanTheta));
  const ai = (2 / Math.PI) * qi;
  const ae = (2 / Math.PI) * qe;
  const e2i = Math.exp(-qi * qi / Math.PI);
  const e2e = Math.exp(-qe * qe / Math.PI);
  const etaI = chi * (mu0 + si * tanTheta * e2i / (1 + oneMinusExp(ai)));
  const etaE = chi * (mu + se * tanTheta * e2e / (1 + oneMinusExp(ae)));

  // Hapke (1984), both roughness branches, ordered by zenith angle.
  // Least certain from memory: the branch-dependent factor in S's
  // denominator. Here it is chi*mu0/etaI for i<=e, chi*mu/etaE otherwise.
  const iLeE = mu0 >= mu;
  const qLargeAngle = iLeE ? qe : qi;
  const qSmallAngle = iLeE ? qi : qe;
  const e2LargeAngle = iLeE ? e2e : e2i;
  const aSmallAngle = iLeE ? ai : ae;

  // Stable forms of E2(largeAngle)-E2(smallAngle) and
  // 2-E1(largeAngle)-(psi/pi)*E1(smallAngle).
  const e2Diff = e2LargeAngle * oneMinusExp(
    (qSmallAngle - qLargeAngle) * (qSmallAngle + qLargeAngle) / Math.PI
  );
  const d = Math.max(
    TINY,
    oneMinusExp(ai) + oneMinusExp(ae) +
      (Math.acos(-cosPsi) / Math.PI) * Math.exp(-aSmallAngle)
  );
  const nLargeAngle = ch2 * e2LargeAngle + sh2 * e2Diff;
  const nSmallAngle = ch2 * e2LargeAngle - sh2 * e2Diff;

  const mu0e = Math.max(0, chi * (
    mu0 + si * tanTheta * (iLeE ? nSmallAngle : nLargeAngle) / d
  ));
  const mue = Math.max(0, chi * (
    mu + se * tanTheta * (iLeE ? nLargeAngle : nSmallAngle) / d
  ));
  const a = chi * mu0 / Math.max(TINY, etaI);
  const b = chi * mu / Math.max(TINY, etaE);
  const S = (mue / Math.max(TINY, etaE)) * (
    a / Math.max(TINY, oneMinusExp(fArg) + f * (iLeE ? a : b))
  );
  return [mu0e, mue, S];
}

function hFunction(x, w, r0) {
  if (x <= 0) return 1;
  const logTerm = Math.log((1 + x) / Math.max(TINY, x));
  return 1 / Math.max(TINY, 1 - w * x * (
    r0 + 0.5 * (1 - 2 * r0 * x) * logTerm
  ));
}

// This model fixes K=1 and Bc0=0, including when passing custom parameters.
export function hapkeReflectance(mu0, mu, cosG, params = LUNAR_PHOTOMETRY) {
  if (mu0 <= 0 || mu < 0) return 0;
  mu0 = Math.min(1, mu0);
  mu = Math.min(1, mu);
  cosG = clampCos(cosG);

  const { w, b, c, Bs0, hs, thetaBar } = params;
  const [mu0e, mue, S] = roughness(mu0, mu, cosG, Math.tan(thetaBar * DEG));
  const root = Math.sqrt(Math.max(0, 1 - w));
  const r0 = (1 - root) / (1 + root);
  const b2 = b * b;
  const forward = Math.max(TINY, 1 - 2 * b * cosG + b2);
  const backward = Math.max(TINY, 1 + 2 * b * cosG + b2);
  const p = 0.5 * (1 - b2) * (
    (1 + c) / (forward * Math.sqrt(forward)) +
    (1 - c) / (backward * Math.sqrt(backward))
  );

  // Equivalent to 1/(1+tan(g/2)/hs), including at g=pi.
  const hsCosHalf = hs * Math.sqrt(Math.max(0, 0.5 * (1 + cosG)));
  const sinHalf = Math.sqrt(Math.max(0, 0.5 * (1 - cosG)));
  const bs = hsCosHalf / Math.max(TINY, hsCosHalf + sinHalf);

  return (w / 4) * (mu0e / Math.max(TINY, mu0e + mue)) * (
    p * (1 + Bs0 * bs) + hFunction(mu0e, w, r0) * hFunction(mue, w, r0) - 1
  ) * S;
}

const ref = LUNAR_PHOTOMETRY.reference;
const refMu0 = Math.cos(ref.incidenceDeg * DEG);
const refIF = hapkeReflectance(
  refMu0, Math.cos(ref.emissionDeg * DEG), Math.cos(ref.phaseDeg * DEG)
);
const relativeScale = refMu0 / refIF;

export function lunarRelative(mu0, mu, cosG) {
  return hapkeReflectance(mu0, mu, cosG) * relativeScale;
}

// Camera-like display exposure. It is a viewing choice, not a photometric
// quantity: a camera opens up where the sunlit ground is darker. It meters the
// Hapke value of flat ground along the view, at least 20 degrees below the
// horizon, and compensates part of the difference from the reference value.
// See docs/assumptions.html#camera-exposure. Check: tools/check_photometry.mjs.
export const CAMERA_EXPOSURE = Object.freeze({
  referenceRelative: 0.65, // Value of the AS11-40-5927 viewing geometry.
  compensation: 0.7,       // Share of the difference, in stops.
  min: 0.8,
  max: 2.3,
  minDepressionDeg: 20,
  fullSunElevationSine: 0.1,
});

// Directions are unit vectors with y up; forward points from camera into scene.
export function cameraExposure(sun, forward, params = CAMERA_EXPOSURE) {
  const weight = Math.min(1, Math.max(0, sun[1] / params.fullSunElevationSine));
  if (weight === 0) return 1;
  const depression = Math.max(params.minDepressionDeg * DEG,
    Math.asin(clampCos(-forward[1])));
  const azimuthLength = Math.hypot(forward[0], forward[2]);
  const flat = azimuthLength > 1e-9
    ? [forward[0] / azimuthLength, forward[2] / azimuthLength] : [1, 0];
  // Unit vector from the metered ground point back to the camera.
  const mu = Math.sin(depression), h = Math.cos(depression);
  const cosG = -sun[0] * flat[0] * h + sun[1] * mu - sun[2] * flat[1] * h;
  const relative = lunarRelative(sun[1], mu, cosG);
  const exposure = Math.min(params.max, Math.max(params.min,
    (params.referenceRelative / Math.max(TINY, relative)) ** params.compensation));
  return 1 + (exposure - 1) * weight;
}

// Scientific notation always produces a GLSL float literal.
const glFloat = x => x.toExponential(16);

export const lunarPhotometryGLSL = /* glsl */ `
const highp float LUNAR_PI = ${glFloat(Math.PI)};
const highp float LUNAR_TINY = ${glFloat(TINY)};
const highp float LUNAR_W = ${glFloat(LUNAR_PHOTOMETRY.w)};
const highp float LUNAR_B = ${glFloat(LUNAR_PHOTOMETRY.b)};
const highp float LUNAR_C = ${glFloat(LUNAR_PHOTOMETRY.c)};
const highp float LUNAR_BS0 = ${glFloat(LUNAR_PHOTOMETRY.Bs0)};
const highp float LUNAR_HS = ${glFloat(LUNAR_PHOTOMETRY.hs)};
const highp float LUNAR_TAN_THETA = ${glFloat(Math.tan(LUNAR_PHOTOMETRY.thetaBar * DEG))};
const highp float LUNAR_RELATIVE_SCALE = ${glFloat(relativeScale)};

highp float lunarOneMinusExp(highp float x) {
  return x < 0.001
    ? x * (1.0 - x * (0.5 - x / 6.0))
    : 1.0 - exp(-x);
}

highp float lunarH(highp float x, highp float r0) {
  if (x <= 0.0) return 1.0;
  highp float logTerm = log((1.0 + x) / max(LUNAR_TINY, x));
  return 1.0 / max(LUNAR_TINY, 1.0 - LUNAR_W * x * (
    r0 + 0.5 * (1.0 - 2.0 * r0 * x) * logTerm
  ));
}

// Returns (mu0e, mue, S).
highp vec3 lunarRoughness(highp float mu0, highp float mu, highp float cosG) {
  highp float t = LUNAR_TAN_THETA;
  if (t <= 0.0) return vec3(mu0, mu, 1.0);

  highp float si = sqrt(max(0.0, (1.0 - mu0) * (1.0 + mu0)));
  highp float se = sqrt(max(0.0, (1.0 - mu) * (1.0 + mu)));
  highp float sinProduct = si * se;
  highp float cosPsi = sinProduct > LUNAR_TINY
    ? clamp((cosG - mu0 * mu) / max(LUNAR_TINY, sinProduct), -1.0, 1.0)
    : 1.0;
  highp float sh2 = 0.5 * (1.0 - cosPsi);
  highp float ch2 = 0.5 * (1.0 + cosPsi);
  highp float fArg = 2.0 * sqrt(max(0.0, sh2 / max(LUNAR_TINY, ch2)));
  highp float f = exp(-fArg);

  highp float chi = 1.0 / sqrt(max(1.0, 1.0 + LUNAR_PI * t * t));
  highp float qi = min(128.0, mu0 / max(LUNAR_TINY, si * t));
  highp float qe = min(128.0, mu / max(LUNAR_TINY, se * t));
  highp float ai = (2.0 / LUNAR_PI) * qi;
  highp float ae = (2.0 / LUNAR_PI) * qe;
  highp float e2i = exp(-qi * qi / LUNAR_PI);
  highp float e2e = exp(-qe * qe / LUNAR_PI);
  highp float etaI = chi * (mu0 + si * t * e2i / (1.0 + lunarOneMinusExp(ai)));
  highp float etaE = chi * (mu + se * t * e2e / (1.0 + lunarOneMinusExp(ae)));

  bool iLeE = mu0 >= mu;
  highp float qLargeAngle = iLeE ? qe : qi;
  highp float qSmallAngle = iLeE ? qi : qe;
  highp float e2LargeAngle = iLeE ? e2e : e2i;
  highp float aSmallAngle = iLeE ? ai : ae;
  highp float e2Diff = e2LargeAngle * lunarOneMinusExp(
    (qSmallAngle - qLargeAngle) * (qSmallAngle + qLargeAngle) / LUNAR_PI
  );
  highp float d = max(
    LUNAR_TINY,
    lunarOneMinusExp(ai) + lunarOneMinusExp(ae) +
      (acos(-cosPsi) / LUNAR_PI) * exp(-aSmallAngle)
  );
  highp float nLargeAngle = ch2 * e2LargeAngle + sh2 * e2Diff;
  highp float nSmallAngle = ch2 * e2LargeAngle - sh2 * e2Diff;
  highp float mu0e = max(0.0, chi * (
    mu0 + si * t * (iLeE ? nSmallAngle : nLargeAngle) / d
  ));
  highp float mue = max(0.0, chi * (
    mu + se * t * (iLeE ? nLargeAngle : nSmallAngle) / d
  ));
  highp float a = chi * mu0 / max(LUNAR_TINY, etaI);
  highp float b = chi * mu / max(LUNAR_TINY, etaE);
  highp float s = (mue / max(LUNAR_TINY, etaE)) * (
    a / max(LUNAR_TINY, lunarOneMinusExp(fArg) + f * (iLeE ? a : b))
  );
  return vec3(mu0e, mue, s);
}

highp float lunarRelative(highp float mu0, highp float mu, highp float cosG) {
  if (mu0 <= 0.0 || mu < 0.0) return 0.0;
  mu0 = min(1.0, mu0);
  mu = min(1.0, mu);
  cosG = clamp(cosG, -1.0, 1.0);

  highp vec3 rough = lunarRoughness(mu0, mu, cosG);
  highp float root = sqrt(max(0.0, 1.0 - LUNAR_W));
  highp float r0 = (1.0 - root) / (1.0 + root);
  highp float b2 = LUNAR_B * LUNAR_B;
  highp float forward = max(LUNAR_TINY, 1.0 - 2.0 * LUNAR_B * cosG + b2);
  highp float backward = max(LUNAR_TINY, 1.0 + 2.0 * LUNAR_B * cosG + b2);
  highp float p = 0.5 * (1.0 - b2) * (
    (1.0 + LUNAR_C) / max(LUNAR_TINY, forward * sqrt(forward)) +
    (1.0 - LUNAR_C) / max(LUNAR_TINY, backward * sqrt(backward))
  );

  highp float hsCosHalf = LUNAR_HS * sqrt(max(0.0, 0.5 * (1.0 + cosG)));
  highp float sinHalf = sqrt(max(0.0, 0.5 * (1.0 - cosG)));
  highp float bs = hsCosHalf / max(LUNAR_TINY, hsCosHalf + sinHalf);
  highp float iOverF = (LUNAR_W / 4.0) *
    (rough.x / max(LUNAR_TINY, rough.x + rough.y)) *
    (p * (1.0 + LUNAR_BS0 * bs) + lunarH(rough.x, r0) * lunarH(rough.y, r0) - 1.0) *
    rough.z;
  return iOverF * LUNAR_RELATIVE_SCALE;
}
`;

const physicalPars = "#include <lights_physical_pars_fragment>";
const lunarDirectGLSL = /* glsl */ `
void RE_Direct_Lunar(
  const in IncidentLight directLight,
  const in vec3 geometryPosition,
  const in vec3 geometryNormal,
  const in vec3 geometryViewDir,
  const in vec3 geometryClearcoatNormal,
  const in PhysicalMaterial material,
  inout ReflectedLight reflectedLight
) {
  highp float mu0 = dot(geometryNormal, directLight.direction);
  // Shading normals can tip past the view ray; keep such pixels lit. The floor
  // alters only emission cosines below 0.001, a sliver at the horizon.
  highp float mu = max(dot(geometryNormal, geometryViewDir), 1e-3);
  highp float cosG = dot(directLight.direction, geometryViewDir);
  reflectedLight.directDiffuse += directLight.color *
    lunarRelative(mu0, mu, cosG) * BRDF_Lambert(material.diffuseColor);
}

#undef RE_Direct
#define RE_Direct RE_Direct_Lunar
`;

export function applyLunarPhotometry(shader) {
  if (!shader.fragmentShader.includes(physicalPars)) {
    throw new Error(`Lunar photometry: missing ${physicalPars} in fragment shader.`);
  }
  shader.fragmentShader = shader.fragmentShader.replace(
    physicalPars,
    () => `${physicalPars}\n${lunarPhotometryGLSL}\n${lunarDirectGLSL}`
  );
}
