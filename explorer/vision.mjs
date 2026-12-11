// Display approximation in viewer seconds. Exposure changes exponentially in stops.
// Limit bright transients on an SDR screen when UTC jumps back into daylight.
export function adaptGain(previous,target,seconds) {
  if(previous===undefined) return target;
  const start=Math.min(previous,1.5*target);
  const remaining=Math.log(start/target)*Math.exp(-seconds/(target>start?8:.6));
  return Math.abs(remaining)<.001 ? target : target*Math.exp(remaining);
}

export function visibilityForGain(gain) {
  return Math.min(1,Math.max(0,Math.log10(Math.max(1,gain)/8)/2));
}
