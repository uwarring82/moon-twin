// Audit the candidate source register, not the scientific accuracy of its sources.
// Run with: node --test tools/check_engineering.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

const registry = JSON.parse(readFileSync(new URL('../data/engineering/apollo11/registry.json', import.meta.url), 'utf8'));
const sourceIds = new Set(readFileSync(new URL('../data/sources.tsv', import.meta.url), 'utf8')
  .trim().split(/\r?\n/).slice(1).map(line => line.split('\t')[0]));
const sha256 = /^[a-f0-9]{64}$/;
const lengthFactors = {in: 0.0254, ft: 0.3048, cm: 0.01};
const text = value => typeof value === 'string' && value.trim().length > 0;
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);

function index(records, label, key = 'id') {
  assert.ok(Array.isArray(records), `${label}: expected an array`);
  const result = new Map();
  for (const record of records) {
    assert.ok(object(record) && text(record[key]), `${label}: missing ${key}`);
    assert.ok(!result.has(record[key]), `${label}: duplicate ${key} ${record[key]}`);
    result.set(record[key], record);
  }
  return result;
}

function checkValue(original, converted, factor, label) {
  if (original === null) {
    assert.equal(converted, null, `${label}: unknown must remain null`);
  } else if (Array.isArray(original)) {
    assert.ok(original.length && Array.isArray(converted), `${label}: array shape changed`);
    assert.equal(converted.length, original.length, `${label}: array length changed`);
    original.forEach((v, i) => checkValue(v, converted[i], factor, `${label}[${i}]`));
  } else if (object(original)) {
    assert.ok(Object.keys(original).length && object(converted), `${label}: component shape changed`);
    assert.deepEqual(Object.keys(converted).sort(), Object.keys(original).sort(), `${label}: component names changed`);
    for (const [key, value] of Object.entries(original)) checkValue(value, converted[key], factor, `${label}.${key}`);
  } else {
    assert.ok(typeof original === 'number' && Number.isFinite(original), `${label}: source value must be finite or null`);
    assert.ok(typeof converted === 'number' && Number.isFinite(converted), `${label}: converted value must be finite`);
    const expected = original * factor;
    // Permit only floating-point roundoff, not dimensional fitting or rounding drift.
    assert.ok(Math.abs(converted - expected) <= 8 * Number.EPSILON * Math.max(1, Math.abs(expected)),
      `${label}: conversion differs from source value times exact factor`);
  }
}

export function validateEngineeringRegistry(data, catalogueIds) {
  assert.equal(data.geometry_changed, false, 'candidate register: geometry_changed must be false');
  const documents = index(data.documents, 'documents');
  const constraints = index(data.candidate_constraints, 'candidate_constraints');
  const questions = index(data.questions_and_exclusions, 'questions_and_exclusions');
  const families = index(data.artifact_families, 'artifact_families');
  const locators = new Map();
  for (const [id, doc] of documents) {
    assert.ok(catalogueIds.has(doc.source_id), `${id}: unknown source catalogue alias ${doc.source_id}`);
    const pages = index(doc.inspection?.locators, `${id}.locators`);
    locators.set(id, pages);
    const scan = doc.scan;
    assert.ok(scan === null || object(scan), `${id}: scan must be an object or explicit null`);
    if (scan !== null) {
      assert.ok(Number.isInteger(scan.pdf_pages) && scan.pdf_pages > 0, `${id}: invalid PDF page count`);
      assert.equal(scan.retained_in_repository, false, `${id}: external scan must not claim repository retention`);
      if (scan.sha256 === null) {
        assert.equal(scan.size_bytes, null, `${id}: unhashed scan byte size must be explicitly unknown`);
      } else {
        assert.ok(typeof scan.sha256 === 'string' && sha256.test(scan.sha256), `${id}: invalid scan SHA-256`);
        assert.ok(Number.isInteger(scan.size_bytes) && scan.size_bytes > 0, `${id}: invalid scan byte size`);
        assert.ok(text(doc.download_url), `${id}: hashed scan needs a download locator`);
      }
    }
    for (const [locatorId, locator] of pages) {
      if (locator.pdf_page === null) continue;
      assert.ok(scan && Number.isInteger(locator.pdf_page) && locator.pdf_page >= 1 && locator.pdf_page <= scan.pdf_pages,
        `${id}/${locatorId}: PDF page is outside the identified scan`);
    }
  }
  function evidence(record) {
    assert.ok(Array.isArray(record.source_evidence) && record.source_evidence.length,
      `${record.id}: missing source evidence`);
    for (const ref of record.source_evidence) {
      assert.ok(documents.has(ref.document_id), `${record.id}: unknown document ${ref.document_id}`);
      assert.ok(locators.get(ref.document_id).has(ref.locator_id), `${record.id}: unknown locator ${ref.document_id}/${ref.locator_id}`);
    }
  }
  for (const [id, constraint] of constraints) {
    evidence(constraint);
    assert.equal(constraint.status, 'candidate_not_applied', `${id}: candidate status changed`);
    assert.equal(constraint.adopted_in_production, false, `${id}: candidate must not claim production adoption`);
    assert.ok(Object.hasOwn(constraint, 'uncertainty'), `${id}: uncertainty must be declared, including null`);
    assert.ok(text(constraint.limitation), `${id}: missing limitation`);
    const original = constraint.original;
    assert.ok(object(original) && Object.hasOwn(original, 'value') && text(original.unit), `${id}: missing original value or unit`);
    const converted = constraint.converted_si;
    if (Object.hasOwn(lengthFactors, original.unit)) {
      assert.ok(object(converted), `${id}: missing SI conversion`);
      assert.equal(converted.unit, 'm', `${id}: converted length unit must be m`);
      assert.equal(converted.exact_conversion_factor, lengthFactors[original.unit], `${id}: incorrect exact conversion factor`);
      checkValue(original.value, converted.value, converted.exact_conversion_factor, id);
    } else {
      assert.equal(converted, null, `${id}: unsupported conversion must stay explicitly null`);
      checkValue(original.value, original.value, 1, id);
    }
  }
  for (const question of questions.values()) {
    evidence(question);
    for (const id of question.constraint_ids ?? []) {
      assert.ok(constraints.has(id), `${question.id}: unknown constraint ${id}`);
    }
  }
  for (const family of families.values()) {
    assert.ok(Array.isArray(family.document_ids), `${family.id}: missing document_ids`);
    for (const id of family.document_ids) assert.ok(documents.has(id), `${family.id}: unknown document ${id}`);
    assert.equal(family.new_geometry_in_this_increment, false, `${family.id}: candidate survey must not claim new geometry`);
  }
  assert.ok(Array.isArray(data.modeling_priority), 'modeling_priority: expected an array');
  for (const id of data.modeling_priority) assert.ok(families.has(id), `modeling_priority: unknown family ${id}`);

  // These are historical declarations. Never freeze future production geometry
  // by comparing these digests with whatever files happen to be current in CI.
  assert.ok(/^[a-f0-9]{40}$/.test(data.baseline?.commit), 'baseline: invalid historical commit');
  for (const [path, file] of index(data.baseline.files, 'baseline.files', 'repository_path')) {
    assert.ok(!path.startsWith('/') && !path.split('/').includes('..'), `baseline: invalid repository path ${path}`);
    assert.ok(sha256.test(file.sha256), `baseline: invalid SHA-256 for ${path}`);
  }
}

