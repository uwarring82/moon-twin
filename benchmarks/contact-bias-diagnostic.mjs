// Frozen WP2 experiment. Run in the full repository; no acquisition or fitting.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {eclipseAt, radiusKm} from '../explorer/ephemeris.mjs';
import {refineContacts} from './model-contacts.mjs';
import {skyWithReferenceClock, CLOCK_PROVENANCE_PATHS} from './clock.mjs';
import {loadHorizonsSnapshot} from './horizons.mjs';
import {angularSeparationDeg, eclipseContacts} from './metrics.mjs';

const ROOT = new URL('../', import.meta.url);
const CASE_PATH = 'benchmarks/cases/B002.json';
const CONTACTS = Object.freeze(['start', 'totalStart', 'totalEnd', 'end']);
const DECLARED = Object.freeze(['I0', 'I1', 'I2', 'I3', 'I4', 'I5']);
const SUN_RADII = Object.freeze([696000, 696340]);
const STEPS = Object.freeze({Earth: 1, Sun: 100});
const SUBSAMPLES = Object.freeze([2, 4]);
const iso = ms => new Date(ms).toISOString();
const seconds = (a, b) => (a - b) / 1000;

function requireCondition(condition, message) {
  if (!condition) throw new Error(`Contact bias diagnostic: ${message}`);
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

// Interpolate the scalar contact gap, never wrapped azimuths. Use the same
// crossing bracket as eclipseContacts and one adjacent row on either side.
function cubicContacts(sun, earth, linear) {
  const times = sun.map(row => Date.parse(row.epoch_utc));
  const gaps = sun.map((s, i) => {
    const e = earth[i];
    const separation = angularSeparationDeg(s.azimuth_deg, s.elevation_deg, e.azimuth_deg, e.elevation_deg);
    return {
      external: separation - e.diameter_arcsec / 7200 - s.diameter_arcsec / 7200,
      internal: separation - e.diameter_arcsec / 7200 + s.diameter_arcsec / 7200,
    };
  });
  const contacts = {}, stencils = {};
  for (const key of CONTACTS) {
    const bracket = linear.brackets[key];
    requireCondition(bracket, `${key}: missing reference bracket`);
    const before = times.indexOf(Date.parse(bracket.before_utc));
    const after = times.indexOf(Date.parse(bracket.after_utc));
    requireCondition(before >= 1 && after > before && after - before <= 2 && before + 2 < times.length,
      `${key}: no four-point stencil`);
    const indices = [before - 1, before, before + 1, before + 2];
    const origin = times[before];
    const x = indices.map(i => seconds(times[i], origin));
    const kind = key === 'totalStart' || key === 'totalEnd' ? 'internal' : 'external';
    const y = indices.map(i => gaps[i][kind]);
    function lagrange(t) {
      return y.reduce((sum, value, i) => {
        let term = value;
        for (let j = 0; j < 4; j++) if (i !== j) term *= (t - x[j]) / (x[i] - x[j]);
        return sum + term;
      }, 0);
    }
    let left = 0, right = seconds(times[after], origin);
    const entering = key === 'start' || key === 'totalStart';
    const sign = entering ? 1 : -1;
    requireCondition(sign * lagrange(left) > 0 && sign * lagrange(right) < 0,
      `${key}: cubic crossing not bracketed`);
    // Same 1 ms numerical bracket target as the existing refinement helper.
    for (let iteration = 0; right - left > 0.001 && iteration < 64; iteration++) {
      const middle = (left + right) / 2;
      if (sign * lagrange(middle) >= 0) left = middle;
      else right = middle;
    }
    requireCondition(right - left <= 0.001, `${key}: cubic root did not converge`);
    contacts[key] = origin + (left + right) * 500;
    stencils[key] = indices.map(i => sun[i].epoch_utc);
  }
  return {contacts: requireContacts(contacts, 'cubic reference'), stencils};
}

export function contactBiasDiagnostic() {
  const sha256 = {};
  function read(path) {
    const bytes = readFileSync(new URL(path, ROOT));
    sha256[path] = createHash('sha256').update(bytes).digest('hex');
    return bytes;
  }
  const fixture = JSON.parse(read(CASE_PATH));
  requireCondition(fixture.case_id === 'B002' && fixture.adapter === 'horizons_eclipse_contacts' &&
    JSON.stringify(fixture.contacts) === JSON.stringify(CONTACTS) && fixture.sample_seconds === 30 &&
    JSON.stringify(fixture.subsample_factors) === JSON.stringify(SUBSAMPLES), 'B002 protocol drift');
  requireCondition(fixture.site.latitude_deg === 0.67416 && fixture.site.longitude_east_deg === 23.47314 &&
    fixture.site.height_km === 0, 'B002 observer drift');

  // Exactly the B002 loading path used by run.mjs; the loader also verifies
  // and hashes its manifest, query specification, acquisition source and rows.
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

  // Hash source dependencies and the files read by clock.mjs at import time.
  for (const path of new Set([
    'benchmarks/contact-bias-diagnostic.mjs', 'benchmarks/model-contacts.mjs',
    'benchmarks/horizons.mjs', 'benchmarks/metrics.mjs', ...CLOCK_PROVENANCE_PATHS,
    'benchmarks/fixtures/time/v1/UTC-TAI.history',
    'explorer/ephemeris.mjs', 'explorer/vision.mjs', 'explorer/history.mjs',
    'explorer/vendor/astronomy-2.1.19.mjs',
  ])) read(path);

  const original = {...radiusKm};
  requireCondition(original.Earth === 6378.137 && original.Sun === 695700, 'production radii drift');
  // One event search, then nine bounded four-contact refinements in total.
  // Every refinement uses the original event and the helper's unchanged options.
  const event = eclipseAt(Date.parse(fixture.anchor_utc));
  const baseline = epochs(refineContacts(event));
  function report(times) {
    requireContacts(times, 'reported model');
    const contacts = Object.fromEntries(CONTACTS.map(key => [key, {
      epoch_ms: times[key], epoch_utc: iso(times[key]),
      residual_s: seconds(times[key], reference.contacts[key]),
      delta_from_I0_s: seconds(times[key], baseline[key]),
    }]));
    return {contacts, summary: statistics(CONTACTS.map(key => contacts[key].residual_s))};
  }
  function atRadius(body, value) {
    const saved = radiusKm[body];
    try {
      radiusKm[body] = value;
      return epochs(refineContacts(event));
    } finally {
      radiusKm[body] = saved;
    }
  }

  const interventions = [];
  interventions.push({id: 'I0', name: 'baseline', ...report(baseline)});
  interventions.push({id: 'I1', name: 'reference clock',
    ...report(epochs(refineContacts(event, ms => skyWithReferenceClock(iso(ms)))))});
  interventions.push({id: 'I2', name: 'Earth radius', radius_km: 6371.0,
    ...report(atRadius('Earth', 6371.0))});
  interventions.push({id: 'I3', name: 'Sun radius', variants: SUN_RADII.map(value => ({
    radius_km: value, ...report(atRadius('Sun', value)),
  }))});
  const sensitivities = Object.entries(STEPS).map(([body, step]) => {
    const minus = atRadius(body, original[body] - step);
    const plus = atRadius(body, original[body] + step);
    return {
      body, step_km: step,
      derivative_s_per_km: Object.fromEntries(CONTACTS.map(key =>
        [key, seconds(plus[key], minus[key]) / (2 * step)])),
      minus: {radius_km: original[body] - step, ...report(minus)},
      plus: {radius_km: original[body] + step, ...report(plus)},
    };
  });
  interventions.push({id: 'I4', name: 'central radius sensitivity', variants: sensitivities});

  // I5 changes the reference estimator only. Its model stays I0, so its frozen
  // residuals and model deltas stay I0. Alternative reference epochs and their
  // shifts are explicit; they are never substituted into residual_s.
  function referenceVariant(method, sampleSeconds, alternative) {
    requireContacts(alternative, method);
    return {
      method, sample_seconds: sampleSeconds, ...report(baseline),
      reference_contacts: Object.fromEntries(CONTACTS.map(key => [key, {
        epoch_ms: alternative[key], epoch_utc: iso(alternative[key]),
        delta_from_linear_30s_s: seconds(alternative[key], reference.contacts[key]),
        delta_from_I0_s: seconds(alternative[key], baseline[key]),
      }])),
    };
  }
  const cubic = cubicContacts(sun, earth, reference);
  const interpolation = [{...referenceVariant('cubic_4_point_lagrange_gap', 30, cubic.contacts),
    stencil_epochs_utc: cubic.stencils}];
  for (const factor of SUBSAMPLES) {
    const coarse = eclipseContacts(sun.filter((_, i) => i % factor === 0), earth.filter((_, i) => i % factor === 0));
    interpolation.push(referenceVariant('linear_gap_interpolation', 30 * factor, coarse.contacts));
  }
  interventions.push({id: 'I5', name: 'reference interpolation', variants: interpolation});

  return {
    scope: 'Sensitivity experiment on one event and one site; related models share ephemeris ancestry; not a physical uncertainty.',
    benchmark_case: fixture.case_id, site: {...fixture.site}, production_radii_km: original,
    definitions: {
      residual_s: 'Model epoch minus the unchanged linear 30 s reference epoch, in seconds, for every model report.',
      delta_from_I0_s: 'Reported epoch minus the refined I0 model epoch, in seconds.',
      I4: 'Each minus/plus probe changes one radius alone; derivative = (t_plus - t_minus) / (2 * step_km).',
      I5: 'Model contacts remain I0. reference_contacts contains the alternative reference epochs; delta_from_linear_30s_s is alternative reference minus frozen reference.',
      statistics: 'Population moments over four signed model residuals; mean-square fraction = mean^2 / mean(residual^2), null if all residuals are zero.',
      epoch_precision: 'ISO UTC strings have milliseconds; epoch_ms retains the numerical root for residual arithmetic.',
    },
    reference: {method: reference.method, sample_seconds: 30, sample_count: reference.sample_count,
      contacts: Object.fromEntries(CONTACTS.map(key => [key, {
        epoch_ms: reference.contacts[key], epoch_utc: iso(reference.contacts[key]),
      }]))},
    provenance: {sha256, interventions_declared: [...DECLARED]},
    interventions,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    requireCondition(process.argv.length === 3 && process.argv[2] === '--json',
      'usage: node benchmarks/contact-bias-diagnostic.mjs --json');
    console.log(JSON.stringify(contactBiasDiagnostic(), null, 2));
  } catch (error) {
    console.error(JSON.stringify({error: error.message}));
    process.exitCode = 1;
  }
}
