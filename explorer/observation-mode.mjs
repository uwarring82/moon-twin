// Mode is independent of the selected UTC and of accelerated playback.
export const observationModes = ['replay', 'now', 'sandbox'];

export function initialMode(search) {
  const mode = new URLSearchParams(search).get('mode');
  return observationModes.includes(mode) ? mode : 'replay';
}

export function observationPolicy(mode) {
  if (!observationModes.includes(mode)) throw new RangeError('Unknown observation mode');
  return {
    useCurrentFeed: mode === 'now',
    useArchive: mode === 'replay',
    visitorExperiment: mode === 'sandbox',
    clock: mode === 'now' ? 'UTC wall clock' : 'selected UTC',
  };
}
