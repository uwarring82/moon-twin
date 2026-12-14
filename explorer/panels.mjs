// Appearance of the ascent stage's thin outer skin: flat, slightly tilted panels
// with darker seams and fastener dots. Panel sizes, tones and tilts are
// illustrative, chosen to resemble AS11-40-5927; the real layout is not surveyed.
// See docs/assumptions.html#eagle-panels. Check: tools/check_panels.mjs.
export const panelAppearance = Object.freeze({
  textureSize: 256,
  panelsAcross: 4,
  uvPerUnit: .55,       // Texture repeats per model unit.
  toneRange: [.84, 1],
  seamTone: .5,
  fastenerSpacing: 8,   // Pixels between dots along a seam.
  maxTilt: .07,         // Slope of a panel's normal.
  metalness: .35,
  roughness: .48,
  // Tone by the source model's material name: front face, upper sides, side
  // panels and the dark side tank, as they appear in AS11-40-5927.
  tones: Object.freeze({
    blinn2SG: 0xc4c4be,
    blinn3SG: 0xb4ae92,
    blinn4SG: 0xd2d2cc,
    initialShading: 0x3f3e3a,
  }),
});

/** The adopted skin tone for a source material, or undefined for other parts. */
export function panelTone(materialName) {
  return Object.entries(panelAppearance.tones)
    .find(([prefix]) => materialName.startsWith(prefix))?.[1];
}

/** Tiling RGBA bytes for the skin's tone and tangent-space normals. */
export function panelTextures({textureSize: size, panelsAcross: across, toneRange,
  seamTone, fastenerSpacing, maxTilt} = panelAppearance) {
  let seed = 19690721;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const rows = Array.from({length: across}, () => {
    // Uneven column starts, so seams do not line up between rows.
    const shift = random();
    return Array.from({length: across}, (_, i) => ({
      start: (i + shift + .5 * (random() - .5)) / across % 1,
      tone: toneRange[0] + (toneRange[1] - toneRange[0]) * random(),
      tilt: [maxTilt * (2 * random() - 1), maxTilt * (2 * random() - 1)],
    })).sort((a, b) => a.start - b.start);
  });
  const tone = new Uint8Array(size * size * 4), normal = new Uint8Array(size * size * 4);
  const rowHeight = size / across;
  for (let y = 0; y < size; y++) {
    const row = rows[Math.floor(y / rowHeight)];
    const fromRow = y % rowHeight;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      let panel = row.at(-1);
      for (const candidate of row) if (candidate.start <= u) panel = candidate;
      const fromSeam = Math.floor((u - panel.start + 1) % 1 * size);
      let value = panel.tone;
      if (fromRow === 0 || fromSeam === 0) value = seamTone;
      else if ((fromRow === 3 && x % fastenerSpacing === 0) ||
        (fromSeam === 3 && y % fastenerSpacing === 0)) value = (seamTone + panel.tone) / 2;
      const k = 4 * (y * size + x);
      tone[k] = tone[k + 1] = tone[k + 2] = Math.round(255 * value);
      const [sx, sy] = panel.tilt, length = Math.hypot(sx, sy, 1);
      normal[k] = Math.round(127.5 * (sx / length + 1));
      normal[k + 1] = Math.round(127.5 * (sy / length + 1));
      normal[k + 2] = Math.round(127.5 * (1 / length + 1));
      tone[k + 3] = normal[k + 3] = 255;
    }
  }
  return {tone, normal};
}
