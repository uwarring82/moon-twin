// WP2 increment 3, I6d. Offline harness; run in the full repository.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {eclipseAt, skyAt, radiusKm, RAD} from '../explorer/ephemeris.mjs';
import {C_AUDAY, GeoMoon, GeoVector, KM_PER_AU, MakeTime}
  from '../explorer/vendor/astronomy-2.1.19.mjs';
import {refineContacts} from './model-contacts.mjs';
import {loadHorizonsSnapshot} from './horizons.mjs';
import {angularSeparationDeg, eclipseContacts} from './metrics.mjs';

const ROOT = new URL('../', import.meta.url);
const CASE_PATH = 'benchmarks/cases/B002.json';
const CONTACTS = Object.freeze(['start', 'totalStart', 'totalEnd', 'end']);
const DECLARED = Object.freeze(['I6d1', 'I6d2']);
const NAMES = Object.freeze({I6d1: 'Sun explicit only', I6d2: 'Sun and Earth both explicit'});
const PROBE_UTC = '2025-03-14T06:00:00Z';
const DAY_S = 86400, VELOCITY_STEP_DAYS = 60 / DAY_S;
const iso = ms => new Date(ms).toISOString();
const seconds = (a, b) => (a - b) / 1000;
const xyz = v => [v.x, v.y, v.z];
const add = (a, b) => a.map((v, i) => v + b[i]);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const scale = (v, k) => v.map(x => x * k);
const unit = v => scale(v, 1 / Math.hypot(...v));
const earthAt = time => scale(xyz(GeoVector('Sun', time, false)), -1);
const moonHeliocentricAt = time => add(earthAt(time), xyz(GeoMoon(time)));
const sunAt = () => [0, 0, 0];

function requireCondition(condition, message) {
  if (!condition) throw new Error(`Contact bias increment 3: ${message}`);
}

function requireContacts(contacts, label) {
  requireCondition(CONTACTS.every(key => Number.isFinite(contacts[key])),
    `${label}: all four contacts must be finite`);
  requireCondition(CONTACTS.every((key, i) => !i || contacts[key] > contacts[CONTACTS[i - 1]]),
    `${label}: contacts must be ordered`);
  return contacts;
}

function epochs(refined) {
  for (const key of CONTACTS) {
    requireCondition(refined[key]?.status === 'refined',
      `${key}: ${refined[key]?.reason ?? 'refinement failed'}`);
  }
  return requireContacts(Object.fromEntries(CONTACTS.map(key => [key, refined[key].epoch_ms])), 'model');
}

function statistics(values) {
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const meanSquare = values.reduce((sum, value) => sum + value * value, 0) / values.length;
  const centered = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length;
  return {
    mean_residual_s: mean,
    rms_s: Math.sqrt(meanSquare),
    rms_about_mean_s: Math.sqrt(centered),
    mean_square_fraction_due_to_common_mean: meanSquare === 0 ? null : mean * mean / meanSquare,
  };
}

function report(times, reference, baseline) {
  requireContacts(times, 'reported model');
  const contacts = Object.fromEntries(CONTACTS.map(key => [key, {
    epoch_ms: times[key], epoch_utc: iso(times[key]),
    residual_s: seconds(times[key], reference.contacts[key]),
    delta_from_I0_s: seconds(times[key], baseline[key]),
  }]));
  return {contacts, summary: statistics(CONTACTS.map(key => contacts[key].residual_s))};
}

function observerState(date, sky) {
  // One AstroTime construction; all displaced times use this object's AddDays.
  const time = MakeTime(date);
  const moon = xyz(GeoMoon(time));
  const up = sky.basis.map(row => row[1]);
  const moonAndSite = add(moon, scale(up, 1737.4 / KM_PER_AU));
  const observer = add(earthAt(time), moonAndSite);
  const before = moonHeliocentricAt(time.AddDays(-VELOCITY_STEP_DAYS));
  const after = moonHeliocentricAt(time.AddDays(VELOCITY_STEP_DAYS));
  // AU/day. Site rotation (about 4.6 m/s) is omitted from this velocity.
  const velocity = scale(sub(after, before), 1 / (2 * VELOCITY_STEP_DAYS));
  return {time, observer, velocity, earthGeometric: scale(moonAndSite, -1)};
}

