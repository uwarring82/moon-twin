import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {clockDiagnostic, skyWithReferenceClock, clockProvenance} from '../benchmarks/clock.mjs';
import {skyAt, eagleTouchdown} from '../explorer/ephemeris.mjs';
import {MakeTime, GeoVector} from '../explorer/vendor/astronomy-2.1.19.mjs';

const near = (a, b, tol = 1e-10) => assert.ok(Math.abs(a - b) <= tol, `${a} differs from ${b}`);

test('clock provenance preserves the primary bytes and normalizes every post-1972 step', () => {
  const raw = readFileSync(new URL('../benchmarks/fixtures/time/v1/UTC-TAI.history', import.meta.url));
  const manifest = JSON.parse(readFileSync(new URL('../benchmarks/fixtures/time/v1/manifest.json', import.meta.url)));
  assert.equal(createHash('sha256').update(raw).digest('hex'), clockProvenance.sha256);
  assert.equal(raw.length, manifest.source.bytes);
  assert.equal(manifest.source.http.status, 200);
  assert.match(raw.toString(), /1968\s+Feb\.\s+1\s+-\s+1972\s+Jan\.\s+1\s+4\.213\s+170\s+0s/);
  assert.match(raw.toString(), /39\s+126\).*0\.002\s+592s/);
  const months = {Jan: '01', Jul: '07'};
  let year;
  const normalized = [];
  for (const line of raw.toString().split('\n')) {
    const r = /^\s*(?:(\d{4})\s+)?([A-Za-z]+)\.?\s+(\d+)\.?\s*-.*?\s(\d+)s\s*$/.exec(line);
    if (!r) continue;
    if (r[1]) year = r[1];
    if (+year < 1972) continue;
    assert.ok(months[r[2]], `Unexpected normalized step month in ${line}`);
    normalized.push({start_utc_inclusive: `${year}-${months[r[2]]}-${r[3].padStart(2, '0')}T00:00:00Z`, tai_minus_utc_s: +r[4]});
  }
  assert.deepEqual(normalized, manifest.tai_minus_utc_steps);
});

test('Apollo clock includes the pre-1972 UTC drift and current clock uses recorded leaps', () => {
  const apollo = clockDiagnostic('1969-07-21T18:00:00Z');
  assert.equal(apollo.status, 'quantified');
  near(apollo.reference_tt_minus_utc_s, 39.760938, 1e-12);
  near(apollo.model_tt_minus_utc_s, 39.71069979015738, 1e-6);
  near(apollo.offset_s, -0.05023820984262, 1e-6);
  const modern = clockDiagnostic('2025-03-14T06:58:51Z');
  assert.equal(modern.status, 'quantified');
  near(modern.reference_tt_minus_utc_s, 69.184);
  near(modern.offset_s, 5.380269417896869, 1e-6);
  assert.equal(modern.physical_uncertainty_s, null);
  assert.equal(modern.tdb_tt_periodic_bound_s, 0.002);
  near(clockDiagnostic('2016-12-31T23:59:59Z').reference_tt_minus_utc_s, 68.184);
  near(clockDiagnostic('2017-01-01T00:00:00Z').reference_tt_minus_utc_s, 69.184);
});

test('future dates, unsupported history and malformed UTC cannot create false clock evidence', () => {
  for (const iso of ['1968-01-31T23:59:59Z', '2030-01-01T00:00:00Z', '2026-12-12T00:00:00.001Z']) {
    const r = clockDiagnostic(iso);
    assert.equal(r.status, 'unquantified');
    assert.ok(Number.isFinite(r.model_tt_minus_utc_s));
    assert.equal(r.reference_tt_minus_utc_s, null);
    assert.equal(r.offset_s, null);
    assert.equal(skyWithReferenceClock(iso), null);
  }
  assert.equal(clockDiagnostic('1968-02-01T00:00:00Z').status, 'quantified');
  assert.equal(clockDiagnostic('2026-12-12T00:00:00Z').status, 'quantified');
  for (const value of [null, 0, '', 'not-a-date', '2025-02-30T00:00:00Z', '2025-03-14T00:00:00', '2016-12-31T23:59:60Z', '2025-03-14T00:00:00+00:00']) {
    const r = clockDiagnostic(value);
    assert.equal(r.status, 'invalid_epoch');
    assert.equal(r.model_tt_minus_utc_s, null);
    assert.equal(r.offset_s, null);
    assert.equal(skyWithReferenceClock(value), null);
  }
});

test('reference intervention reaches the light-travel calculation without changing production state', () => {
  const iso = '2025-03-14T06:58:51Z', date = new Date(iso);
  const before = skyAt(date);
  const corrected = skyWithReferenceClock(iso);
  assert.ok(corrected);
  assert.deepEqual(skyAt(date), before);
  const baselineTime = MakeTime(date);
  const defaultSolar = GeoVector('Sun', baselineTime, true);
  // This guards the important intervention boundary: light travel must keep
  // the reference clock, rather than silently reverting to the default one.
  const partialTime = MakeTime(date);
  partialTime.tt = partialTime.ut + 69.184 / 86400;
  // The merged historical-state adapter requires a finite UTC value. Keep
  // this negative control's original AddDays; only supply its Date identity.
  Object.defineProperty(partialTime, 'valueOf', {value: () => +date});
  const partialSolar = GeoVector('Sun', partialTime, true);
  near(partialSolar.x, defaultSolar.x, 1e-12);
  near(partialSolar.y, defaultSolar.y, 1e-12);
  const partial = skyAt(partialTime);
  assert.ok(Math.abs(corrected.bodies.Sun.altitude - partial.bodies.Sun.altitude) > 1e-5);
  for (const name of ['Sun', 'Earth']) {
    assert.ok(Number.isFinite(corrected.bodies[name].azimuth));
    assert.ok(Number.isFinite(corrected.bodies[name].altitude));
    assert.ok(Number.isFinite(corrected.bodies[name].radius));
  }
  assert.equal(corrected.eaglePresent, true);
  assert.equal(skyWithReferenceClock(new Date(eagleTouchdown - 1000).toISOString()).eaglePresent, false);
});
