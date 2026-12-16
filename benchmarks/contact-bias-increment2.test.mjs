import test from 'node:test';
import assert from 'node:assert/strict';
import {radiusKm} from '../explorer/ephemeris.mjs';
import {increment2Diagnostic, sunValidationAt} from './contact-bias-increment2.mjs';

const CONTACTS = ['start', 'totalStart', 'totalEnd', 'end'];
const PRODUCTION_RADII = {
  Sun: 695700, Earth: 6378.137, Mercury: 2439.7, Venus: 6051.8,
  Mars: 3396.2, Jupiter: 71492, Saturn: 60268, Uranus: 25559, Neptune: 24764,
};

test('WP2 increment 2 frozen protocol', async t => {
  // Share one diagnostic run: no repeated event searches across test checks.
  const result = increment2Diagnostic();

  await t.test('declares exactly I6a, I6b, I6c, I6v in order', () => {
    assert.deepEqual(result.provenance.interventions_declared, ['I6a', 'I6b', 'I6c', 'I6v']);
    assert.deepEqual([...result.interventions.map(row => row.id), result.validation.id],
      ['I6a', 'I6b', 'I6c', 'I6v']);
  });

  await t.test('radiusKm retains every production value after the run', () => {
    assert.deepEqual(radiusKm, PRODUCTION_RADII);
    assert.deepEqual(result.production_radii_km, PRODUCTION_RADII);
  });

  await t.test('explicit Sun comparison is finite at 06:00 UTC', t => {
    const comparison = sunValidationAt(Date.parse('2025-03-14T06:00:00Z'));
    t.diagnostic(`Explicit Sun minus production angular difference: ${comparison.explicit_vs_production_arcsec} arcsec`);
    assert.ok(Number.isFinite(comparison.explicit_vs_production_arcsec));
  });

  await t.test('I6a-I6c each produce four finite ordered contacts', () => {
    for (const id of ['I6a', 'I6b', 'I6c']) {
      const intervention = result.interventions.find(row => row.id === id);
      assert.ok(intervention, id);
      assert.deepEqual(Object.keys(intervention.contacts), CONTACTS);
      const times = CONTACTS.map(key => intervention.contacts[key].epoch_ms);
      assert.ok(times.every(Number.isFinite), `${id}: finite contacts`);
      assert.ok(times.every((ms, i) => !i || ms > times[i - 1]), `${id}: ordered contacts`);
    }
  });
});
