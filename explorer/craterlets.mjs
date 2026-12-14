// Small degraded craters, as shading only: no mesh, contact or mass changes.
// Their number follows the measured equilibrium law; positions, profile, depth
// and fading are illustrative. Code drafted by an external language model and
// checked here. See docs/assumptions.html#small-craters.
// Check: tools/check_craterlets.mjs.
// Equilibrium density: Minton et al. (2019, arXiv:1902.07746) fit N(>r) =
// 0.0084 r^-2 per unit area to Apollo 15 mare counts, here in diameter.
const K = 4 * 0.0084;
const f = Math.fround;

const bands = Object.freeze([0.2, 0.4, 0.8, 1.6].map((minDiameter, i, mins) => {
  const maxDiameter = 2 * minDiameter;
  const cellM = 0.5 * 2 ** i;
  // The last band includes the population above maxDiameter, with those
  // diameters clamped to maxDiameter. Thus N(>=D) = K/D² throughout the
  // supported interval, including its upper endpoint. Above it, N = 0.
  const density = K * (minDiameter ** -2 -
    (i === mins.length - 1 ? 0 : maxDiameter ** -2));
  const probability = density * cellM * cellM;
  if (probability > 1 || 0.75 * maxDiameter > cellM) {
    throw new RangeError('Crater band cannot use this cell size');
  }
  return Object.freeze({ minDiameter, maxDiameter, cellM, probability });
}));

export const craterletAppearance = Object.freeze({
  K,
  depthRatio: 0.08,
  rimRatio: 0.02,
  // Each crater keeps this much to all of the depth and rim: older ones fainter.
  minFreshness: 0.2,
  fadeStartFraction: 0.25,
  fadeEndFraction: 0.5,
  bands,
});

const depthRatio = f(craterletAppearance.depthRatio);
const rimRatio = f(craterletAppearance.rimRatio);
const minFreshness = f(craterletAppearance.minFreshness);
const fadeStart = f(craterletAppearance.fadeStartFraction);
const fadeEnd = f(craterletAppearance.fadeEndFraction);

function mix32(x) {
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return (x ^ (x >>> 16)) >>> 0;
}

function cellSeed(cx, cz, band) {
  return mix32(Math.imul(cx, 0x9e3779b1) ^
    Math.imul(cz, 0x85ebca77) ^ Math.imul(band + 1, 0xc2b2ae3d));
}

// The upper 24 bits convert exactly to float32, including after scaling.
function unit24(h) {
  return (h >>> 8) / 16777216;
}

function jitterX(seed) {
  return unit24(mix32(seed ^ 0x68bc21eb));
}

function jitterZ(seed) {
  return unit24(mix32(seed ^ 0x02e5be93));
}

function diameterAt(seed, band, i) {
  const u = unit24(mix32(seed ^ 0x967a889b));
  // Inverse of the conditional D^-2 survival function. Nonterminal bands
  // double in diameter, so 1 - (Dmin / Dmax)^2 = 0.75.
  const span = i === bands.length - 1 ? 1 : 0.75;
  const root = f(Math.sqrt(f(1 - f(span * u))));
  return Math.min(f(band.maxDiameter), f(f(band.minDiameter) / root));
}

function smooth01(t) {
  return f(f(t * t) * f(3 - f(2 * t)));
}

// Analytic spatial derivatives hold pixelM fixed. Float32 rounding mirrors
// the shader's operation order; GPU contraction/sqrt may differ in low bits.
export function craterletsAt(x, z, pixelM) {
  x = f(x);
  z = f(z);
  pixelM = f(pixelM);
  let h = 0, dx = 0, dz = 0;

  for (let i = 0; i < bands.length; ++i) {
    const band = bands[i];
    const { cellM } = band;
    const minD = f(band.minDiameter);
    const end = f(fadeEnd * minD);
    if (pixelM >= end) continue;
    const start = f(fadeStart * minD);
    const tFade = Math.min(1, Math.max(0, f(f(end - pixelM) / f(end - start))));
    const weight = smooth01(tFade);

    const gx = f(x / cellM), gz = f(z / cellM);
    const bx = Math.floor(gx), bz = Math.floor(gz);
    const lx = f(gx - bx), lz = f(gz - bz);

    for (let oz = -1; oz <= 1; ++oz) {
      for (let ox = -1; ox <= 1; ++ox) {
        // A crater reaches at most 0.6 cells: skip cells farther than that.
        const gapX = Math.max(ox - lx, lx - ox - 1, 0);
        const gapZ = Math.max(oz - lz, lz - oz - 1, 0);
        if (gapX * gapX + gapZ * gapZ > 0.3601) continue;
        const seed = cellSeed(bx + ox, bz + oz, i);
        if (unit24(seed) >= f(band.probability)) continue;

        const d = diameterAt(seed, band, i);
        const invR = f(2 / d);
        const nx = f(f(f(f(lx - ox) - jitterX(seed)) * cellM) * invR);
        const nz = f(f(f(f(lz - oz) - jitterZ(seed)) * cellM) * invR);
        const s = f(f(nx * nx) + f(nz * nz)); // s = (r/R)^2
        if (s >= 2.25) continue;

        const u = unit24(mix32(seed ^ 0xb5297a4d));
        const fresh = f(minFreshness + f(f(1 - minFreshness) * f(u * u)));
        const rim = f(f(rimRatio * d) * fresh);
        let height, dhds;
        if (s <= 1) {
          // Quadratic near the center, with zero slope at the rim crest.
          const a = f(1 - s);
          const amplitude = f(f(f(depthRatio * d) * fresh) + rim);
          height = f(rim - f(amplitude * f(a * a)));
          dhds = f(f(2 * amplitude) * a);
        } else {
          const t = f(f(2.25 - s) / 1.25);
          height = f(rim * smooth01(t));
          dhds = f(f(f(f(-4.8) * rim) * t) * f(1 - t));
        }

        const gradient = f(f(2 * invR) * dhds);
        h = f(h + f(weight * height));
        dx = f(dx + f(weight * f(gradient * nx)));
        dz = f(dz + f(weight * f(gradient * nz)));
      }
    }
  }
  return [h, dx, dz];
}

