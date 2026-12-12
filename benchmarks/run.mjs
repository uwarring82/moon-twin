// Offline comparison only: acquisition is an explicit, separate command.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {skyAt, eclipseAt, RAD} from '../explorer/ephemeris.mjs';
import {loadHorizonsSnapshot} from './horizons.mjs';
import {evaluate, signedResidual, summarize, angularSeparationDeg, eclipseContacts} from './metrics.mjs';
import {refineContacts} from './model-contacts.mjs';
import {clockDiagnostic, skyWithReferenceClock, CLOCK_PROVENANCE_PATHS, clockProvenance} from './clock.mjs';
import {runPhotographicCase} from './photographic-case.mjs';
export {evaluate, signedResidual};

const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root));
const hash = p => createHash('sha256').update(read(p)).digest('hex');
const CASE_IDS = ['B001', 'B002', 'B008'];
const registryPath = 'benchmarks/references.json';
const casePath = id => `benchmarks/cases/${id}.json`;
const countsOf = rows => Object.fromEntries(['pass','fail','indeterminate'].map(s=>[s,rows.filter(r=>r.status===s).length]));
const statusOf = counts => counts.fail ? 'fail' : counts.indeterminate || !counts.pass ? 'indeterminate' : 'pass';
const iso = ms => Number.isFinite(ms) ? new Date(ms).toISOString() : null;
const deltaSeconds = (a,b) => Number.isFinite(a) && Number.isFinite(b) ? (a-b)/1000 : null;
const maxAbs = values => values.length && values.every(Number.isFinite) ? Math.max(...values.map(Math.abs)) : null;
const quantity = (body,key) => key === 'azimuth' ? body?.azimuth : key === 'elevation' ? body?.altitude :
  key === 'diameter' && Number.isFinite(body?.radius) ? 2*body.radius/RAD*3600 : null;
const field = {azimuth:'azimuth_deg', elevation:'elevation_deg', diameter:'diameter_arcsec'};

function requireCondition(condition, message) {
  if (!condition) throw new Error(message);
}

function commonBudget() {
  return {
    standard_uncertainty: {reference:null, input:null, numerical:null, frame:null, parameter:null,
      model_form:null, representativeness:null, combined:null},
    covariance: null,
    status:'unquantified',
    note:'Measured residuals, numerical sensitivities and printed increments are distinct diagnostics. Unknown contributions are not zero and are not combined in quadrature.'
  };
}

export function validateCaseCriteria(fixture) {
  if (fixture.case_id==='B001') {
    const supported={azimuth:{unit:'deg',period:360},elevation:{unit:'deg'},diameter:{unit:'arcsec'}};
    requireCondition(Array.isArray(fixture.criteria) && fixture.criteria.length===3 &&
      new Set(fixture.criteria.map(c=>c.quantity)).size===3, 'point observables incomplete');
    for (const criterion of fixture.criteria) {
      const expected=supported[criterion.quantity];
      requireCondition(expected && criterion.unit===expected.unit && criterion.period===expected.period &&
        Number.isFinite(criterion.tolerance) && criterion.tolerance>=0, 'unsupported quantity, unit, period or tolerance');
    }
  } else if (fixture.case_id==='B002') {
    requireCondition([fixture.tolerance_s,fixture.published_claim_s].every(n=>Number.isFinite(n) && n>=0), 'invalid contact tolerance');
    requireCondition(fixture.sample_seconds===30 && JSON.stringify(fixture.subsample_factors)==='[2,4]', 'unsupported contact sampling protocol');
  } else if (fixture.case_id==='B008') {
    requireCondition(fixture.comparison_kind==='observational_planar_diagnostic' &&
      fixture.criteria?.tolerance_px===null && fixture.criteria.physical_accuracy_status==='indeterminate',
      'photographic diagnostic cannot assign a physical acceptance tolerance');
  } else throw new Error('unknown benchmark case');
}

