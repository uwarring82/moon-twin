// Drafted by an external language model; reviewed and run here.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  craterletAppearance,
  craterletsAt,
  cratersIn,
} from '../explorer/craterlets.mjs';

test('analytic derivatives match central finite differences', () => {
  const step = 2 ** -13;
  const craters = cratersIn(-25, -25, 25, 25);
  let nonzero = 0;
  for (const band of craterletAppearance.bands.keys()) {
    const sample = craters.filter(c => c.band === band).slice(0, 24);
    assert.equal(sample.length, 24);
    for (const c of sample) {
      for (const radial of [0, 0.35, 0.91, 1, 1.27, 1.5]) {
        const r = radial * c.diameter / 2;
        const x = Math.fround(c.x + 0.6 * r);
        const z = Math.fround(c.z - 0.8 * r);
        for (const pixelM of [0, 0.13]) {
          const [, dx, dz] = craterletsAt(x, z, pixelM);
          const fx = (craterletsAt(x + step, z, pixelM)[0] -
                      craterletsAt(x - step, z, pixelM)[0]) / (2 * step);
          const fz = (craterletsAt(x, z + step, pixelM)[0] -
                      craterletsAt(x, z - step, pixelM)[0]) / (2 * step);
          assert.ok(Math.abs(dx - fx) < 0.0015 + 0.02 * Math.abs(dx), `dx at (${x}, ${z}): ${dx} vs ${fx}`);
          assert.ok(Math.abs(dz - fz) < 0.0015 + 0.02 * Math.abs(dz), `dz at (${x}, ${z}): ${dz} vs ${fz}`);
          if (Math.abs(dx) + Math.abs(dz) > 0.01) ++nonzero;
        }
      }
    }
  }
  assert.ok(nonzero > 100);
});

test('height and gradient are continuous across grid cell borders', () => {
  const eps = 2 ** -17;
  for (const { cellM } of craterletAppearance.bands) {
    for (const axis of [0, 1]) {
      let nonzero = 0;
      // Whole and half cells: the neighbour search switches at the halves.
      for (let k = -8; k <= 8; k += 0.5) {
        for (let j = -24; j <= 24; ++j) {
          const border = k * cellM;
          const along = j * 0.15625;
          const at = delta => axis === 0
            ? craterletsAt(border + delta, along, 0)
            : craterletsAt(along, border + delta, 0);
          const center = at(0);
          if (Math.abs(center[0]) > 1e-4) ++nonzero;
          for (const side of [at(-eps), at(eps)]) {
            assert.ok(Math.abs(side[0] - center[0]) < 2e-5);
            assert.ok(Math.abs(side[1] - center[1]) < 5e-4);
            assert.ok(Math.abs(side[2] - center[2]) < 5e-4);
          }
        }
      }
      assert.ok(nonzero > 0);
    }
  }
});

test('all bands return exact zero when unresolved', () => {
  const { bands, fadeEndFraction } = craterletAppearance;
  const pixelM = bands.at(-1).minDiameter * fadeEndFraction;
  const craters = cratersIn(-8, -8, 8, 8);
  const largest = craters.filter(c => c.band === bands.length - 1);
  assert.ok(largest.some(c => craterletsAt(c.x, c.z, 0)[0] !== 0));
  for (const c of largest) {
    assert.deepEqual(craterletsAt(c.x, c.z, pixelM), [0, 0, 0]);
    assert.deepEqual(craterletsAt(c.x, c.z, 2 * pixelM), [0, 0, 0]);
  }
});

test('sampling and rectangle enumeration are deterministic', () => {
  const rect = [-299.75, 294.125, -294.5, 299.875];
  const craters = cratersIn(...rect);
  assert.ok(craters.length > 0);
  const sample = () => craters.map(c => craterletsAt(c.x, c.z, 0.07));
  const first = sample();
  assert.ok(first.some(([h]) => h !== 0));
  craterletsAt(0.123, -0.456, 0);
  assert.deepEqual(sample(), first);
  assert.deepEqual(cratersIn(...rect), craters);
});

test('cumulative diameter density is within 15% of K / D²', () => {
  const lo = -128, hi = 128;
  const area = (hi - lo) ** 2;
  const craters = cratersIn(lo, lo, hi, hi);
  for (const d of [0.2, 0.28, 0.4, 0.63, 0.8, 1.13, 1.6]) {
    let count = 0;
    for (const crater of craters) {
      if (crater.diameter >= d) ++count;
    }
    const expected = area * craterletAppearance.K / (d * d);
    assert.ok(Math.abs(count / expected - 1) <= 0.15,
      `D >= ${d} m: counted ${count}, expected ${expected.toFixed(1)}`);
  }
});
