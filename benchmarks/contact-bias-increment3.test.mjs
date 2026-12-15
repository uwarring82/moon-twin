import test from 'node:test';
import assert from 'node:assert/strict';
import {radiusKm} from '../explorer/ephemeris.mjs';
import {increment3Diagnostic} from './contact-bias-increment3.mjs';

const CONTACTS = ['start', 'totalStart', 'totalEnd', 'end'];
const PRODUCTION_RADII = {
  Sun: 695700, Earth: 6378.137, Mercury: 2439.7, Venus: 6051.8,
  Mars: 3396.2, Jupiter: 71492, Saturn: 60268, Uranus: 25559, Neptune: 24764,
};

test('increment 3: declared I6d harness', async t => {
  // A single diagnostic run serves all checks; no repeated event searches.
  const result = increment3Diagnostic();

  await t.test('declaration and reports contain exactly I6d1, I6d2 in order', () => {
    assert.deepEqual(result.provenance.interventions_declared, ['I6d1', 'I6d2']);
    assert.deepEqual(result.interventions.map(row => row.id), ['I6d1', 'I6d2']);
  });

  await t.test('production radii are unchanged after the run', () => {
    assert.deepEqual(radiusKm, PRODUCTION_RADII);
    assert.deepEqual(result.production_radii_km, PRODUCTION_RADII);
  });

  for (const intervention of result.interventions) {
    await t.test(`${intervention.id} has four finite ordered contacts`, () => {
      assert.deepEqual(Object.keys(intervention.contacts), CONTACTS);
      const times = CONTACTS.map(key => intervention.contacts[key].epoch_ms);
      assert.ok(times.every(Number.isFinite));
      assert.ok(times.every((value, i) => i === 0 || value > times[i - 1]));
    });
  }

  await t.test('Sun shift at 2025-03-14T06:00:00Z is finite', t => {
    const probe = result.direction_probe;
    assert.equal(probe.epoch_ms, Date.parse('2025-03-14T06:00:00Z'));
    t.diagnostic(`Sun shift against production at ${probe.epoch_utc}: ${probe.sun_shift_arcsec} arcsec`);
    assert.ok(Number.isFinite(probe.sun_shift_arcsec));
  });
});