function checkCase(fixture, snapshot, registry) {
  validateCaseCriteria(fixture);
  requireCondition(fixture.schema_version === '0.2.0' && fixture.comparison_kind === 'model_intercomparison', 'unsupported benchmark case');
  requireCondition(registry.references.some(r=>r.id===fixture.reference_id), 'unregistered reference');
  requireCondition(fixture.reference_id===snapshot.manifest.source_id, 'case/reference mismatch');
  // The production model has a fixed observer. Changing the case alone cannot move it.
  requireCondition(fixture.site.latitude_deg===0.67416 && fixture.site.longitude_east_deg===23.47314 && fixture.site.height_km===0,
    'production adapter only supports Eagle at zero height');
  requireCondition(snapshot.querySpec.common_parameters.SITE_COORD==='23.47314,0.67416,0', 'reference/case observer mismatch');
  requireCondition(Object.keys(fixture.datasets).sort().join(',')==='Earth,Sun', 'both Sun and Earth references are required');
  for (const [body,id] of Object.entries(fixture.datasets)) {
    requireCondition(snapshot.datasets[id]?.record.body===body, 'case/body dataset mismatch');
  }
}

function pointsCase(fixture, snapshot) {
  requireCondition(fixture.adapter==='horizons_points', 'wrong point adapter');
  requireCondition(JSON.stringify(fixture.epochs)===JSON.stringify(snapshot.querySpec.point_epochs), 'epoch selection drift');
  const rows=[], ablationRows=[], directions=[], clocks=[];
  for (const epoch of fixture.epochs) {
    const epoch_utc = new Date(epoch.epoch_utc).toISOString();
    const sky = skyAt(new Date(epoch_utc));
    const corrected = skyWithReferenceClock(epoch_utc);
    const diagnostic = clockDiagnostic(epoch_utc);
    const refSun = snapshot.datasets[fixture.datasets.Sun].rows.find(r=>r.epoch_utc===epoch_utc);
    requireCondition(refSun, 'missing Sun epoch');
    clocks.push({epoch_utc, ...diagnostic, horizons_tdb_minus_utc_s:refSun.tdb_minus_utc_s,
      note:'Horizons quantity 30 is TDB-UTC. The frozen civil-time table supplies TT-UTC; their difference is not a UTC conversion error.'});
    for (const [body,id] of Object.entries(fixture.datasets)) {
      const ref = snapshot.datasets[id].rows.find(r=>r.epoch_utc===epoch_utc);
      requireCondition(ref, 'missing point reference');
      const b=sky.bodies[body], cb=corrected?.bodies[body];
      for (const criterion of fixture.criteria) {
        const target={...criterion,body,epoch_utc,dataset_role:epoch.role,value:ref[field[criterion.quantity]]};
        rows.push(evaluate(quantity(b,criterion.quantity),target));
        ablationRows.push(evaluate(quantity(cb,criterion.quantity),target));
      }
      directions.push({body,epoch_utc,unit:'arcsec',
        production_separation:angularSeparationDeg(b.azimuth,b.altitude,ref.azimuth_deg,ref.elevation_deg)*3600,
        reference_clock_separation:cb ? angularSeparationDeg(cb.azimuth,cb.altitude,ref.azimuth_deg,ref.elevation_deg)*3600 : null,
        note:'Direction separation avoids the azimuth coordinate singularity near zenith; no acceptance threshold assigned.'});
    }
  }
  const counts=countsOf(rows);
  const byRole=Object.fromEntries([...new Set(rows.map(r=>r.dataset_role))].map(role=>[role,summarize(rows.filter(r=>r.dataset_role===role))]));
  const budget=commonBudget();
  budget.diagnostics={clock:clocks,printed_resolution:Object.fromEntries(Object.entries(fixture.datasets).map(([body,id])=>
    [body,snapshot.datasets[id].metadata.printed_resolution]))};
  return {...fixture,counts,status:statusOf(counts),expected_comparisons:fixture.epochs.length*2*3,
    observational_validation:'not_assessed',uncertainty_budget:budget,summary_by_role:byRole,results:rows,
    direction_diagnostics:directions,
    clock_ablation:{kind:'controlled_sensitivity_not_production_change',
      note:'The reference clock is applied locally to Astronomy Engine time instances, including AddDays. No parameter is fitted. The future epoch remains indeterminate because future leap seconds are unknown.',
      counts:countsOf(ablationRows),results:ablationRows,summary:summarize(ablationRows)}};
}

