// Base cases drafted by an external language model; placement case added here.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { drapeVertices, eagleDrapes, drapeAppearance } from '../explorer/drapes.mjs';

const options = {
  corners: [[-2, 3, 0], [2, 4, 1], [2, 0, 2], [-2, 0, 0]],
  columns: 8,
  rows: 4,
  sag: 0.7,
  crinkle: 0.15,
  seed: -12345,
};

test('returns finite positions and UVs for two non-indexed triangles per cell', () => {
  const { positions, uvs } = drapeVertices(options);
  const vertexCount = 6 * options.columns * options.rows;

  assert.ok(positions instanceof Float32Array);
  assert.ok(uvs instanceof Float32Array);
  assert.equal(positions.length, 3 * vertexCount);
  assert.equal(uvs.length, 2 * vertexCount);
  assert.ok(positions.every(Number.isFinite));
  assert.ok(uvs.every(Number.isFinite));
});

test('is deterministic and the seed affects the crinkle', () => {
  const first = drapeVertices(options);
  assert.deepEqual(drapeVertices(options), first);
  assert.notDeepEqual(
    drapeVertices({ ...options, seed: options.seed + 1 }).positions,
    first.positions,
  );
});

test('keeps the top edge unchanged and duplicates shared vertices exactly', () => {
  const { positions, uvs } = drapeVertices(options);
  const [left, right] = options.corners;
  const seen = new Map();
  const topColumns = new Set();

  for (let i = 0; i < positions.length / 3; i++) {
    const u = uvs[2 * i];
    const v = uvs[2 * i + 1];
    const point = positions.slice(3 * i, 3 * i + 3);
    const key = `${u},${v}`;

    if (seen.has(key)) assert.deepEqual(point, seen.get(key));
    else seen.set(key, point);

    if (v === 1) {
      topColumns.add(u);
      for (let axis = 0; axis < 3; axis++) {
        assert.equal(point[axis], Math.fround((1 - u) * left[axis] + u * right[axis]));
      }
    }
  }

  assert.equal(seen.size, (options.columns + 1) * (options.rows + 1));
  assert.equal(topColumns.size, options.columns + 1);
});

test('crinkle stays within its amplitude relative to the sagged sheet', () => {
  const { positions } = drapeVertices(options);
  const { positions: baseline } = drapeVertices({ ...options, crinkle: 0 });
  let maxDisplacement = 0;

  for (let i = 0; i < positions.length; i += 3) {
    const distance = Math.hypot(
      positions[i] - baseline[i],
      positions[i + 1] - baseline[i + 1],
      positions[i + 2] - baseline[i + 2],
    );
    maxDisplacement = Math.max(maxDisplacement, distance);
  }

  assert.ok(maxDisplacement > 0);
  assert.ok(maxDisplacement <= options.crinkle + 1e-6); // Float32 rounding
});

test('the placed drapes stay between the leg axes and the deck, facing outward', () => {
  assert.equal(eagleDrapes.length, 5);
  for (const { corners, sag, seed } of eagleDrapes) {
    const { positions } = drapeVertices({ ...drapeAppearance, corners, sag, seed });
    const [a, b, c] = [0, 1, 2].map(i => Array.from(positions.slice(3 * i, 3 * i + 3)));
    const u = b.map((v, i) => v - a[i]), v = c.map((w, i) => w - a[i]);
    const normal = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    assert.ok(normal[0] * a[0] + normal[2] * a[2] > 0, 'front side faces away from the axis');
    for (let i = 0; i < positions.length; i += 3) {
      const radius = Math.hypot(positions[i], positions[i + 2]);
      assert.ok(radius > 1.3 && radius < 2.4);
      assert.ok(positions[i + 1] > 1.6 && positions[i + 1] < 2.6);
    }
  }
});
