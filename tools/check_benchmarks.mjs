import test from 'node:test';
import assert from 'node:assert/strict';
import {signedResidual,evaluate,run} from '../benchmarks/run.mjs';

test('circular residual wraps and preserves sign',()=>{
  assert.equal(signedResidual(1,359,360),2);
  assert.equal(signedResidual(359,1,360),-2);
  assert.equal(signedResidual(3,5),-2);
  assert.throws(()=>signedResidual(1,2,0));
});
test('missing values and failed tolerances do not pass',()=>{
  const t={value:10,tolerance:1};
  assert.equal(evaluate(null,t).status,'indeterminate');
  assert.equal(evaluate(NaN,t).residual,null);
  assert.equal(evaluate(11,t).status,'pass');
  assert.equal(evaluate(12,t).status,'fail');
  assert.throws(()=>evaluate(10,{value:null,tolerance:1}));
});
test('B001 reproduces existing sky regression and exposes uncertainty gap',()=>{
  const r=run();
  assert.equal(r.case_id,'B001');
  assert.deepEqual(r.counts,{pass:6,fail:0,indeterminate:0});
  assert.equal(r.status,'pass');
  assert.equal(r.observational_validation,'not_assessed');
  assert.equal(r.uncertainty_budget.combined,null);
  assert.equal(r.uncertainty_status,'unquantified');
  assert.equal(r.dataset_role,'legacy_regression_not_holdout');
  assert.match(r.sha256['benchmarks/cases/B001.json'],/^[0-9a-f]{64}$/);
  assert.ok(r.results.every(x=>Number.isFinite(x.residual)));
});