function contactsCase(fixture,snapshot) {
  requireCondition(fixture.adapter==='horizons_eclipse_contacts', 'wrong contact adapter');
  requireCondition(fixture.contacts.join(',')==='start,totalStart,totalEnd,end', 'contact coverage drift');
  const rowsFor=body=>snapshot.datasets[fixture.datasets[body]].rows;
  const sun=rowsFor('Sun'), earth=rowsFor('Earth');
  requireCondition(iso(Date.parse(fixture.interval_utc[0]))===sun[0].epoch_utc &&
    iso(Date.parse(fixture.interval_utc[1]))===sun.at(-1).epoch_utc, 'contact interval drift');
  requireCondition(sun.every((r,i)=>!i || Date.parse(r.epoch_utc)-Date.parse(sun[i-1].epoch_utc)===fixture.sample_seconds*1000), 'contact sampling drift');
  requireCondition(fixture.subsample_factors.every(n=>Number.isSafeInteger(n) && n>1), 'invalid subsample factor');
  const reference=eclipseContacts(sun,earth);
  const coarse=fixture.subsample_factors.map(factor=>({sample_seconds:fixture.sample_seconds*factor,
    ...eclipseContacts(sun.filter((_,i)=>i%factor===0),earth.filter((_,i)=>i%factor===0))}));
  const event=eclipseAt(Date.parse(fixture.anchor_utc));
  const refined=refineContacts(event);
  const corrected=refineContacts(event,ms=>skyWithReferenceClock(new Date(ms).toISOString()));
  const results=fixture.contacts.map(contact=>{
    const ref=reference.contacts[contact];
    // Missing reference contacts are indeterminate rather than evaluated against zero.
    const residual=deltaSeconds(event?.[contact],ref);
    const base={body:'Earth/Sun',quantity:contact,unit:'s',value:Number.isFinite(ref)?ref/1000:null,
      actual:Number.isFinite(event?.[contact])?event[contact]/1000:null,tolerance:fixture.tolerance_s,
      residual,status:residual===null?'indeterminate':Math.abs(residual)<=fixture.tolerance_s?'pass':'fail'};
    return {...base,reference_utc:iso(ref),actual_utc:iso(event?.[contact]),
      published_claim:{tolerance_s:fixture.published_claim_s,status:residual===null?'indeterminate':Math.abs(residual)<=fixture.published_claim_s?'pass':'fail'},
      reference_sampling:{sample_seconds:fixture.sample_seconds,bracket:reference.brackets[contact],
        coarser_estimates:coarse.map(c=>({sample_seconds:c.sample_seconds,epoch_utc:iso(c.contacts[contact]),
          delta_from_30s_s:deltaSeconds(c.contacts[contact],ref)}))},
      numerical_refinement:{...refined[contact],epoch_utc:iso(refined[contact].epoch_ms),
        residual_s:deltaSeconds(refined[contact].epoch_ms,ref)},
      clock_ablation:{...corrected[contact],epoch_utc:iso(corrected[contact].epoch_ms),
        residual_s:deltaSeconds(corrected[contact].epoch_ms,ref),
        delta_from_same_model_refined_s:deltaSeconds(corrected[contact].epoch_ms,refined[contact].epoch_ms)}};
  });
  const counts=countsOf(results), budget=commonBudget();
  budget.diagnostics={
    max_reference_60s_vs_30s_s:maxAbs(results.map(r=>r.reference_sampling.coarser_estimates.find(x=>x.sample_seconds===60)?.delta_from_30s_s)),
    max_reference_120s_vs_30s_s:maxAbs(results.map(r=>r.reference_sampling.coarser_estimates.find(x=>x.sample_seconds===120)?.delta_from_30s_s)),
    max_production_vs_refined_s:maxAbs(results.map(r=>r.numerical_refinement.delta_from_reported_s)),
    max_clock_ablation_shift_s:maxAbs(results.map(r=>r.clock_ablation.delta_from_same_model_refined_s)),
    numerical_note:'Refinement changes the root search and retains production geometry. Its bracket width is not a physical uncertainty. Date-based model evaluation resolves milliseconds.',
    sampling_note:'Subsampling changes discretization only; these differences do not bound the unknown 30 s interpolation error.',
    clock_note:'Replacing one approximate time conversion is a sensitivity experiment. It does not establish correct lunar frames, observer corrections, or physical limb contacts.'
  };
  return {...fixture,counts,status:statusOf(counts),expected_comparisons:4,observational_validation:'not_assessed',
    uncertainty_budget:budget,reference_method:reference.method,reference_sample_count:reference.sample_count,
    model_event:event,results};
}