function rejects(mutate, message) {
  const copy = structuredClone(registry);
  mutate(copy);
  assert.throws(() => validateEngineeringRegistry(copy, sourceIds), message);
}

test('Apollo 11 engineering register has consistent source identities, quantities and candidate scope', () => {
  validateEngineeringRegistry(registry, sourceIds);
});

test('Duplicate record and scoped locator IDs are rejected', () => {
  for (const key of ['documents', 'candidate_constraints', 'questions_and_exclusions', 'artifact_families']) {
    rejects(r => r[key].push(r[key][0]), /duplicate id/);
  }
  rejects(r => r.documents[0].inspection.locators.push(r.documents[0].inspection.locators[0]), /duplicate id/);
});

test('Dangling evidence, catalogue, constraint and family links are rejected', () => {
  rejects(r => { r.candidate_constraints[0].source_evidence[0].document_id = 'missing'; }, /unknown document/);
  rejects(r => { r.candidate_constraints[0].source_evidence[0].locator_id = 'missing'; }, /unknown locator/);
  rejects(r => { r.documents[0].source_id = 'missing'; }, /unknown source catalogue alias/);
  rejects(r => { r.questions_and_exclusions[0].constraint_ids = ['missing']; }, /unknown constraint/);
  rejects(r => { r.artifact_families[0].document_ids = ['missing']; }, /unknown document/);
  rejects(r => { r.modeling_priority = ['missing']; }, /unknown family/);
});

test('Scan declarations cannot imply missing byte identity, false retention or out-of-range pages', () => {
  rejects(r => { r.documents[0].scan.sha256 = 'bad'; }, /invalid scan SHA-256/);
  rejects(r => { r.documents[0].scan.sha256 = null; }, /unhashed scan byte size/);
  rejects(r => { r.documents[0].scan.size_bytes = 0; }, /invalid scan byte size/);
  rejects(r => { r.documents[0].scan.retained_in_repository = true; }, /must not claim repository retention/);
  rejects(r => { r.documents[0].inspection.locators[0].pdf_page = 0; }, /outside the identified scan/);
  rejects(r => { r.documents[0].inspection.locators[0].pdf_page = r.documents[0].scan.pdf_pages + 1; }, /outside the identified scan/);
});

test('Unit conversion drift and replacement of explicit unknowns are rejected', () => {
  rejects(r => { r.candidate_constraints[0].converted_si.value += 0.001; }, /conversion differs/);
  rejects(r => { r.candidate_constraints[0].converted_si.exact_conversion_factor = 0.025; }, /incorrect exact conversion factor/);
  rejects(r => { r.candidate_constraints.find(c => c.original.value === null).converted_si.value = 0; }, /unknown must remain null/);
  rejects(r => { delete r.candidate_constraints[0].uncertainty; }, /uncertainty must be declared/);
});

test('Candidate evidence cannot silently be promoted to production geometry', () => {
  rejects(r => { r.geometry_changed = true; }, /geometry_changed must be false/);
  rejects(r => { r.candidate_constraints[0].adopted_in_production = true; }, /must not claim production adoption/);
  rejects(r => { r.candidate_constraints[0].status = 'adopted'; }, /candidate status changed/);
});
