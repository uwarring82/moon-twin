// Boot prints along the mapped routes of the two astronauts. The routes and the
// start time of each route segment come from the LROC spatiotemporal map; the
// individual prints, their spacing, shape and depth are illustrative. The pass
// only modulates the lit ground: no terrain, contact or soil mass changes.
import * as THREE from './vendor/three.module.min.js';

export const footprintAppearance = Object.freeze({
  launchUtcMs: Date.parse('1969-07-16T13:32:00Z'),
  // The mapped routes begin at the hatch: porch and ladder are not ground.
  // First contact by the mission transcript, and the strip under the ladder.
  surfaceGet: Object.freeze({CDR: '109:24:15', LMP: '109:43:11'}),
  ladderReach: 3.6,
  ladderHalfWidth: 0.8,
  // Around the lander the crew turned, waited and worked, which a route line does
  // not record: extra prints beside each mapped print within this distance.
  trampleReach: 10,
  trampleExtra: 3,
  trampleSpread: 0.7,
  trampleSeed: 0x11eb1969,
  stride: 0.55,
  lateralOffset: 0.11,
  joinDistance: 0.5,
  walkingSpeed: 0.6,
  alongJitter: 0.025,
  lateralJitter: 0.018,
  headingJitter: 0.065,
  cdrSeed: 0x11cd1969,
  lmpSeed: 0x11ab1969,

  length: 0.3302,
  width: 0.16,
  ribs: 10,
  walkDepth: 0.017,
  ribRelief: 0.0065,
  walkRim: 0.39,
  rimHeight: 0.002,
  outlinePower: 3.8,
  outlineShear: 0.04,
  widthBase: 0.94,
  widthTaper: 0.055,
  archInset: 0.12,
  archCenter: -0.32,
  archSpread: 0.08,
  minWidthScale: 0.5,
  contactFeather: 0.095,
  ribBow: 0.035,
  grooveShare: 0.4, // Share of the rib pitch taken by the deeper groove.
  grooveBevel: 0.09, // Narrowest groove edge, as a share of the pitch.
  depthBase: 0.89,
  depthEndGain: 0.11,
  ribFadeStart: 0.3, // Cycles per pixel.
  ribFadeEnd: 0.65,
  gradientStep: 0.00065,
  ambient: 0.1,
  shadowAmbient: 0.012, // Fill light left inside the print's own cast shadow.
  shadowSteps: 16,
  shadowFadeStart: 0.004, // Metres per pixel; smaller prints cast no shadow.
  shadowFadeEnd: 0.009,
  maxLightRatio: 1.7,
  soleAlbedo: 0.92,

  slopeStep: 0.05,
  lift: 0.004,
  quadPadding: 0.004,
  polygonOffsetFactor: -1,
  polygonOffsetUnits: -1,
  renderOrder: 1,
});

const A = footprintAppearance;

function getUtcMs(get) {
  const match = /^(\d+):([0-5]\d)(?::([0-5]\d))?$/.exec(String(get).trim());
  if (!match) throw new RangeError(`Invalid segment start_get: ${get}`);
  const seconds = Number(match[1]) * 3600
    + Number(match[2]) * 60 + Number(match[3] ?? 0);
  return A.launchUtcMs + seconds * 1000;
}

function signedRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 0x80000000 - 1;
  };
}

