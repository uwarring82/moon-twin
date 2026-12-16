// WP2 increment 2. Run in the full repository; offline, no fitting.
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
const DECLARED = Object.freeze(['I6a', 'I6b', 'I6c', 'I6v']);
const TREATMENTS = Object.freeze([
  Object.freeze({id: 'I6a', name: 'Earth light-time only', lt: true, ab: false}),
  Object.freeze({id: 'I6b', name: 'Earth aberration only', lt: false, ab: true}),
  Object.freeze({id: 'I6c', name: 'Earth light-time and aberration', lt: true, ab: true}),
]);
const DAY_SECONDS = 86400;
const VELOCITY_STEP_DAYS = 60 / DAY_SECONDS;
const iso = ms => new Date(ms).toISOString();
const seconds = (a, b) => (a - b) / 1000;
const xyz = v => [v.x, v.y, v.z];
const add = (a, b) => a.map((v, i) => v + b[i]);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const scale = (v, k) => v.map(x => x * k);
const unit = v => scale(v, 1 / Math.hypot(...v));

function requireCondition(condition, message) {
  if (!condition) throw new Error(`Contact bias increment 2: ${message}`);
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

function readHashed(path, sha256) {
  const bytes = readFileSync(new URL(path, ROOT));
  sha256[path] = createHash('sha256').update(bytes).digest('hex');
  return bytes;
}

function loadFixture(sha256) {
  const fixture = JSON.parse(readHashed(CASE_PATH, sha256));
  requireCondition(fixture.case_id === 'B002' && fixture.adapter === 'horizons_eclipse_contacts' &&
    JSON.stringify(fixture.contacts) === JSON.stringify(CONTACTS) && fixture.sample_seconds === 30 &&
    JSON.stringify(fixture.subsample_factors) === JSON.stringify([2, 4]), 'B002 protocol drift');
  requireCondition(fixture.site.latitude_deg === 0.67416 && fixture.site.longitude_east_deg === 23.47314 &&
    fixture.site.height_km === 0, 'B002 observer drift');
  return fixture;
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

function hashSources(sha256) {
  for (const path of [
    'benchmarks/contact-bias-increment2.mjs', 'benchmarks/contact-bias-increment2.test.mjs',
    'benchmarks/contact-bias-diagnostic.mjs', 'benchmarks/model-contacts.mjs',
    'benchmarks/horizons.mjs', 'benchmarks/metrics.mjs',
    'explorer/ephemeris.mjs', 'explorer/vision.mjs', 'explorer/history.mjs',
    'explorer/vendor/astronomy-2.1.19.mjs',
  ]) readHashed(path, sha256);
}

const earthPosition = time => scale(xyz(GeoVector('Sun', time, false)), -1);
const moonPosition = time => add(earthPosition(time), xyz(GeoMoon(time)));

function observerState(ms) {
  const date = new Date(ms), sky = skyAt(date), time = MakeTime(date);
  const earth = earthPosition(time), moon = xyz(GeoMoon(time));
  const up = sky.basis.map(row => row[1]);
  const local = add(moon, scale(up, 1737.4 / KM_PER_AU));
  // One AstroTime origin; all offsets use AddDays, including subsecond LT.
  const before = moonPosition(time.AddDays(-VELOCITY_STEP_DAYS));
  const after = moonPosition(time.AddDays(VELOCITY_STEP_DAYS));
  const velocity = scale(sub(after, before), 1 / (2 * VELOCITY_STEP_DAYS));
  return {sky, time, observer: add(earth, local), geometric: scale(local, -1), velocity};
}

function cachedStates() {
  const cache = new Map();
  return ms => {
    if (!cache.has(ms)) cache.set(ms, observerState(ms));
    return cache.get(ms);
  };
}

function lightTimeEarth(state) {
  let tauDays = Math.hypot(...state.geometric) / C_AUDAY;
  for (let iteration = 0; iteration < 3; iteration++) {
    const range = sub(earthPosition(state.time.AddDays(-tauDays)), state.observer);
    tauDays = Math.hypot(...range) / C_AUDAY;
  }
  return unit(sub(earthPosition(state.time.AddDays(-tauDays)), state.observer));
}

function aberrate(direction, velocity) {
  return unit(add(direction, scale(velocity, 1 / C_AUDAY)));
}

function angles(direction, basis) {
  // Rows are images of EQJ axes, not the renderer's coordinate covectors.
  const p = [0, 1, 2].map(i => direction.reduce((sum, v, j) => sum + v * basis[j][i], 0));
  return {altitude: Math.asin(p[1]) / RAD,
    azimuth: (Math.atan2(p[0], -p[2]) / RAD + 360) % 360};
}

function interventionSky(state, treatment) {
  let direction = treatment.lt ? lightTimeEarth(state) : unit(state.geometric);
  if (treatment.ab) direction = aberrate(direction, state.velocity);
  const sky = state.sky;
  // Only these two angles change; radius and every other field remain production.
  return {...sky, bodies: {...sky.bodies,
    Earth: {...sky.bodies.Earth, ...angles(direction, sky.basis)}}};
}

function separation(a, b) {
  return angularSeparationDeg(a.azimuth, a.altitude, b.azimuth, b.altitude);
}

function earthShift(state, treatment, ms) {
  const production = state.sky.bodies, changed = interventionSky(state, treatment).bodies;
  return {
    epoch_ms: ms, epoch_utc: iso(ms),
    earth_direction_shift_arcsec: 3600 * separation(changed.Earth, production.Earth),
    earth_sun_separation_shift_arcsec: 3600 *
      (separation(changed.Earth, production.Sun) - separation(production.Earth, production.Sun)),
  };
}

function sunComparison(state, ms) {
  // T = 0 in the Sun-centred frame: retarding a fixed origin changes no direction.
  const tauDays = Math.hypot(...state.observer) / C_AUDAY;
  const geometric = unit(scale(state.observer, -1));
  const corrected = aberrate(geometric, state.velocity);
  const production = state.sky.bodies.Sun;
  return {
    epoch_ms: ms, epoch_utc: iso(ms), light_time_s: tauDays * DAY_SECONDS,
    explicit_vs_production_arcsec: 3600 * separation(angles(corrected, state.sky.basis), production),
    aberration_off_vs_production_arcsec: 3600 * separation(angles(geometric, state.sky.basis), production),
  };
}

// Test entry point uses exactly the same routine as I6v, without an event search.
export function sunValidationAt(ms) {
  return sunComparison(observerState(ms), ms);
}

function validationAtContacts(baseline, stateAt) {
  const contacts = Object.fromEntries(CONTACTS.map(key =>
    [key, sunComparison(stateAt(baseline[key]), baseline[key])]));
  const maximum = Math.max(...Object.values(contacts).map(row => row.explicit_vs_production_arcsec));
  return {
    id: 'I6v', name: 'Sun routine validation; no contact experiment', contacts,
    max_explicit_vs_production_arcsec: maximum, threshold_arcsec: 0.5,
    note: !Number.isFinite(maximum) || maximum > 0.5
      ? 'I6a-I6c are not interpretable: explicit Sun validation is non-finite or exceeds 0.5 arcsec.'
      : 'Explicit Sun differences are at most 0.5 arcsec at the four I0 contact epochs.',
  };
}

function runTreatment(treatment, event, reference, baseline, stateAt) {
  const provider = ms => interventionSky(stateAt(ms), treatment);
  const times = epochs(refineContacts(event, provider));
  return {
    id: treatment.id, name: treatment.name,
    light_time: treatment.lt, aberration: treatment.ab,
    ...report(times, reference, baseline),
    at_I0_contacts: Object.fromEntries(CONTACTS.map(key =>
      [key, earthShift(stateAt(baseline[key]), treatment, baseline[key])])),
  };
}

function referenceReport(reference) {
  return {method: reference.method, sample_seconds: 30, sample_count: reference.sample_count,
    contacts: Object.fromEntries(CONTACTS.map(key => [key, {
      epoch_ms: reference.contacts[key], epoch_utc: iso(reference.contacts[key]),
    }]))};
}

const DEFINITIONS = Object.freeze({
  residual_s: 'Model epoch minus the unchanged linear 30 s reference epoch, in seconds, for every model report.',
  delta_from_I0_s: 'Reported epoch minus the refined I0 model epoch, in seconds.',
  statistics: 'Population moments over four signed model residuals; mean-square fraction = mean^2 / mean(residual^2), null if all residuals are zero.',
  epoch_precision: 'ISO UTC strings have milliseconds; epoch_ms retains the numerical root for residual arithmetic.',
  earth_direction_shift_arcsec: 'Unsigned angle between intervention and production Earth directions at an I0 contact epoch.',
  earth_sun_separation_shift_arcsec: 'Intervention minus production Earth-Sun separation at an I0 contact epoch; Sun stays production.',
  I6c: 'Declared in advance as the treatment the apparent reference describes: Earth light-time followed by first-order aberration; the only combination.',
});

const APPROXIMATIONS = Object.freeze([
  'Earth angular radius remains production; the retarded range differs by about 1e-6 relative.',
  'Sun-centred EQJ frame; the Sun-versus-barycentre velocity offset, about 13 m/s, is neglected.',
  'Observer velocity is the central difference of E+M over +/-60 s, in AU/day; site rotation, about 4.6 m/s, is neglected.',
  'Earth light-time uses three iterations with the reception observer fixed; aberration is normalize(d0 + V/C_AUDAY).',
  'Only Earth azimuth and altitude change in intervention skies; all other fields retain production values.',
]);

export function increment2Diagnostic() {
  const sha256 = {}, fixture = loadFixture(sha256);
  const reference = loadReference(fixture, sha256);
  hashSources(sha256);
  const original = {...radiusKm};
  requireCondition(original.Earth === 6378.137 && original.Sun === 695700, 'production radii drift');
  // One event search and one four-contact refinement for I0 and each of I6a-I6c.
  // All use the original event and the helper's unchanged options; I6v has no search.
  const event = eclipseAt(Date.parse(fixture.anchor_utc));
  const baseline = epochs(refineContacts(event)), stateAt = cachedStates();
  const interventions = TREATMENTS.map(treatment =>
    runTreatment(treatment, event, reference, baseline, stateAt));
  const validation = validationAtContacts(baseline, stateAt);
  return {
    scope: "Sensitivity experiment on one event and one site; related models share ephemeris ancestry; the explicit Earth treatment is a first-order implementation with Sun-centred frame, not Horizons' algorithm; not a physical uncertainty.",
    benchmark_case: fixture.case_id, site: {...fixture.site}, production_radii_km: original,
    definitions: {...DEFINITIONS}, approximations: [...APPROXIMATIONS],
    reference: referenceReport(reference),
    provenance: {sha256, interventions_declared: [...DECLARED]},
    baseline: {id: 'I0', name: 'baseline', ...report(baseline, reference, baseline)},
    interventions, validation,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    requireCondition(process.argv.length === 3 && process.argv[2] === '--json',
      'usage: node benchmarks/contact-bias-increment2.mjs --json');
    console.log(JSON.stringify(increment2Diagnostic(), null, 2));
  } catch (error) {
    console.error(JSON.stringify({error: error.message}));
    process.exitCode = 1;
  }
}
