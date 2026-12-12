import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {run,validateCaseCriteria} from '../benchmarks/run.mjs';

const report=run();
const [points,contacts]=report.cases;

test('frozen JPL snapshot covers 30 point quantities and four contacts without fitting',()=>{
  assert.deepEqual(report.counts,{pass:34,fail:0,indeterminate:0});
  assert.equal(report.status,'pass');
  assert.deepEqual(report.coverage.implemented_cases,['B001','B002']);
  assert.equal(report.production_model.parameters_changed,false);
  assert.equal(report.observational_validation,'not_assessed');
  assert.equal(report.uncertainty_status,'unquantified');
  for (const c of report.cases) {
    assert.equal(c.results.length,c.expected_comparisons);
    assert.equal(c.uncertainty_budget.standard_uncertainty.combined,null);
    assert.equal(c.uncertainty_budget.covariance,null);
    assert.ok(c.results.every(x=>Number.isFinite(x.residual)));
  }
  for (const p of ['benchmarks/cases/B001.json','benchmarks/cases/B002.json',
    'benchmarks/fixtures/horizons/v1/points-sun.json','benchmarks/fixtures/horizons/v1/eclipse-earth.json',
    'benchmarks/fixtures/time/v1/UTC-TAI.history','explorer/ephemeris.mjs']) {
    assert.match(report.sha256[p],/^[0-9a-f]{64}$/);
  }
});

test('legacy epochs remain separate from the newly selected model-comparison epochs',()=>{
  assert.equal(points.results.filter(r=>r.dataset_role==='legacy_regression').length,12);
  assert.equal(points.results.filter(r=>r.dataset_role==='prospective_model_comparison').length,18);
  assert.equal(points.summary_by_role.legacy_regression.length,6);
  assert.equal(points.summary_by_role.prospective_model_comparison.length,6);
  assert.equal(points.direction_diagnostics.length,10);
  assert.ok(points.results.some(r=>r.quantity==='elevation' && r.value<0),'below-horizon reference points were retained');
});

test('future time conversion is unknown and the clock intervention exposes compensation',()=>{
  assert.deepEqual(points.clock_ablation.counts,{pass:24,fail:0,indeterminate:6});
  const future=points.clock_ablation.results.filter(r=>r.epoch_utc.startsWith('2030'));
  assert.equal(future.length,6);
  assert.ok(future.every(r=>r.actual===null && r.residual===null));
  const clock=points.uncertainty_budget.diagnostics.clock.find(c=>c.epoch_utc.startsWith('2025'));
  assert.ok(Math.abs(clock.offset_s-5.380269418)<0.000002);
  assert.equal(clock.reference_tt_minus_utc_s,69.184);
  const sun=points.direction_diagnostics.filter(d=>d.body==='Sun');
  assert.ok(sun.find(d=>d.epoch_utc.startsWith('2024')).reference_clock_separation <
    sun.find(d=>d.epoch_utc.startsWith('2024')).production_separation);
  assert.ok(sun.find(d=>d.epoch_utc.startsWith('2025')).reference_clock_separation >
    sun.find(d=>d.epoch_utc.startsWith('2025')).production_separation);
});

test('contact report distinguishes sampling, search rounding and clock shifts',()=>{
  assert.equal(contacts.reference_sample_count,721);
  assert.equal(contacts.results.length,4);
  for (const row of contacts.results) {
    assert.equal(row.numerical_refinement.status,'refined');
    assert.ok(row.numerical_refinement.bracket_width_s<=0.001);
    assert.equal(row.clock_ablation.status,'refined');
    assert.ok(Math.abs(row.numerical_refinement.delta_from_reported_s)<0.75);
    assert.ok(Math.abs(row.clock_ablation.delta_from_same_model_refined_s-5.38)<0.01);
    assert.equal(row.reference_sampling.bracket.width_s,30);
    assert.deepEqual(row.reference_sampling.coarser_estimates.map(r=>r.sample_seconds),[60,120]);
  }
  const d=contacts.uncertainty_budget.diagnostics;
  assert.ok(d.max_reference_60s_vs_30s_s<0.03);
  assert.ok(d.max_reference_120s_vs_30s_s<0.08);
  assert.equal(contacts.uncertainty_budget.standard_uncertainty.numerical,null);
});

test('selection errors fail explicitly and the command works outside the checkout',()=>{
  assert.throws(()=>run({caseIds:[]}),/case selection/);
  assert.throws(()=>run({caseIds:['B099']}),/case selection/);
  assert.throws(()=>run({caseIds:['B001','B001']}),/case selection/);
  const script=fileURLToPath(new URL('../benchmarks/run.mjs',import.meta.url));
  const success=spawnSync(process.execPath,[script,'--case','B002'],{cwd:'/',encoding:'utf8'});
  assert.equal(success.status,0,success.stderr);
  const result=JSON.parse(success.stdout);
  assert.deepEqual(result.cases.map(c=>c.case_id),['B002']);
  assert.equal(result.coverage.sky_epochs,0);
  assert.equal(result.coverage.eclipse_events,1);
  const failure=spawnSync(process.execPath,[script,'--case','B099'],{cwd:'/',encoding:'utf8'});
  assert.equal(failure.status,2);
  const invalid=JSON.parse(failure.stdout);
  assert.equal(invalid.status,'invalid');
  assert.equal(invalid.counts,null);
});

test('case metadata cannot relabel degrees as arcseconds or remove circular wrapping',()=>{
  const wrongUnit=structuredClone(points);
  wrongUnit.criteria.find(c=>c.quantity==='elevation').unit='arcsec';
  assert.throws(()=>validateCaseCriteria(wrongUnit),/unit/);
  const wrongPeriod=structuredClone(points);
  delete wrongPeriod.criteria.find(c=>c.quantity==='azimuth').period;
  assert.throws(()=>validateCaseCriteria(wrongPeriod),/period/);
  assert.throws(()=>validateCaseCriteria({...contacts,tolerance_s:null}),/tolerance/);
  assert.throws(()=>validateCaseCriteria({...contacts,published_claim_s:-1}),/tolerance/);
});
