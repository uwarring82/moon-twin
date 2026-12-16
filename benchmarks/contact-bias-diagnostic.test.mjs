import test from 'node:test';
import assert from 'node:assert/strict';
import {contactBiasDiagnostic} from './contact-bias-diagnostic.mjs';
import {run} from './run.mjs';
import {radiusKm} from '../explorer/ephemeris.mjs';

test('frozen WP2 baseline agrees with B002 and preserves radii and declaration', () => {
  const before = {...radiusKm};
  let diagnostic;
  try {
    diagnostic = contactBiasDiagnostic();
  } finally {
    assert.deepEqual(radiusKm, before, 'all production radii must be restored');
  }
  const expected = run({caseIds: ['B002']}).cases.find(row => row.case_id === 'B002');
  assert.ok(expected);
  assert.equal(expected.results.length, 4);
  const baseline = diagnostic.interventions[0];
  for (const row of expected.results) {
    assert.ok(Number.isFinite(row.numerical_refinement.residual_s));
    assert.equal(baseline.contacts[row.quantity].residual_s, row.numerical_refinement.residual_s,
      `${row.quantity}: I0 must equal run.mjs numerical_refinement.residual_s`);
  }
  const declared = ['I0', 'I1', 'I2', 'I3', 'I4', 'I5'];
  assert.deepEqual(diagnostic.provenance.interventions_declared, declared);
  assert.deepEqual(diagnostic.interventions.map(row => row.id), declared);
  assert.deepEqual(radiusKm, before);
});
