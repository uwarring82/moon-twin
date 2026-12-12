// Display registration inherited from the existing NASA-model descent stage.
// These are reconstruction choices, not a surveyed Eagle pose. The source and
// bounds are recorded in data/models/eagle/manifest.json.
export const EAGLE_PLACEMENT = Object.freeze({
  scale: 1.46,
  yawRadians: -Math.PI / 2,
  centreGroundOffsetM: -.145,
  outerFitStartM: 2.45,
  outerFitEndM: 3.65,
  fullModelFitFadeStart: 2.1,
  fullModelFitFadeEnd: 2.4,
});

export function eagleGeometryFor(history) {
  if (!history || typeof history.descentPresent !== 'boolean' || typeof history.ascentPresent !== 'boolean') {
    throw new TypeError('Resolved Eagle history is required for geometry selection');
  }
  if (!history.descentPresent) return 'absent';
  return history.ascentPresent ? 'landed' : 'descent';
}