// This calculation is independent of Three.js and does not mutate the routes.
export function footprintList(traverses) {
  const byAstronaut = { CDR: [], LMP: [] };
  const prints = [];

  for (const { astronaut, segments } of traverses) {
    if (astronaut !== 'CDR' && astronaut !== 'LMP') {
      throw new RangeError(`Unknown astronaut: ${astronaut}`);
    }
    for (const segment of segments) {
      byAstronaut[astronaut].push({
        utcMs: getUtcMs(segment.start_get),
        points: segment.east_north_m,
      });
    }
  }

  for (const astronaut of ['CDR', 'LMP']) {
    const segments = byAstronaut[astronaut];
    segments.sort((a, b) => a.utcMs - b.utcMs);
    const random = signedRandom(astronaut === 'CDR' ? A.cdrSeed : A.lmpSeed);
    let side = -1; // Left; +1 is right, on the travel-relative across axis.
    let toNext = 0;
    let previousEnd = null;

    for (let i = 0; i < segments.length; i++) {
      const { points, utcMs } = segments[i];
      const nextUtcMs = segments[i + 1]?.utcMs ?? Infinity;
      if (!points.length) {
        previousEnd = null;
        continue;
      }
      const first = points[0];
      if (!previousEnd || Math.hypot(
        first[0] - previousEnd[0], first[1] - previousEnd[1],
      ) > A.joinDistance) {
        toNext = 0;
      }
      // A joined segment inherits the stride phase, not an invented gap edge.
      previousEnd = points[points.length - 1];
      let segmentDistance = 0;

      for (let j = 1; j < points.length; j++) {
        const [east, north] = points[j - 1];
        const dx = points[j][0] - east;
        const dz = north - points[j][1];
        const length = Math.hypot(dx, dz);
        if (!(length > 0)) continue;

        const fx = dx / length;
        const fz = dz / length;
        const pathHeading = Math.atan2(fx, -fz);
        let s = toNext;
        while (s <= length) {
          const along = s + A.alongJitter * random();
          const across = side * A.lateralOffset + A.lateralJitter * random();
          const x = east + fx * along - fz * across;
          const z = -north + fz * along + fx * across;
          const onLadder = x < 0 && x > -A.ladderReach && Math.abs(z) < A.ladderHalfWidth;
          if (!onLadder) prints.push({
            x,
            z,
            heading: pathHeading + A.headingJitter * random(),
            side,
            utcMs: Math.min(
              nextUtcMs,
              utcMs + (segmentDistance + s) * 1000 / A.walkingSpeed,
            ),
            astronaut,
          });
          side = -side;
          s += A.stride;
        }
        toNext = s - length;
        segmentDistance += length;
      }
    }
  }

  const contact = {CDR: getUtcMs(A.surfaceGet.CDR), LMP: getUtcMs(A.surfaceGet.LMP)};
  const walked = prints.filter(print => print.utcMs >= contact[print.astronaut]);
  const scatter = signedRandom(A.trampleSeed);
  const trampled = [];
  for (const print of walked) {
    if (Math.hypot(print.x, print.z) >= A.trampleReach) continue;
    for (let n = 0; n < A.trampleExtra; n++) {
      const x = print.x + A.trampleSpread * scatter();
      const z = print.z + A.trampleSpread * scatter();
      const heading = print.heading + Math.PI * scatter();
      const side = scatter() < 0 ? -1 : 1;
      if (x < 0 && x > -A.ladderReach && Math.abs(z) < A.ladderHalfWidth) continue;
      trampled.push({x, z, heading, side, utcMs: print.utcMs,
        astronaut: print.astronaut, trampled: true});
    }
  }
  return walked.concat(trampled).sort((a, b) => a.utcMs - b.utcMs);
}

const vertexShader = /* glsl */ `
  attribute float printSide;
  uniform vec3 sunWorld;
  varying vec2 soleMetres;
  varying float soleSide;
  varying vec3 sunLocal;

  void main() {
    soleMetres = position.xy;
    soleSide = printSide;
    mat4 frame = modelMatrix * instanceMatrix;
    sunLocal = vec3(
      dot(sunWorld, normalize(frame[0].xyz)),
      dot(sunWorld, normalize(frame[1].xyz)),
      dot(sunWorld, normalize(frame[2].xyz))
    );
    gl_Position = projectionMatrix * modelViewMatrix
                * instanceMatrix * vec4(position, 1.0);
  }
`;

function glslFloat(value) {
  const text = String(value);
  return /[.eE]/.test(text) ? text : `${text}.0`;
}

