// Refines the current model's circular-disk contact without changing its physics.
import {skyAt, RAD} from '../explorer/ephemeris.mjs';
import {angularSeparationDeg} from './metrics.mjs';

const KEYS = ['start', 'totalStart', 'totalEnd', 'end'];
const METHOD = 'bisection_apparent_circular_disks';
const defaultSky = ms => skyAt(new Date(ms));

function gap(sky, internal) {
  const sun = sky?.bodies?.Sun, earth = sky?.bodies?.Earth;
  if (!sun || !earth) return null;
  for (const body of [sun, earth]) {
    if (!Number.isFinite(body.azimuth) || !Number.isFinite(body.altitude) || Math.abs(body.altitude) > 90 ||
        !Number.isFinite(body.radius) || body.radius <= 0 || body.radius > Math.PI / 2) return null;
  }
  const separation = angularSeparationDeg(sun.azimuth, sun.altitude, earth.azimuth, earth.altitude);
  return separation - (internal ? earth.radius - sun.radius : earth.radius + sun.radius) / RAD;
}

export function refineContact(epochMs, contactKey, skyProvider = defaultSky, options = {}) {
  if (!KEYS.includes(contactKey)) throw new Error('unknown eclipse contact');
  if (typeof skyProvider !== 'function') throw new Error('sky provider must be a function');
  const {window_s = 60, tolerance_s = 0.001, max_iterations = 64} = options;
  if (!Number.isFinite(window_s) || window_s <= 0 || !Number.isFinite(tolerance_s) || tolerance_s <= 0 ||
      tolerance_s >= 2 * window_s || !Number.isInteger(max_iterations) || max_iterations < 1 || max_iterations > 256)
    throw new Error('invalid contact-refinement options');
  const missing = reason => ({status: 'indeterminate', reason, epoch_ms: null, bracket_width_s: null,
    delta_from_reported_s: null, method: METHOD});
  if (!Number.isFinite(epochMs)) return missing('missing_reported_contact');
  const internal = contactKey === 'totalStart' || contactKey === 'totalEnd';
  const sign = contactKey === 'start' || contactKey === 'totalStart' ? 1 : -1;
  const sample = ms => {
    const value = gap(skyProvider(ms), internal);
    return value === null ? null : sign * value;
  };
  let left = epochMs - window_s * 1000, right = epochMs + window_s * 1000;
  if (!Number.isFinite(left) || !Number.isFinite(right)) return missing('invalid_search_interval');
  let l, r;
  try { l = sample(left); r = sample(right); }
  catch { return missing('sky_provider_error'); }
  if (l === null || r === null) return missing('invalid_or_unavailable_geometry');
  // Strict signs guarantee a crossing with the expected ingress/egress direction.
  if (!(l > 0 && r < 0)) return missing('contact_not_bracketed_in_expected_direction');
  let iterations = 0;
  while (right - left > tolerance_s * 1000 && iterations < max_iterations) {
    const middle = left + (right - left) / 2;
    if (middle === left || middle === right) return missing('floating_point_resolution_limit');
    let m;
    try { m = sample(middle); }
    catch { return missing('sky_provider_error'); }
    if (m === null) return missing('invalid_or_unavailable_geometry');
    if (m >= 0) { left = middle; l = m; }
    else { right = middle; r = m; }
    iterations++;
  }
  if (right - left > tolerance_s * 1000) return missing('iteration_limit');
  const refined = left + (right - left) / 2;
  return {status: 'refined', epoch_ms: refined, bracket_width_s: (right - left) / 1000,
    delta_from_reported_s: (refined - epochMs) / 1000, method: METHOD, iterations};
}

export function refineContacts(event, skyProvider = defaultSky, options = {}) {
  return Object.fromEntries(KEYS.map(key => [key, refineContact(event?.[key], key, skyProvider, options)]));
}

// bracket_width_s is a numerical interval for this sampled model, not statistical
// uncertainty or an error bound on physical contact time. The default Date-based
// provider has millisecond clock granularity; no sub-millisecond physics is claimed.
