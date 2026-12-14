// Black thermal drapes of Eagle's descent stage. Where they hang, their size,
// sag and creasing are illustrative, placed by eye against AS11-40-5927 and
// 5948; none is surveyed. Mesh function drafted by an external language model
// and checked here. See docs/assumptions.html#eagle-drapes.
// Check: tools/check_drapes.mjs.
export const drapeAppearance = Object.freeze({
  colour: 0x2a2a2d, roughness: .55, metalness: 0,
  columns: 10, rows: 7, crinkle: .035,
});

// Corners in model units (top-left, top-right, bottom-right, bottom-left as
// seen from outside). The descent body is about 1.55 units from the axis to a
// face; its legs leave along the x and z axes.
const sheet = (azimuth, {inner, outer, top, bottom, topHalf, bottomHalf, sag, seed}) => {
  const c = Math.cos(azimuth), s = Math.sin(azimuth);
  const at = (radius, side, y) => [radius * c - side * s, y, radius * s + side * c];
  return {
    corners: [at(inner, -topHalf, top), at(inner, topHalf, top),
      at(outer, bottomHalf, bottom), at(outer, -bottomHalf, bottom)],
    sag, seed,
  };
};

export const eagleDrapes = Object.freeze([
  // Over the top of each leg's outrigger.
  ...[0, 1, 2, 3].map(i => sheet(i * Math.PI / 2,
    {inner: 1.4, outer: 2.3, top: 2.5, bottom: 1.95, topHalf: .68, bottomHalf: .28, sag: .1, seed: 11 + i})),
  // Equipment-bay cover on the face seen in AS11-40-5927.
  sheet(-Math.PI / 2,
    {inner: 1.62, outer: 1.68, top: 2.36, bottom: 1.82, topHalf: .5, bottomHalf: .46, sag: .03, seed: 29}),
]);

export function drapeVertices({ corners, columns, rows, sag, crinkle, seed }) {
  if (!Number.isSafeInteger(columns) || columns < 1 ||
      !Number.isSafeInteger(rows) || rows < 1) {
    throw new RangeError('columns and rows must be positive integers');
  }

  const [tl, tr, br, bl] = corners;

  // Cross the two midpoint tangents to get the bilinear sheet's mean normal.
  const ax = (tr[0] - tl[0]) + (br[0] - bl[0]);
  const ay = (tr[1] - tl[1]) + (br[1] - bl[1]);
  const az = (tr[2] - tl[2]) + (br[2] - bl[2]);
  const bx = (bl[0] - tl[0]) + (br[0] - tr[0]);
  const by = (bl[1] - tl[1]) + (br[1] - tr[1]);
  const bz = (bl[2] - tl[2]) + (br[2] - tr[2]);
  let nx = ay * bz - az * by;
  let ny = az * bx - ax * bz;
  let nz = ax * by - ay * bx;
  // A degenerate sheet has no mean normal; omit its crinkle displacement.
  const normalLength = Math.hypot(nx, ny, nz) || 1;
  nx /= normalLength;
  ny /= normalLength;
  nz /= normalLength;

  function hash(column, row) {
    let h = (seed | 0) ^
      Math.imul(column, 0x9e3779b1) ^
      Math.imul(row, 0x85ebca77);
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
    h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
    return (h ^ (h >>> 16)) >>> 0;
  }

  const stride = columns + 1;
  const grid = new Float32Array(stride * (rows + 1) * 3);
  const rim = Math.cosh(1);

  for (let row = 0; row <= rows; row++) {
    const v = row / rows;
    for (let col = 0; col <= columns; col++) {
      const u = col / columns;
      // Inverted, normalized catenary across the width, ramped down the sheet.
      const drop = sag * v * (rim - Math.cosh(2 * u - 1)) / (rim - 1);
      const wrinkle = row === 0
        ? 0
        : crinkle * v * (2 * hash(col, row) / 0xffffffff - 1);
      const i = 3 * (row * stride + col);

      for (let axis = 0; axis < 3; axis++) {
        const top = (1 - u) * tl[axis] + u * tr[axis];
        const bottom = (1 - u) * bl[axis] + u * br[axis];
        grid[i + axis] = (1 - v) * top + v * bottom +
          wrinkle * (axis === 0 ? nx : axis === 1 ? ny : nz) -
          (axis === 1 ? drop : 0);
      }
    }
  }

  const vertexCount = 6 * columns * rows;
  const positions = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  let p = 0;
  let t = 0;

  function emit(col, row) {
    const i = 3 * (row * stride + col);
    positions[p++] = grid[i];
    positions[p++] = grid[i + 1];
    positions[p++] = grid[i + 2];
    uvs[t++] = col / columns;
    uvs[t++] = 1 - row / rows;
  }

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      emit(col, row);
      emit(col + 1, row);
      emit(col, row + 1);

      emit(col + 1, row);
      emit(col + 1, row + 1);
      emit(col, row + 1);
    }
  }

  return { positions, uvs };
}
