import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {skyAt, RAD} from '../explorer/ephemeris.mjs';
const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root));
const hash = p => createHash('sha256').update(read(p)).digest('hex');
const casePath = 'benchmarks/cases/B001.json';
const registryPath = 'benchmarks/references.json';

export function signedResidual(actual, reference, period) {
  if (!Number.isFinite(actual) || !Number.isFinite(reference)) return null;
  const r = actual - reference;
  if (period === undefined) return r;
  if (!Number.isFinite(period) || period <= 0) throw new Error('invalid period');
  return ((r + period/2) % period + period) % period - period/2;
}

export function evaluate(actual, target) {
  if (!Number.isFinite(target.value) || !Number.isFinite(target.tolerance) || target.tolerance < 0)
    throw new Error('invalid reference or regression tolerance');
  const residual = signedResidual(actual, target.value, target.period);
  return {...target, actual: Number.isFinite(actual) ? actual : null, residual,
    status: residual === null ? 'indeterminate' : Math.abs(residual) <= target.tolerance ? 'pass' : 'fail'};
}
export function run() {
  const fixture = JSON.parse(read(casePath));
  const registry = JSON.parse(read(registryPath));
  if (!registry.references.some(r => r.id === fixture.reference_id)) throw new Error('unregistered reference');
  const sky = skyAt(new Date(fixture.epoch_utc));
  const results = fixture.targets.map(t => {
    const body = sky.bodies[t.body];
    const actual = t.quantity === 'azimuth' ? body?.azimuth :
      t.quantity === 'elevation' ? body?.altitude :
      t.quantity === 'diameter' ? 2*body?.radius/RAD*3600 : undefined;
    return evaluate(actual,t);
  });
  const counts = Object.fromEntries(['pass','fail','indeterminate'].map(s=>[s,results.filter(r=>r.status===s).length]));
  let commit = null, dirty = null;
  try {
    const cwd=fileURLToPath(root);
    commit=execFileSync('git',['rev-parse','HEAD'],{cwd,encoding:'utf8'}).trim();
    dirty=execFileSync('git',['status','--porcelain'],{cwd,encoding:'utf8'}).trim() !== '';
  } catch { /* source archive: hashes still identify files */ }
  const paths=[casePath,registryPath,'benchmarks/run.mjs','explorer/ephemeris.mjs','explorer/vision.mjs','explorer/vendor/astronomy-2.1.19.mjs'];
  return {schema_version:'0.1.0',case_id:fixture.case_id,comparison_kind:fixture.comparison_kind,
    dataset_role:fixture.dataset_role,epoch_utc:fixture.epoch_utc,site:fixture.site,conventions:fixture.conventions,
    reference_id:fixture.reference_id,provenance:fixture.provenance,uncertainty_budget:fixture.uncertainty_budget,
    uncertainty_status:'unquantified',observational_validation:'not_assessed',
    criteria_note:fixture.criteria_note,commit,dirty,node:process.version,
    sha256:Object.fromEntries(paths.map(p=>[p,hash(p)])),counts,
    status:counts.fail ? 'fail' : counts.indeterminate || !results.length ? 'indeterminate' : 'pass',
    results};
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result=run();
  console.log(JSON.stringify(result,null,2));
  process.exitCode=result.status==='pass'?0:result.status==='fail'?1:2;
}