export function run({caseIds=CASE_IDS}={}) {
  requireCondition(Array.isArray(caseIds) && caseIds.length && new Set(caseIds).size===caseIds.length && caseIds.every(id=>CASE_IDS.includes(id)), 'unknown, duplicate or empty case selection');
  const registry=JSON.parse(read(registryPath)), snapshots=new Map(), cases=[];
  const paths=[registryPath,'benchmarks/run.mjs','benchmarks/horizons.mjs','benchmarks/metrics.mjs',
    'benchmarks/model-contacts.mjs',...CLOCK_PROVENANCE_PATHS,'explorer/ephemeris.mjs','explorer/vision.mjs',
    'explorer/history.mjs','explorer/vendor/astronomy-2.1.19.mjs'];
  let sha256={};
  for (const id of caseIds) {
    const path=casePath(id), fixture=JSON.parse(read(path)); paths.push(path);
    requireCondition(fixture.case_id===id, 'case ID mismatch');
    if (id==='B008') {
      validateCaseCriteria(fixture);
      requireCondition(registry.references.some(r=>r.id===fixture.reference_id), 'unregistered photographic reference');
      const result=runPhotographicCase(fixture);
      cases.push(result);
      Object.assign(sha256,result.sha256);
      continue;
    }
    if (!snapshots.has(fixture.manifest)) snapshots.set(fixture.manifest,loadHorizonsSnapshot(fixture.manifest));
    const snapshot=snapshots.get(fixture.manifest);
    checkCase(fixture,snapshot,registry);
    cases.push(id==='B001'?pointsCase(fixture,snapshot):contactsCase(fixture,snapshot));
    Object.assign(sha256,snapshot.sha256);
  }
  let commit=null,dirty=null;
  try {
    const cwd=fileURLToPath(root);
    commit=execFileSync('git',['rev-parse','HEAD'],{cwd,encoding:'utf8'}).trim();
    dirty=execFileSync('git',['status','--porcelain'],{cwd,encoding:'utf8'}).trim()!=='';
  } catch { /* A source archive is still identified by its file hashes. */ }
  sha256={...sha256,...Object.fromEntries(paths.map(p=>[p,hash(p)]))};
  const counts=countsOf(cases.flatMap(c=>c.results));
  const photographic=cases.filter(c=>c.case_id==='B008'),hasComputed=cases.some(c=>c.comparison_kind==='model_intercomparison');
  return {schema_version:'0.2.0',suite_id:'lunar-model-observatory',comparison_kind:photographic.length?(hasComputed?'mixed_diagnostics':'observational_planar_diagnostic'):'model_intercomparison',
    generated_at_utc:new Date().toISOString(),commit,dirty,node:process.version,
    production_model:{...(hasComputed?{ephemeris_library:'Astronomy Engine 2.1.19',observer:'Eagle'}:{}),
      ...(photographic.length?{equipment:'Production Apollo 11 LRRR geometry, fixed baseline'}:{}),parameters_changed:false},
    counts,status:statusOf(counts),uncertainty_status:'unquantified',observational_validation:photographic.length?'conditional_same_image_diagnostic_accuracy_indeterminate':'not_assessed',
    coverage:{implemented_cases:caseIds,compared_institutions:[...(hasComputed?['NASA/JPL']:[]),...(photographic.length?['NASA/JSC']:[])],sites:1,
      sky_epochs:cases.filter(c=>c.case_id==='B001').reduce((n,c)=>n+c.epochs.length,0),
      eclipse_events:cases.filter(c=>c.case_id==='B002').length,
      photographic_frames:photographic.length,
      photographic_check_features:photographic.reduce((n,c)=>n+c.checks.expected_count,0),
      photographic_measured_features:photographic.reduce((n,c)=>n+c.checks.measured_count,0),
      note:'B001/B002 compare computed Horizons references. B008 is a conditional same-image diagnostic with unknown physical accuracy. Other registry entries remain candidates.'},
    references:[...[...snapshots.values()].map(s=>({manifest:s.manifest,query_spec:s.querySpec})),
      ...photographic.map(c=>({manifest:c.manifest,source_image_id:c.source_image_id,kind:c.comparison_kind}))],clock_provenance:clockProvenance,
    sha256,cases};
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  try {
    const args=process.argv.slice(2);
    requireCondition(args.length===0 || args.length===2 && args[0]==='--case', 'usage: node benchmarks/run.mjs [--case B001|B002|B008]');
    const result=run(args.length?{caseIds:[args[1]]}:{});
    console.log(JSON.stringify(result,null,2));
    process.exitCode=result.status==='pass'?0:result.status==='fail'?1:2;
  } catch(error) {
    console.log(JSON.stringify({schema_version:'0.2.0',suite_id:'lunar-model-observatory',status:'invalid',
      counts:null,error:error.message,observational_validation:'not_assessed'},null,2));
    process.exitCode=2;
  }
}
