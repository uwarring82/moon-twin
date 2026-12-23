// Scene coordinates are metres east, up and south of Eagle.
const folder = new URL('../data/terrain/', import.meta.url);
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
const mix = (a, b, t) => a + (b - a) * t;

// The 2 m stereo elevation model was made from orbital images taken with the
// descent stage standing on the site, and shows a mound of about 0.8 m under it
// which the surface photographs (e.g. AS11-40-5927) do not. Inside the inner
// radius the ground is replaced by a plane fitted to the surrounding ring, with
// a smooth join. Inferred, not measured: docs/assumptions.html#vehicle-mound.
export const VEHICLE_MOUND = Object.freeze({east_m: 3, south_m: 2, inner_m: 6, outer_m: 9, ring_samples: 72});

export function removeVehicleMound(sample, mound = VEHICLE_MOUND) {
  const {east_m, south_m, inner_m, outer_m, ring_samples: n} = mound;
  // Equally spaced points on a circle make the least-squares plane terms separate.
  let mean = 0, east = 0, south = 0;
  for (let k = 0; k < n; k++) {
    const a = 2 * Math.PI * k / n, h = sample(east_m + outer_m * Math.cos(a), south_m + outer_m * Math.sin(a));
    mean += h / n;
    east += 2 * h * Math.cos(a) / (n * outer_m);
    south += 2 * h * Math.sin(a) / (n * outer_m);
  }
  return (e, s) => {
    const d = Math.hypot(e - east_m, s - south_m);
    if (d >= outer_m) return sample(e, s);
    const plane = mean + east * (e - east_m) + south * (s - south_m);
    const t = clamp((d - inner_m) / (outer_m - inner_m), 0, 1);
    return mix(plane, sample(e, s), t * t * (3 - 2 * t));
  };
}

async function readFile(name) {
  const response = await fetch(new URL(name, folder));
  if (!response.ok) throw new Error(`Could not load ${name} (HTTP ${response.status})`);
  return response;
}

async function readGrid(meta) {
  if(meta.nodata_count>0) throw new Error(`Terrain gaps require an explicit mask: ${meta.file}`);
  const data = new DataView(await (await readFile(meta.file)).arrayBuffer());
  const {width, height, spacing_m: step, metres_per_dn: scale} = meta;
  if (data.byteLength !== width * height * 2) throw new Error(`Incomplete terrain file: ${meta.file}`);
  const [east, north] = meta.center_east_north_from_eagle_m ?? [0,0];
  const x = Array.from({length: width}, (_, i) => east + (i - (width - 1) / 2) * step);
  const z = Array.from({length: height}, (_, i) => -north + (i - (height - 1) / 2) * step);
  const post = (i, j) => data.getInt16(2 * (j * width + i), true) * scale;
  function sample(e, s) {
    const col = clamp((e - x[0]) / step, 0, width - 1);
    const row = clamp((s - z[0]) / step, 0, height - 1);
    const i = Math.min(width - 2, Math.floor(col)), j = Math.min(height - 2, Math.floor(row));
    return mix(mix(post(i, j), post(i + 1, j), col - i),
      mix(post(i, j + 1), post(i + 1, j + 1), col - i), row - j);
  }
  return {x, z, sample};
}

function joinedAxis(fine, coarse) {
  // A shared set of vertices through the change of spacing avoids T-junctions.
  return [...new Set([...fine, ...coarse])].sort((a, b) => a - b);
}

function interval(axis, v) {
  let lo = 0, hi = axis.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (axis[mid] > v) hi = mid;
    else lo = mid;
  }
  return lo;
}

// Maximum height (m) of the rendered terrain above a line of sight.
// The difference is linear on each triangle. Its extrema are at the ends
// or where the segment crosses a grid line or the cell diagonal u + v = 1.
export function terrainObstruction({x,z,ground},eye,target) {
  const dx=target.x-eye.x, dy=target.y-eye.y, dz=target.z-eye.z;
  const above=t=>ground(eye.x+t*dx,eye.z+t*dz)-(eye.y+t*dy);
  const cuts=[0,1];
  function crossings(axis,start,delta) {
    if(delta===0) return;
    for(const p of axis) {
      const t=(p-start)/delta;
      if(t>0 && t<1) cuts.push(t);
    }
  }
  crossings(x,eye.x,dx);
  crossings(z,eye.z,dz);
  cuts.sort((a,b)=>a-b);
  let peak=above(0);
  for(let k=1;k<cuts.length;k++) {
    const a=cuts[k-1], b=cuts[k];
    if(a===b) continue;
    peak=Math.max(peak,above(b));
    const mid=(a+b)/2;
    const i=interval(x,eye.x+mid*dx), j=interval(z,eye.z+mid*dz);
    const w=x[i+1]-x[i], h=z[j+1]-z[j];
    const slope=dx/w+dz/h;
    if(slope===0) continue;
    const t=(1-(eye.x-x[i])/w-(eye.z-z[j])/h)/slope;
    if(a<t && t<b) peak=Math.max(peak,above(t));
  }
  return peak;
}

