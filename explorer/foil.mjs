// Appearance of Eagle's crinkled, metallised thermal blankets. Facet size, tilt,
// colour and the two-tone surroundings they reflect are illustrative, chosen to
// resemble AS11-40-5927; none is a measured reflectance or a surveyed wrinkle.
// See docs/assumptions.html#eagle-foil. Check: tools/check_foil.mjs.
export const foilAppearance = Object.freeze({
  textureSize: 256,
  // Broad folds with a finer crinkle on top: cells across one texture, largest tilt.
  layers: Object.freeze([Object.freeze({facetsAcross: 4, maxTiltRad: .34}), Object.freeze({facetsAcross: 19, maxTiltRad: .24})]),
  normalScale: .9,
  metalness: .85,
  roughness: .32,
  gold: 0xc47c34,
  amber: 0x8c3a16,
  // Radiance of the lit ground the foil mirrors, relative to the scene white.
  groundRadiance: .42,
});

/**
 * Tangent-space normals of flat, randomly tilted facets (Voronoi cells) at each
 * layer's size, as RGBA bytes. The pattern tiles and is the same on every load.
 */
export function crinkleNormals({textureSize: size, layers} = foilAppearance) {
  let seed = 19690720;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const fields = layers.map(({facetsAcross: cells, maxTiltRad}) => ({
    cells,
    sites: Array.from({length: cells * cells}, (_, i) => {
      const slope = Math.tan(maxTiltRad * random()), turn = 2 * Math.PI * random();
      return {
        x: (i % cells + random()) / cells, y: (Math.floor(i / cells) + random()) / cells,
        slope: [slope * Math.cos(turn), slope * Math.sin(turn)],
      };
    }),
  }));
  function nearest({cells, sites}, x, y) {
    const cx = Math.floor(x * cells), cy = Math.floor(y * cells);
    let best = Infinity, slope;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const gx = cx + dx, gy = cy + dy;
      const site = sites[((gy % cells + cells) % cells) * cells + ((gx % cells + cells) % cells)];
      const ex = site.x + Math.floor(gx / cells) - x, ey = site.y + Math.floor(gy / cells) - y;
      const distance = ex * ex + ey * ey;
      if (distance < best) { best = distance; slope = site.slope; }
    }
    return slope;
  }
  const data = new Uint8Array(size * size * 4);
  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      let sx = 0, sy = 0;
      for (const field of fields) {
        const slope = nearest(field, (column + .5) / size, (row + .5) / size);
        sx += slope[0];
        sy += slope[1];
      }
      const length = Math.hypot(sx, sy, 1), k = 4 * (row * size + column);
      data[k] = Math.round(127.5 * (sx / length + 1));
      data[k + 1] = Math.round(127.5 * (sy / length + 1));
      data[k + 2] = Math.round(127.5 * (1 / length + 1));
      data[k + 3] = 255;
    }
  }
  return data;
}

/** A prefiltered environment with black sky above and lit grey ground below. */
export function makeFoilEnvironment(T, renderer) {
  const scene = new T.Scene();
  const geometry = new T.SphereGeometry(10, 32, 16);
  const position = geometry.getAttribute('position'), colours = [];
  for (let i = 0; i < position.count; i++) {
    const ground = T.MathUtils.smoothstep(-position.getY(i) / 10, -.02, .15) * foilAppearance.groundRadiance;
    colours.push(ground, ground * .97, ground * .93);
  }
  geometry.setAttribute('color', new T.Float32BufferAttribute(colours, 3));
  const material = new T.MeshBasicMaterial({vertexColors: true, side: T.BackSide});
  scene.add(new T.Mesh(geometry, material));
  const generator = new T.PMREMGenerator(renderer);
  const target = generator.fromScene(scene);
  generator.dispose();
  geometry.dispose();
  material.dispose();
  return target.texture;
}
