// An isolated benchmark intervention. The production renderer keeps its clock.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {skyAt} from '../explorer/ephemeris.mjs';
import {MakeTime} from '../explorer/vendor/astronomy-2.1.19.mjs';

const DAY_MS = 86400000, DAY_S = 86400, J2000_MS = Date.UTC(2000, 0, 1, 12);
const manifestURL = new URL('./fixtures/time/v1/manifest.json', import.meta.url);
const manifest = JSON.parse(readFileSync(manifestURL, 'utf8'));
const history = readFileSync(new URL('./fixtures/time/v1/UTC-TAI.history', import.meta.url));
if (createHash('sha256').update(history).digest('hex') !== manifest.source.sha256 || history.length !== manifest.source.bytes) {
  throw new Error('The frozen IERS clock source does not match its provenance manifest');
}
const toUT = iso => (Date.parse(iso) - J2000_MS) / DAY_MS;
const firstUT = toUT(manifest.scope.earliest_utc_inclusive);
const lastUT = toUT(manifest.scope.latest_utc_inclusive);
const driftEndUT = toUT(manifest.historical_drift.end_utc_exclusive);
const steps = manifest.tai_minus_utc_steps.map(r => ({ut: toUT(r.start_utc_inclusive), offset: r.tai_minus_utc_s}));

export const CLOCK_PROVENANCE_PATHS = Object.freeze([
  'benchmarks/clock.mjs',
  'benchmarks/fixtures/time/v1/manifest.json',
  manifest.source.path,
]);

export const clockProvenance = Object.freeze({
  snapshot_id: manifest.snapshot_id,
  path: manifest.source.path,
  sha256: manifest.source.sha256,
  url: manifest.source.url,
  retrieved_at_utc: manifest.source.retrieved_at_utc,
  earliest_utc_inclusive: manifest.scope.earliest_utc_inclusive,
  latest_utc_inclusive: manifest.scope.latest_utc_inclusive,
  tt_minus_tai_s: manifest.tt_minus_tai_s,
  tt_minus_tai_source: manifest.tt_minus_tai_source,
});

function parseUTC(epoch) {
  if (typeof epoch !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(epoch)) return null;
  const date = new Date(epoch);
  if (!Number.isFinite(+date)) return null;
  // Date alone silently normalizes impossible dates such as February 30.
  const expected = epoch.replace(/(?:\.(\d{1,3}))?Z$/, (_, f = '') => `.${f.padEnd(3, '0')}Z`);
  return date.toISOString() === expected ? date : null;
}

function referenceTTminusUTC(ut) {
  if (!Number.isFinite(ut) || ut < firstUT || ut > lastUT) return null;
  if (ut < driftEndUT) {
    const d = manifest.historical_drift;
    const mjdUTC = ut + 51544.5;
    return manifest.tt_minus_tai_s + d.tai_minus_utc_offset_s + (mjdUTC - d.reference_mjd) * d.rate_s_per_day;
  }
  for (let i = steps.length - 1; i >= 0; --i) {
    if (ut >= steps[i].ut) return manifest.tt_minus_tai_s + steps[i].offset;
  }
  return null;
}

/**
 * A deterministic difference between the shipped TT approximation and the frozen
 * IERS UTC/TAI convention. This is not a physical uncertainty or validation score.
 * Malformed/leap-second labels are invalid; dates outside the snapshot are unknown.
 * Horizons quantity 30 is TDB-UTC: subtract reference_tt_minus_utc_s from that
 * quantity to retain TDB-TT separately (periodic magnitude <= 0.002 seconds).
 */
export function clockDiagnostic(epoch_utc) {
  const date = parseUTC(epoch_utc);
  const time = date ? MakeTime(date) : null;
  const model = time ? (time.tt - time.ut) * DAY_S : null;
  const reference = time ? referenceTTminusUTC(time.ut) : null;
  return {
    epoch_utc: date?.toISOString() ?? null,
    status: !date ? 'invalid_epoch' : reference === null ? 'unquantified' : 'quantified',
    reason: !date ? 'Expected a real UTC ISO timestamp with explicit Z, at millisecond precision or coarser; leap-second labels are unsupported.'
      : reference === null ? 'Outside the frozen UTC-TAI history scope; no extrapolation.' : null,
    model_tt_minus_utc_s: model,
    reference_tt_minus_utc_s: reference,
    offset_s: reference === null ? null : model - reference,
    offset_definition: 'model TT-minus-UTC minus reference TT-minus-UTC',
    physical_uncertainty_s: null,
    tdb_tt_periodic_bound_s: manifest.tdb_tt.maximum_periodic_difference_s,
    tdb_tt_note: manifest.tdb_tt.meaning,
    source: clockProvenance,
  };
}

class UnsupportedClockTime extends RangeError {}

function referenceTime(ut) {
  const offset = referenceTTminusUTC(ut);
  if (offset === null) throw new UnsupportedClockTime('Reference clock is unavailable at an internal ephemeris epoch');
  const time = MakeTime(ut);
  time.tt = ut + offset / DAY_S;

  // AstroTime.AddDays otherwise constructs a fresh default-polynomial clock.
  // A .tt assignment alone would leave the Sun's light-travel calculation on
  // that default clock while changing the Moon and surface orientation.
  // Override only this instance, propagate the same reference convention, and
  // add uniform TT days. Iteration converts back to UTC for the next instance.
  // UTC labels inside a leap-second gap cannot be represented by JS Date;
  // nonconvergence there makes the entire diagnostic unavailable.
  Object.defineProperty(time, 'AddDays', {value(days) {
    if (!Number.isFinite(days)) throw new TypeError('Expected finite elapsed days');
    const targetTT = time.tt + days;
    let candidate = time.ut + days;
    for (let i = 0; i < 8; ++i) {
      const shift = referenceTTminusUTC(candidate);
      if (shift === null) throw new UnsupportedClockTime('Light-travel epoch is outside the frozen reference clock scope');
      const next = targetTT - shift / DAY_S;
      if (Math.abs(next - candidate) < 1e-11) return referenceTime(next);
      candidate = next;
    }
    throw new UnsupportedClockTime('An internal epoch is not representable by the UTC Date convention');
  }});
  // skyAt also uses numeric Date coercion for the touchdown visibility flag.
  Object.defineProperty(time, 'valueOf', {value: () => time.ut * DAY_MS + J2000_MS});
  return time;
}

/**
 * Returns a sky computed with reference TT, or null when the reference clock is
 * unavailable. This adapter is for celestial-geometry sensitivity experiments;
 * it does not change the renderer, fit parameters, or correct UT1, lunar frame,
 * ephemeris dynamics, observer aberration, limb shape, or physical uncertainty.
 */
export function skyWithReferenceClock(epoch_utc) {
  const date = parseUTC(epoch_utc);
  if (!date) return null;
  try {
    return skyAt(referenceTime((+date - J2000_MS) / DAY_MS));
  } catch (error) {
    if (error instanceof UnsupportedClockTime) return null;
    throw error;
  }
}
