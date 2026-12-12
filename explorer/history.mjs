// Adopted event epochs, cross-checked against the machine-readable registry in
// data/missions/artifacts.json by tools/check_history.mjs. UTC display follows
// the NASA reports' GMT convention; reported digits are not timing uncertainty.
export const eagleTouchdown=Date.parse('1969-07-20T20:17:39.900Z');
export const eagleAscent=Date.parse('1969-07-21T17:54:00.790Z');

export function eagleHistoryAt(ms) {
  if (!Number.isFinite(ms)) throw new RangeError('A finite UTC epoch is required');
  const descentPresent=ms>=eagleTouchdown, ascentPresent=descentPresent && ms<eagleAscent;
  return {
    phase:!descentPresent?'before-touchdown':ascentPresent?'landed':'ascent-departed',
    label:!descentPresent?'Before Eagle touchdown':ascentPresent?'Eagle landed; ascent stage attached':'Eagle ascent departed; descent stage remains',
    descentPresent, ascentPresent,
    geometryStatus:descentPresent?'approximate-reconstruction':'absent',
    limitation:ascentPresent?'The complete NASA lunar-module model represents the landed vehicle; surveyed attitude, mission-specific configuration and flight dynamics remain unresolved.':
      'Orbital textures, when enabled, are later reference observations; detailed hardware condition and procedural rocks are not historical measurements.',
    sourceIds:['a11-touchdown','a11-chronology'],
  };
}

// Every interval is [valid_from, valid_until); null is an unbounded end, never
// an inferred deployment time. Unknown deployment is an explicit state.
export function artifactStateAt(ms,registry) {
  if (!Number.isFinite(ms)) throw new RangeError('A finite UTC epoch is required');
  return registry.artifacts.map(artifact=>{
    const matches=artifact.states.filter(state=>(state.valid_from===null || ms>=Date.parse(state.valid_from)) &&
      (state.valid_until===null || ms<Date.parse(state.valid_until)));
    if (matches.length!==1) throw new RangeError('Artifact intervals must cover UTC once: '+artifact.id);
    return {id:artifact.id,name:artifact.name,position:artifact.position,rendering:artifact.rendering,...matches[0]};
  });
}
