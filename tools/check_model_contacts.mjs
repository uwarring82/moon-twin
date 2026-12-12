import test from 'node:test';
import assert from 'node:assert/strict';
import {eclipseAt} from '../explorer/ephemeris.mjs';
import {refineContact, refineContacts} from '../benchmarks/model-contacts.mjs';

const RAD = Math.PI / 180;
const knownRoot = Date.UTC(2025, 2, 14, 4, 42, 18, 123);
function analyticSky(root, direction, internal = false) {
  const threshold = internal ? 1 : 3;
  return ms => ({bodies: {
    Sun: {azimuth: 0, altitude: 0, radius: RAD},
    Earth: {azimuth: threshold + direction * (ms - root) / 100000, altitude: 0, radius: 2 * RAD},
  }});
}

test('model contact bisection recovers known ingress and egress roots with a bounded bracket', () => {
  for (const [key, direction, internal] of [['start', -1, false], ['end', 1, false],
    ['totalStart', -1, true], ['totalEnd', 1, true]]) {
    const reported = knownRoot + 321;
    const r = refineContact(reported, key, analyticSky(knownRoot, direction, internal));
    assert.equal(r.status, 'refined');
    assert.ok(Math.abs(r.epoch_ms - knownRoot) <= r.bracket_width_s * 1000 / 2 + 0.001);
    assert.ok(r.bracket_width_s > 0 && r.bracket_width_s <= 0.001);
    assert.ok(Math.abs(r.delta_from_reported_s + 0.321) <= 0.001);
    assert.equal(r.method, 'bisection_apparent_circular_disks');
    assert.ok(r.iterations <= 64);
  }
});

test('missing, unbracketed and wrong-direction contacts are indeterminate', () => {
  for (const missing of [null, undefined, NaN, Infinity, '0', '']) {
    const r = refineContact(missing, 'start');
    assert.equal(r.status, 'indeterminate');
    assert.equal(r.reason, 'missing_reported_contact');
    assert.equal(r.epoch_ms, null);
  }
  const outside = refineContact(knownRoot + 120000, 'start', analyticSky(knownRoot, -1));
  assert.equal(outside.reason, 'contact_not_bracketed_in_expected_direction');
  const wrong = refineContact(knownRoot, 'end', analyticSky(knownRoot, -1));
  assert.equal(wrong.reason, 'contact_not_bracketed_in_expected_direction');
  assert.ok(Object.values(refineContacts(null)).every(r => r.status === 'indeterminate'));
});

test('unavailable or invalid geometry, provider failure and iteration limits remain explicit', () => {
  const invalid = [null, {}, {bodies: {}}, {bodies: {
    Sun: {azimuth: 0, altitude: 91, radius: RAD},
    Earth: {azimuth: 3, altitude: 0, radius: 2 * RAD},
  }}, {bodies: {
    Sun: {azimuth: 0, altitude: 0, radius: 0},
    Earth: {azimuth: 3, altitude: 0, radius: NaN},
  }}];
  for (const sky of invalid) {
    const r = refineContact(knownRoot, 'start', () => sky);
    assert.equal(r.status, 'indeterminate');
    assert.equal(r.reason, 'invalid_or_unavailable_geometry');
  }
  const intermittent = ms => Math.abs(ms - knownRoot) < 5000 ? null : analyticSky(knownRoot, -1)(ms);
  assert.equal(refineContact(knownRoot, 'start', intermittent).status, 'indeterminate');
  assert.equal(refineContact(knownRoot, 'start', () => { throw new Error('unsupported'); }).reason, 'sky_provider_error');
  const limited = refineContact(knownRoot, 'start', analyticSky(knownRoot, -1), {max_iterations: 1});
  assert.equal(limited.reason, 'iteration_limit');
  assert.equal(limited.epoch_ms, null);
  assert.throws(() => refineContact(knownRoot, 'peak'));
  assert.throws(() => refineContact(knownRoot, 'start', null));
  for (const options of [{window_s: 0}, {tolerance_s: NaN}, {tolerance_s: 120}, {max_iterations: 0}, {max_iterations: 257}])
    assert.throws(() => refineContact(knownRoot, 'start', analyticSky(knownRoot, -1), options));
});

test('March 2025 production contacts refine without changing the model', () => {
  const event = eclipseAt(Date.parse('2025-03-14T06:58:51Z'));
  assert.ok(event);
  const results = refineContacts(event);
  for (const result of Object.values(results)) {
    assert.equal(result.status, 'refined');
    assert.ok(result.bracket_width_s > 0 && result.bracket_width_s <= 0.001);
    // Existing finder bisects to 0.5 s then rounds to whole seconds.
    assert.ok(Math.abs(result.delta_from_reported_s) <= 1);
  }
});