function explicitDirection(state, targetAt, geometric) {
  const {time, observer, velocity} = state;
  let tauDays = Math.hypot(...geometric) / C_AUDAY;
  for (let iteration = 0; iteration < 3; iteration++) {
    const range = sub(targetAt(time.AddDays(-tauDays)), observer);
    tauDays = Math.hypot(...range) / C_AUDAY;
  }
  const dLT = unit(sub(targetAt(time.AddDays(-tauDays)), observer));
  // First-order aberration after LT, with the same observer velocity for both.
  return unit(add(dLT, scale(velocity, 1 / C_AUDAY)));
}

function replaceAngles(body, direction, basis) {
  // The rows are images of EQJ axes, not east/up/south dot-product rows.
  const p = [0, 1, 2].map(i => direction.reduce((sum, value, j) => sum + value * basis[j][i], 0));
  return {...body, altitude: Math.asin(p[1]) / RAD,
    azimuth: (Math.atan2(p[0], -p[2]) / RAD + 360) % 360};
}

function explicitSkies(ms) {
  const date = new Date(ms), production = skyAt(date);
  const state = observerState(date, production);
  const sun = explicitDirection(state, sunAt, scale(state.observer, -1));
  const earth = explicitDirection(state, earthAt, state.earthGeometric);
  const Sun = replaceAngles(production.bodies.Sun, sun, production.basis);
  const Earth = replaceAngles(production.bodies.Earth, earth, production.basis);
  // All other fields, including both angular radii, remain production values.
  const I6d1 = {...production, bodies: {...production.bodies, Sun}};
  const I6d2 = {...production, bodies: {...production.bodies, Sun, Earth}};
  return {production, I6d1, I6d2};
}

function makeProviders() {
  // Shared, run-local samples avoid repeated full skies at common bisection epochs.
  const cache = new Map();
  const sample = ms => {
    if (!cache.has(ms)) cache.set(ms, explicitSkies(ms));
    return cache.get(ms);
  };
  const providers = Object.fromEntries(DECLARED.map(id => [id, ms => sample(ms)[id]]));
  return {sample, providers};
}

function separationArcsec(a, b) {
  return 3600 * angularSeparationDeg(a.azimuth, a.altitude, b.azimuth, b.altitude);
}

function shifts(ms, production, explicit) {
  const p = production.bodies, e = explicit.bodies;
  return {
    epoch_ms: ms, epoch_utc: iso(ms),
    sun_shift_arcsec: separationArcsec(e.Sun, p.Sun),
    earth_shift_arcsec: separationArcsec(e.Earth, p.Earth),
    separation_shift_arcsec: separationArcsec(e.Sun, e.Earth) - separationArcsec(p.Sun, p.Earth),
  };
}

function contactShifts(id, baseline, sample) {
  return Object.fromEntries(CONTACTS.map(key => {
    const ms = baseline[key], skies = sample(ms);
    return [key, shifts(ms, skies.production, skies[id])];
  }));
}

function validateFixture(fixture) {
  requireCondition(fixture.case_id === 'B002' && fixture.adapter === 'horizons_eclipse_contacts' &&
    JSON.stringify(fixture.contacts) === JSON.stringify(CONTACTS) && fixture.sample_seconds === 30 &&
    JSON.stringify(fixture.subsample_factors) === JSON.stringify([2, 4]), 'B002 protocol drift');
  requireCondition(fixture.site.latitude_deg === 0.67416 && fixture.site.longitude_east_deg === 23.47314 &&
    fixture.site.height_km === 0, 'B002 observer drift');
}

function loadReference(fixture, sha256) {
  // Exactly the frozen B002 loading path; the loader hashes all snapshot inputs.
  const snapshot = loadHorizonsSnapshot(fixture.manifest);
  Object.assign(sha256, snapshot.sha256);
  requireCondition(fixture.reference_id === snapshot.manifest.source_id &&
    snapshot.querySpec.common_parameters.SITE_COORD === '23.47314,0.67416,0', 'reference/site mismatch');
  const rowsFor = body => {
    const dataset = snapshot.datasets[fixture.datasets[body]];
    requireCondition(dataset?.record.body === body, `missing ${body} dataset`);
    return dataset.rows;
  };
  const sun = rowsFor('Sun'), earth = rowsFor('Earth');
  requireCondition(sun[0].epoch_utc === iso(Date.parse(fixture.interval_utc[0])) &&
    sun.at(-1).epoch_utc === iso(Date.parse(fixture.interval_utc[1])) &&
    sun.every((row, i) => !i || Date.parse(row.epoch_utc) - Date.parse(sun[i - 1].epoch_utc) === 30000),
  'reference coverage or cadence drift');
  const reference = eclipseContacts(sun, earth);
  requireContacts(reference.contacts, 'linear 30 s reference');
  return reference;
}

