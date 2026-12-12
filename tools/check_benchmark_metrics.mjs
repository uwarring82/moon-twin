import test from 'node:test';
import assert from 'node:assert/strict';
import {signedResidual, evaluate, summarize, angularSeparationDeg, eclipseContacts} from '../benchmarks/metrics.mjs';

const near = (a, b, tol = 1e-10) => assert.ok(Math.abs(a - b) <= tol, `${a} differs from ${b}`);

test('signed residual has a defined half-turn tie and rejects invalid periods', () => {
  assert.equal(signedResidual(1, 359, 360), 2);
  assert.equal(signedResidual(359, 1, 360), -2);
  assert.equal(signedResidual(350, -350, 360), -20);
  assert.equal(signedResidual(-350, 350, 360), 20);
  assert.equal(signedResidual(-359, -1, 360), 2);
  assert.equal(signedResidual(-1, -359, 360), -2);
  assert.equal(signedResidual(36001, -36359, 360), 0);
  assert.equal(signedResidual(36001, -36361, 360), 2);
  assert.equal(signedResidual(541, 1, 360), -180);
  assert.equal(signedResidual(-539, 1, 360), -180);
  near(signedResidual(9e307, -9e307, 1e308) / 1e307, -2, 1e-14);
  assert.equal(signedResidual(0, 0), 0);
  for (const absent of [null, undefined, '', '0', NaN, Infinity, -Infinity]) {
    assert.equal(signedResidual(absent, 0), null);
    assert.equal(signedResidual(0, absent), null);
  }
  for (const period of [0, -1, null, '', NaN, Infinity]) assert.throws(() => signedResidual(null, 0, period));
});

test('evaluations preserve missing values, exact zero and inclusive criteria', () => {
  const target = {value: 0, tolerance: 1};
  assert.equal(evaluate(null, target).status, 'indeterminate');
  assert.equal(evaluate('', target).actual, null);
  assert.equal(evaluate(0, target).status, 'pass');
  assert.equal(evaluate(1, target).status, 'pass');
  assert.equal(evaluate(-1.00001, target).status, 'fail');
  for (const value of [null, '', NaN, Infinity]) assert.throws(() => evaluate(0, {...target, value}));
  for (const tolerance of [null, '', -1, NaN, Infinity]) assert.throws(() => evaluate(0, {...target, tolerance}));
});

test('summaries separate units and bodies, expose missingness and use residual RMS', () => {
  const row = (actual, body = 'Sun', unit = 'deg') => evaluate(actual, {body, quantity: 'elevation', unit, value: 0, tolerance: 2});
  const groups = summarize([row(1), row(-3), row(null), row(2, 'Earth'), row(null, 'Sun', 'arcsec')]);
  assert.equal(groups.length, 3);
  assert.equal(groups[0].count, 3);
  assert.equal(groups[0].finite_count, 2);
  assert.deepEqual(groups[0].counts, {pass: 1, fail: 1, indeterminate: 1});
  assert.equal(groups[0].bias, -1);
  near(groups[0].rmse, Math.sqrt(5));
  assert.equal(groups[0].max_abs, 3);
  assert.equal(groups[0].status, 'fail');
  assert.equal(groups[1].status, 'pass');
  assert.equal(groups[2].status, 'indeterminate');
  assert.equal(groups[2].bias, null);
  assert.equal(groups[2].rmse, null);
  assert.equal(groups[2].max_abs, null);
  assert.deepEqual(summarize([]), []);
  assert.throws(() => summarize([{...row(1), unit: ''}]));
  assert.throws(() => summarize([{...row(1), residual: null}]));
});

test('direction separation handles wrap, near alignment, poles and antipodes', () => {
  near(angularSeparationDeg(359, 0, 1, 0), 2);
  near(angularSeparationDeg(40, 90, 280, 90), 0);
  near(angularSeparationDeg(0, 0, 180, 0), 180);
  near(angularSeparationDeg(0, 0, 1e-8, 0), 1e-8, 1e-15);
  for (const el of [91, -91, null, NaN]) assert.throws(() => angularSeparationDeg(0, el, 1, 0));
});

function synthetic(separations = [4, 2.5, 0.5, 2.5, 4], {sunDiameter = 7200, earthDiameter = 14400} = {}) {
  const sun = separations.map((_, i) => ({epoch_utc: new Date(Date.UTC(2025, 2, 14) + i * 10000).toISOString(),
    azimuth_deg: 0, elevation_deg: 0, diameter_arcsec: sunDiameter}));
  const earth = sun.map((r, i) => ({...r, azimuth_deg: separations[i], diameter_arcsec: earthDiameter}));
  return {sun, earth};
}

test('circular-disk contacts use signed roots and report interpolation brackets', () => {
  const {sun, earth} = synthetic();
  const r = eclipseContacts(sun, earth), t0 = Date.parse(sun[0].epoch_utc);
  near(r.contacts.start - t0, 10000 * 2 / 3, 0.001);
  near(r.contacts.totalStart - t0, 17500, 0.001);
  near(r.contacts.totalEnd - t0, 22500, 0.001);
  near(r.contacts.end - t0, 40000 - 10000 * 2 / 3, 0.001);
  assert.equal(r.brackets.start.width_s, 10);
  assert.equal(r.sample_count, 5);
  assert.equal(r.method, 'linear_gap_interpolation');
});

test('partial, absent and unbracketed contacts remain null', () => {
  const p = synthetic([4, 2, 1.5, 2, 4]);
  const partial = eclipseContacts(p.sun, p.earth);
  assert.equal(partial.contacts.totalStart, null);
  assert.equal(partial.contacts.totalEnd, null);
  const a = synthetic([5, 4, 5]);
  assert.deepEqual(eclipseContacts(a.sun, a.earth).contacts, {start: null, totalStart: null, totalEnd: null, end: null});
  const u = synthetic([0.5, 2.5, 4]);
  const unbracketed = eclipseContacts(u.sun, u.earth);
  assert.equal(unbracketed.contacts.start, null);
  assert.equal(unbracketed.contacts.totalStart, null);
  assert.ok(unbracketed.contacts.totalEnd !== null && unbracketed.contacts.end !== null);
  const smaller = synthetic([4, 1.5, 4], {sunDiameter: 14400, earthDiameter: 7200});
  assert.equal(eclipseContacts(smaller.sun, smaller.earth).contacts.totalStart, null);
});

test('bad timestamps, unequal epochs, invalid units and repeated events fail explicitly', () => {
  const {sun, earth} = synthetic();
  for (const bad of [
    {...earth[1], epoch_utc: '2025-02-30T00:00:00Z'},
    {...earth[1], epoch_utc: '2025-03-14T00:00:10'},
    {...earth[1], epoch_utc: earth[0].epoch_utc},
    {...earth[1], epoch_utc: '2025-03-14T00:00:11Z'},
    {...earth[1], elevation_deg: 91},
    {...earth[1], diameter_arcsec: null},
    {...earth[1], diameter_arcsec: '14400'},
    {...earth[1], diameter_arcsec: 0},
  ]) {
    const changed = earth.map((r, i) => i === 1 ? bad : r);
    assert.throws(() => eclipseContacts(sun, changed));
  }
  assert.throws(() => eclipseContacts(sun, earth.slice(1)));
  assert.throws(() => eclipseContacts([], []));
  const repeated = synthetic([4, 2, 4, 2, 4]);
  assert.throws(() => eclipseContacts(repeated.sun, repeated.earth), /multiple eclipse/);
});