export async function loadTerrain(siteId='apollo11') {
  const apollo=!['change-4','chandrayaan-3','luna-17'].includes(siteId);
  const {grids} = await (await readFile('grids.json')).json();
  const close=apollo ? grids.eagle : grids[siteId+'-close'];
  const regional=apollo ? grids.regional : grids[siteId+'-regional'];
  const [survey, region] = await Promise.all([close ? readGrid(close) : null, readGrid(regional)]);
  const local = survey ? {...survey, sample: apollo ? removeVehicleMound(survey.sample) : survey.sample} : region;
  const x = joinedAxis(local.x, region.x), z = joinedAxis(local.z, region.z);
  const half = local.x.at(-1);
  const [stationE, stationN] = regional.center_east_north_from_eagle_m ?? [0,0];
  const stationHeight = apollo ? local.sample(stationE, -stationN) : 0;
  const heights = new Float32Array(x.length * z.length);
  function edgeOffset(e, s) {
    const x = clamp(e,-half,half), z = clamp(s,-half,half);
    return local.sample(x,z) - region.sample(x,z) - stationHeight;
  }
  function joinedHeight(e,s) {
    const outside = Math.max(Math.abs(e), Math.abs(s)) - half;
    if (outside <= 0) return local.sample(e,s);
    const regionalHeight = region.sample(e,s) + stationHeight;
    if (outside >= 150) return regionalHeight;
    // Fade the difference at the boundary, averaging along the edge as the
    // sampling gets coarser so small rim features do not stretch into ridges.
    const dx = Math.abs(e) < Math.abs(s) ? outside*.45 : 0;
    const dz = dx === 0 ? outside*.45 : 0;
    const delta = (edgeOffset(e-dx,s-dz) + 2*edgeOffset(e,s) + edgeOffset(e+dx,s+dz))/4;
    const t = outside/150;
    return regionalHeight + delta * (1 - t*t*(3-2*t));
  }
  for (const [j, s] of z.entries()) {
    for (const [i, e] of x.entries()) {
      heights[j*x.length + i] = joinedHeight(e,s) - (e*e + s*s) / (2 * grids.global.reference_radius_m);
    }
  }
  const normals=new Float32Array(heights.length*3);
  for(let j=0;j<z.length;j++) for(let i=0;i<x.length;i++) {
    const k=j*x.length+i;
    const west = Math.max(0,i-1), east = Math.min(x.length-1,i+1);
    const north = Math.max(0,j-1), southRow = Math.min(z.length-1,j+1);
    const dx = (heights[j*x.length+east] - heights[j*x.length+west])/(x[east]-x[west]);
    const dz = (heights[southRow*x.length+i] - heights[north*x.length+i])/(z[southRow]-z[north]);
    const length = Math.hypot(dx, 1, dz);
    normals.set([-dx/length, 1/length, -dz/length], k*3);
  }
  function surveyNormal(e,s) {
    const i=interval(x,e), j=interval(z,s), k=j*x.length+i;
    const u=clamp((e-x[i])/(x[i+1]-x[i]),0,1), v=clamp((s-z[j])/(z[j+1]-z[j]),0,1);
    const a=3*k,b=a+3,c=a+3*x.length,d=c+3;
    return [0,1,2].map(n=>u+v<=1 ? (1-u-v)*normals[a+n]+u*normals[b+n]+v*normals[c+n] :
      (u+v-1)*normals[d+n]+(1-u)*normals[c+n]+(1-v)*normals[b+n]);
  }
  function ground(e, s) {
    const i = interval(x, e), j = interval(z, s), k = j*x.length + i;
    const u = clamp((e - x[i]) / (x[i+1] - x[i]), 0, 1);
    const v = clamp((s - z[j]) / (z[j+1] - z[j]), 0, 1);
    const a = heights[k], b = heights[k+1], c = heights[k+x.length], d = heights[k+x.length+1];
    // Match the exact diagonal used by the rendered triangles.
    return u + v <= 1 ? a + u*(b-a) + v*(c-a) : d + (1-u)*(c-d) + (1-v)*(b-d);
  }
  return {x, z, heights, normals, surveyNormal, surveyGround:ground, ground, half, stationE, stationS: -stationN};
}