function loadInputs() {
  const sha256 = {};
  function read(path) {
    const bytes = readFileSync(new URL(path, ROOT));
    sha256[path] = createHash('sha256').update(bytes).digest('hex');
    return bytes;
  }
  const fixture = JSON.parse(read(CASE_PATH));
  validateFixture(fixture);
  const reference = loadReference(fixture, sha256);
  // Source dependencies and frozen design provenance; no reference-clock import.
  for (const path of [
    'benchmarks/contact-bias-increment3.mjs', 'benchmarks/contact-bias-increment3.test.mjs',
    'benchmarks/contact-bias-diagnostic.mjs', 'benchmarks/model-contacts.mjs',
    'benchmarks/horizons.mjs', 'benchmarks/metrics.mjs',
    'explorer/ephemeris.mjs', 'explorer/vision.mjs', 'explorer/history.mjs',
    'explorer/vendor/astronomy-2.1.19.mjs',
  ]) read(path);
  return {fixture, reference, sha256};
}

function definitions() {
  return {
    residual_s: 'Model epoch minus the unchanged linear 30 s reference epoch, in seconds, for every model report.',
    delta_from_I0_s: 'Reported epoch minus the refined I0 model epoch, in seconds.',
    angular_shifts: 'At each I0 contact epoch: unsigned Sun and Earth angular displacements against production, in arcseconds.',
    separation_shift_arcsec: 'Intervention Sun-Earth separation minus production separation; positive means larger separation.',
    explicit_routine: 'Sun-centred EQJ; three light-time updates, then normalize(d_LT + V/C_AUDAY). Sun target is the origin; Earth target is -GeoVector(Sun, emission time, false).',
    velocity: 'Central difference of E + M over +/-60 s, in AU/day, using AddDays on the observation AstroTime.',
    approximations: [
      'Sun-versus-barycentre velocity offset (about 13 m/s) is neglected.',
      'Site rotation velocity (about 4.6 m/s) is neglected; site position is included at observation time.',
      'Both production angular radii are retained. The Earth retarded range differs by about 1e-6 relative.',
      'Only azimuth and altitude are replaced; every other sky/body field is retained from production.',
    ],
    statistics: 'Population moments over four signed model residuals; mean-square fraction = mean^2 / mean(residual^2), null if all residuals are zero.',
    epoch_precision: 'ISO UTC strings have milliseconds; epoch_ms retains the numerical root for residual arithmetic.',
  };
}

function referenceReport(reference) {
  return {method: reference.method, sample_seconds: 30, sample_count: reference.sample_count,
    contacts: Object.fromEntries(CONTACTS.map(key => [key, {
      epoch_ms: reference.contacts[key], epoch_utc: iso(reference.contacts[key]),
    }]))};
}

export function increment3Diagnostic() {
  const {fixture, reference, sha256} = loadInputs();
  const original = {...radiusKm};
  requireCondition(original.Earth === 6378.137 && original.Sun === 695700, 'production radii drift');
  // One production event search, one I0 refinement, one refinement per intervention.
  const event = eclipseAt(Date.parse(fixture.anchor_utc));
  const baseline = epochs(refineContacts(event));
  const {sample, providers} = makeProviders();
  const interventions = DECLARED.map(id => ({
    id, name: NAMES[id],
    ...report(epochs(refineContacts(event, providers[id])), reference, baseline),
    angular_shifts_at_I0: contactShifts(id, baseline, sample),
  }));
  const probeMs = Date.parse(PROBE_UTC), probe = sample(probeMs);
  return {
    scope: "sensitivity experiment on one event and one site; related models share ephemeris ancestry; the explicit treatment is a first-order implementation with a Sun-centred frame, not Horizons' algorithm; not a physical uncertainty.",
    benchmark_case: fixture.case_id, site: {...fixture.site}, production_radii_km: original,
    definitions: definitions(), reference: referenceReport(reference),
    provenance: {sha256, interventions_declared: [...DECLARED]},
    baseline: {id: 'I0', name: 'baseline', ...report(baseline, reference, baseline)},
    interventions,
    direction_probe: shifts(probeMs, probe.production, probe.I6d1),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    requireCondition(process.argv.length === 3 && process.argv[2] === '--json',
      'usage: node benchmarks/contact-bias-increment3.mjs --json');
    console.log(JSON.stringify(increment3Diagnostic(), null, 2));
  } catch (error) {
    console.error(JSON.stringify({error: error.message}));
    process.exitCode = 1;
  }
}