export function makeFragmentShader() {
  const f = glslFloat;
  return /* glsl */ `
    uniform vec3 sunWorld;
    varying vec2 soleMetres;
    varying float soleSide;
    varying vec3 sunLocal;

    const float PI = ${f(Math.PI)};
    const float rimSpan = ${f(A.walkRim)};
    const float ds = ${f(A.gradientStep)};

    vec2 soleUV(vec2 p) {
      return 2.0 * p / vec2(${f(A.width)}, ${f(A.length)})
           * vec2(soleSide, 1.0);
    }

    float outline(vec2 uv) {
      float arch = uv.y - ${f(A.archCenter)};
      float width = ${f(A.widthBase)} + ${f(A.widthTaper)} * uv.y
                  - ${f(A.archInset)} * exp(-arch * arch / ${f(A.archSpread)});
      float u = (uv.x - ${f(A.outlineShear)} * uv.y)
              / max(${f(A.minWidthScale)}, width);
      const float power = ${f(A.outlinePower)};
      return pow(pow(abs(u), power) + pow(abs(uv.y), power), 1.0 / power);
    }

    float cycles(vec2 uv) {
      return 0.5 * ${f(A.ribs)} * (uv.y + ${f(A.ribBow)} * uv.x * uv.x);
    }

    float contactAt(float r) {
      return 1.0 - smoothstep(1.0 - ${f(A.contactFeather)}, 1.0, r);
    }

    // Running integral of the tread: flat ridges (1) and narrow grooves (0).
    float ridgeIntegral(float x) {
      const float groove = ${f(A.grooveShare)};
      return floor(x) * (1.0 - groove)
           + clamp(fract(x) - 0.5 * groove, 0.0, 1.0 - groove);
    }

    float relief(vec2 uv, float r, float ribDetail) {
      // Box filter over the pixel footprint in tread phase, then the mean.
      float pixelCycles = 1.0 - ribDetail;
      float w = max(${f(A.grooveBevel)}, pixelCycles);
      float c = cycles(uv);
      float rib = (ridgeIntegral(c + 0.5 * w) - ridgeIntegral(c - 0.5 * w)) / w;
      rib = mix(rib, 1.0 - ${f(A.grooveShare)},
                smoothstep(${f(A.ribFadeStart)}, ${f(A.ribFadeEnd)}, pixelCycles));
      float depth = ${f(A.walkDepth)} - ${f(A.ribRelief)} * rib;
      float sole = -depth * contactAt(r)
                 * (${f(A.depthBase)} + ${f(A.depthEndGain)} * uv.y * uv.y);
      float d = clamp((r - 1.0) / rimSpan, 0.0, 1.0);
      float bump = 4.0 * d * (1.0 - d);
      return sole + ${f(A.rimHeight)} * bump * bump;
    }

    float reliefAt(vec2 metres, float ribDetail) {
      vec2 uv = soleUV(metres);
      return relief(uv, outline(uv), ribDetail);
    }

    // Marches from the surface toward the Sun through the print's own height
    // field. 1 is sunlit, 0 is inside the shadow of a wall or tread ridge.
    float sunVisibility(vec2 metres, float ribDetail) {
      const float top = ${f(A.rimHeight)};
      float horizontal = length(sunLocal.xy);
      if (horizontal < 1e-5) return 1.0;
      vec2 dir = sunLocal.xy / horizontal;
      float rise = sunLocal.z / horizontal;
      float z0 = reliefAt(metres, ribDetail);
      float reach = min(max(0.0, top - z0) / rise + 0.006, ${f(Number(Math.hypot(A.length, A.width).toFixed(4)))});

      float visibility = 1.0;
      float previous = 0.0;
      for (int i = 0; i < ${A.shadowSteps}; ++i) {
        float u = float(i + 1) / ${f(A.shadowSteps)};
        float t = reach * u * (0.3 + 0.7 * u); // Denser near the start.
        float z = z0 + t * rise;
        if (z > top) break;
        float excess = reliefAt(metres + t * dir, ribDetail) - z;
        float soft = max(0.0003, (t - previous) * rise);
        visibility = min(visibility, 1.0 - smoothstep(0.0002, 0.0002 + soft, excess));
        if (visibility <= 0.0) break;
        previous = t;
      }
      return visibility;
    }

    void main() {
      vec2 uv = soleUV(soleMetres);
      float ribDetail = 1.0 - clamp(fwidth(cycles(uv)), 0.0, 1.0);
      float pixelMetres = length(fwidth(soleMetres));
      float r = outline(uv);
      if (sunWorld.y <= 0.0 || r >= 1.0 + rimSpan) {
        gl_FragColor = vec4(0.5, 0.5, 0.5, 1.0); // Leaves the ground unchanged.
        return;
      }

      // Use the same rib LOD in all four samples so the gradient measures
      // surface relief, not changes in the pixel filter.
      vec2 du = vec2(ds, 0.0);
      vec2 dv = vec2(0.0, ds);
      vec2 gradient = vec2(
        reliefAt(soleMetres + du, ribDetail) - reliefAt(soleMetres - du, ribDetail),
        reliefAt(soleMetres + dv, ribDetail) - reliefAt(soleMetres - dv, ribDetail)
      ) / (2.0 * ds);

      vec3 n = normalize(vec3(-gradient, 1.0));
      // Marched only where the print is large enough on screen, inside the sole
      // and just outside its edge.
      float marchWeight = (1.0 - smoothstep(${f(A.shadowFadeStart)}, ${f(A.shadowFadeEnd)}, pixelMetres))
                        * (1.0 - smoothstep(1.0, 1.06, r));
      float visibility = 1.0;
      if (marchWeight > 0.0 && sunLocal.z > 0.0) {
        visibility = mix(1.0, sunVisibility(soleMetres, ribDetail), marchWeight);
      }

      const float ambient = ${f(A.ambient)};
      float fill = mix(${f(A.shadowAmbient)}, ambient, visibility);
      // No direct light once the Sun is below the print's own ground plane.
      float direct = max(dot(n, sunLocal), 0.0) * step(0.0, sunLocal.z) * visibility;
      float ratio = (direct + fill)
                  / (max(sunLocal.z, 0.0) + ambient);
      ratio = min(ratio, ${f(A.maxLightRatio)});
      float albedo = mix(1.0, ${f(A.soleAlbedo)}, contactAt(r));
      float mask = 1.0 - smoothstep(1.0, 1.0 + rimSpan, r);
      // The ratio is between radiances, but it multiplies an sRGB-encoded frame.
      float src = 0.5 * pow(mix(1.0, ratio * albedo, mask), 1.0 / 2.2);
      gl_FragColor = vec4(vec3(src), 1.0);
    }
  `;
}