// Lists crater centers in [x0, x1) × [z0, z1), independent of pixel fade.
export function cratersIn(x0, z0, x1, z1) {
  const result = [];
  if (!(x0 < x1 && z0 < z1)) return result;

  for (let i = 0; i < bands.length; ++i) {
    const band = bands[i];
    const { cellM } = band;
    const endX = Math.ceil(x1 / cellM), endZ = Math.ceil(z1 / cellM);
    for (let cz = Math.floor(z0 / cellM); cz < endZ; ++cz) {
      for (let cx = Math.floor(x0 / cellM); cx < endX; ++cx) {
        const seed = cellSeed(cx, cz, i);
        if (unit24(seed) >= f(band.probability)) continue;
        const x = (cx + jitterX(seed)) * cellM;
        const z = (cz + jitterZ(seed)) * cellM;
        if (x < x0 || x >= x1 || z < z0 || z >= z1) continue;
        result.push({ x, z, diameter: diameterAt(seed, band, i), band: i });
      }
    }
  }
  return result;
}

function glFloat(x) {
  const text = String(f(x));
  return /[.e]/i.test(text) ? text : `${text}.0`;
}

// Goes into a fragment shader that already declares highp float and int.
export const craterletGLSL = `
const int CL_BAND_COUNT = ${bands.length};
// Columns: minimum diameter, cell size, occupancy probability.
const vec3 CL_BANDS[CL_BAND_COUNT] = vec3[CL_BAND_COUNT](
  ${bands.map(b => `vec3(${glFloat(b.minDiameter)}, ${glFloat(b.cellM)}, ${glFloat(b.probability)})`).join(',\n  ')}
);
const float CL_DEPTH_RATIO = ${glFloat(depthRatio)};
const float CL_RIM_RATIO = ${glFloat(rimRatio)};
const float CL_MIN_FRESH = ${glFloat(minFreshness)};
const float CL_FADE_START = ${glFloat(fadeStart)};
const float CL_FADE_END = ${glFloat(fadeEnd)};

uint clMix32(uint x) {
  x = (x ^ (x >> 16u)) * 0x7feb352du;
  x = (x ^ (x >> 15u)) * 0x846ca68bu;
  return x ^ (x >> 16u);
}

uint clCellSeed(ivec2 c, int band) {
  return clMix32((uint(c.x) * 0x9e3779b1u) ^
                 (uint(c.y) * 0x85ebca77u) ^
                 (uint(band + 1) * 0xc2b2ae3du));
}

float clUnit24(uint h) {
  return float(h >> 8u) / 16777216.0;
}

float clSmooth01(float t) {
  return (t * t) * (3.0 - 2.0 * t);
}

vec3 craterletsAt(vec2 site, float pixelM) {
  vec3 result = vec3(0.0);
  for (int i = 0; i < CL_BAND_COUNT; ++i) {
    vec3 band = CL_BANDS[i];
    float minD = band.x;
    float cellM = band.y;
    float end = CL_FADE_END * minD;
    if (pixelM >= end) continue;
    float start = CL_FADE_START * minD;
    float weight = clSmooth01(clamp((end - pixelM) / (end - start), 0.0, 1.0));

    vec2 grid = site / cellM;
    ivec2 base = ivec2(floor(grid));
    vec2 local = fract(grid);

    for (int oz = -1; oz <= 1; ++oz) {
      for (int ox = -1; ox <= 1; ++ox) {
        ivec2 offset = ivec2(ox, oz);
        vec2 gap = max(max(vec2(offset) - local, local - vec2(offset) - 1.0), 0.0);
        if (dot(gap, gap) > 0.3601) continue;
        uint seed = clCellSeed(base + offset, i);
        if (clUnit24(seed) >= band.z) continue;

        vec2 jitter = vec2(clUnit24(clMix32(seed ^ 0x68bc21ebu)),
                           clUnit24(clMix32(seed ^ 0x02e5be93u)));
        float u = clUnit24(clMix32(seed ^ 0x967a889bu));
        float span = i == CL_BAND_COUNT - 1 ? 1.0 : 0.75;
        float d = min(2.0 * minD, minD / sqrt(1.0 - span * u));
        float invR = 2.0 / d;
        vec2 n = (((local - vec2(offset)) - jitter) * cellM) * invR;
        float s = n.x * n.x + n.y * n.y;
        if (s >= 2.25) continue;

        float age = clUnit24(clMix32(seed ^ 0xb5297a4du));
        float fresh = CL_MIN_FRESH + (1.0 - CL_MIN_FRESH) * (age * age);
        float rim = CL_RIM_RATIO * d * fresh;
        float height;
        float dhds;
        if (s <= 1.0) {
          float a = 1.0 - s;
          float amplitude = CL_DEPTH_RATIO * d * fresh + rim;
          height = rim - amplitude * (a * a);
          dhds = (2.0 * amplitude) * a;
        } else {
          float t = (2.25 - s) / 1.25;
          height = rim * clSmooth01(t);
          dhds = ((-4.8 * rim) * t) * (1.0 - t);
        }

        float gradient = (2.0 * invR) * dhds;
        result += weight * vec3(height, gradient * n);
      }
    }
  }
  return result;
}
`;