export const printGroupSize = 8;

// Reorders print indices in place into compact groups: two halves by x, each
// cut into groups of printGroupSize by z.
function groupByPlace(near, prints) {
  const half = Math.ceil(near.length / (2 * printGroupSize)) * printGroupSize;
  near.sort((a, b) => prints[a].x - prints[b].x);
  const byZ = (a, b) => prints[a].z - prints[b].z;
  return near.slice(0, half).sort(byZ).concat(near.slice(half).sort(byZ));
}

// One box (min x, min z, max x, max z) per group of consecutive frames, widened
// by the reach of a print's smoothing.
export function printBounds(frames, count, bounds, margin) {
  for (let g = 0; g < bounds.length; g++) {
    let minX = Infinity, minZ = Infinity, maxX = -Infinity, maxZ = -Infinity;
    for (let i = g * printGroupSize; i < Math.min(count, (g + 1) * printGroupSize); i++) {
      minX = Math.min(minX, frames[i].x); maxX = Math.max(maxX, frames[i].x);
      minZ = Math.min(minZ, frames[i].y); maxZ = Math.max(maxZ, frames[i].y);
    }
    // An unused group keeps an inverted box that contains no point.
    if (minX > maxX) bounds[g].set(1, 1, -1, -1);
    else bounds[g].set(minX - margin, minZ - margin, maxX + margin, maxZ + margin);
  }
}

export function addFootprints(scene, terrain, traverses) {
  const prints = footprintList(traverses);
  const total = prints.length;
  const times = new Float64Array(total);
  const sides = new Float32Array(total);

  // Conservative bounds for r <= 1 + walkRim, including the outline shear.
  const vMax = 1 + A.walkRim;
  const widthMax = Math.max(A.minWidthScale, A.widthBase + Math.abs(A.widthTaper) * vMax);
  const uMax = (widthMax + Math.abs(A.outlineShear)) * vMax;
  const pad = A.quadPadding + A.gradientStep;
  const geometry = new THREE.PlaneGeometry(A.width * uMax + 2 * pad, A.length * vMax + 2 * pad);
  geometry.setAttribute('printSide', new THREE.InstancedBufferAttribute(sides, 1));

  const sunWorld = new THREE.Vector3();
  const material = new THREE.ShaderMaterial({
    uniforms: { sunWorld: { value: sunWorld } },
    vertexShader,
    fragmentShader: makeFragmentShader(),
    transparent: true,
    depthTest: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: A.polygonOffsetFactor,
    polygonOffsetUnits: A.polygonOffsetUnits,
    toneMapped: false,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.DstColorFactor,
    blendDst: THREE.SrcColorFactor,
    blendEquationAlpha: THREE.AddEquation,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
  });

  const mesh = new THREE.InstancedMesh(geometry, material, total);
  mesh.frustumCulled = false;
  mesh.renderOrder = A.renderOrder;
  mesh.userData.evidence =
    'Routes from the LROC spatiotemporal map; print positions, spacing and shape are illustrative';

  const right = new THREE.Vector3();
  const forward = new THREE.Vector3();
  const up = new THREE.Vector3();
  const matrix = new THREE.Matrix4();
  const d = A.slopeStep;

  for (let i = 0; i < total; i++) {
    const { x, z, heading, side, utcMs } = prints[i];
    const gx = (terrain.ground(x + d, z) - terrain.ground(x - d, z)) / (2 * d);
    const gz = (terrain.ground(x, z + d) - terrain.ground(x, z - d)) / (2 * d);
    const fx = Math.sin(heading);
    const fz = -Math.cos(heading);
    up.set(-gx, 1, -gz).normalize();
    forward.set(fx, gx * fx + gz * fz, fz).normalize();
    right.crossVectors(forward, up).normalize();
    matrix.makeBasis(right, forward, up);
    matrix.setPosition(x, terrain.ground(x, z) + A.lift, z);

    mesh.setMatrixAt(i, matrix);
    sides[i] = side;
    times[i] = utcMs;
  }

  mesh.instanceMatrix.needsUpdate = true;
  mesh.count = 0;
  scene.add(mesh);

  let disposed = false;
  const trianglesPerPrint = geometry.index.count / 3;
  const stats = Object.freeze({
    total,
    get visible() { return mesh.visible ? mesh.count : 0; },
    get triangles() { return mesh.visible ? mesh.count * trianglesPerPrint : 0; },
  });

  return {
    setTime(utcMs) {
      if (disposed || Number.isNaN(utcMs)) return false;
      let lo = 0;
      let hi = total;
      while (lo < hi) {
        const mid = lo + Math.floor((hi - lo) / 2);
        if (times[mid] <= utcMs) lo = mid + 1;
        else hi = mid;
      }
      if (mesh.count === lo) return false;
      mesh.count = lo;
      return true;
    },

    setSun(x, y, z) {
      if (disposed) return;
      const length = Math.hypot(x, y, z);
      if (length > 0 && Number.isFinite(length)) {
        sunWorld.set(x / length, y / length, z / length);
      } else {
        sunWorld.set(0, 0, 0);
      }
    },

    setVisible(visible) {
      if (!disposed) mesh.visible = Boolean(visible);
    },

    get stats() { return stats; },

    // Frames (x, z, sin heading, cos heading) of the visible prints nearest a
    // ground point. The ground shader flattens its shading relief inside them.
    // The radius is the distance covered by a full set, else unbounded. Nothing
    // farther than reach from the point lies inside any returned print.
    nearest(x, z, frames) {
      const best = [];
      const count = mesh.visible ? mesh.count : 0;
      for (let i = 0; i < count; i++) {
        const d = (prints[i].x - x) ** 2 + (prints[i].z - z) ** 2;
        if (best.length === frames.length && d >= best.at(-1)[0]) continue;
        let at = best.findIndex(entry => d < entry[0]);
        if (at < 0) at = best.length;
        best.splice(at, 0, [d, i]);
        if (best.length > frames.length) best.pop();
      }
      // Neighbours share a box, so the ground shader can pass over whole groups.
      // Its result is a maximum over the set, which the order does not change.
      const near = best.map(entry => entry[1]);
      groupByPlace(near, prints).forEach((i, n) => {
        const { x: px, z: pz, heading } = prints[i];
        frames[n].set(px, pz, Math.sin(heading), Math.cos(heading));
      });
      return {
        count: best.length,
        radius: best.length === frames.length ? Math.sqrt(best.at(-1)[0]) : 1e4,
        // The margin exceeds the longest half axis of a print's faded ellipse.
        reach: best.length ? Math.sqrt(best.at(-1)[0]) + .25 : 0,
      };
    },

    dispose() {
      if (disposed) return;
      disposed = true;
      mesh.visible = false;
      mesh.count = 0;
      mesh.removeFromParent();
      mesh.dispose();
      geometry.dispose();
      material.dispose();
    },
  };
}
