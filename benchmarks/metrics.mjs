// Deterministic discrepancy metrics. Tolerances are acceptance criteria, not uncertainties.
const finite = Number.isFinite;
const RAD = Math.PI / 180;
const CONTACTS = ['start', 'totalStart', 'totalEnd', 'end'];

export function signedResidual(actual, reference, period) {
  if (period !== undefined && (!finite(period) || period <= 0)) throw new Error('invalid period');
  if (!finite(actual) || !finite(reference)) return null;
  // Normalize each remainder first: JavaScript's % retains its operand's sign.
  // This keeps the difference inside (-period, period), even for opposite signs,
  // and avoids overflow from subtracting two remainders near +/-period.
  const normalize = value => {
    const remainder = value % period;
    return remainder < 0 ? remainder + period : remainder;
  };
  let r = period === undefined ? actual - reference : normalize(actual) - normalize(reference);
  if (!finite(r)) return null;
  if (period !== undefined) {
    if (r >= period / 2) r -= period;
    if (r < -period / 2) r += period;
  }
  return Object.is(r, -0) ? 0 : r;
}

export function evaluate(actual, target) {
  if (!target || !finite(target.value) || !finite(target.tolerance) || target.tolerance < 0)
    throw new Error('invalid reference or regression tolerance');
  const residual = signedResidual(actual, target.value, target.period);
  return {...target, actual: finite(actual) ? actual : null, residual,
    status: residual === null ? 'indeterminate' : Math.abs(residual) <= target.tolerance ? 'pass' : 'fail'};
}

export function summarize(rows) {
  if (!Array.isArray(rows)) throw new Error('rows must be an array');
  const groups = new Map();
  for (const row of rows) {
    const identity = ['body', 'quantity', 'unit'].map(k => {
      if (typeof row[k] !== 'string' || !row[k].trim()) throw new Error(`missing ${k} for summary`);
      return row[k];
    });
    if (!['pass', 'fail', 'indeterminate'].includes(row.status)) throw new Error('invalid result status');
    if (row.status !== 'indeterminate' && !finite(row.residual)) throw new Error('decided result has no finite residual');
    if (row.status === 'indeterminate' && row.residual !== null) throw new Error('indeterminate residual must be null');
    const key = JSON.stringify(identity);
    if (!groups.has(key)) groups.set(key, {body: identity[0], quantity: identity[1], unit: identity[2], values: [],
      count: 0, counts: {pass: 0, fail: 0, indeterminate: 0}});
    const group = groups.get(key);
    group.count++;
    group.counts[row.status]++;
    if (finite(row.residual)) group.values.push(row.residual);
  }
  return [...groups.values()].map(({values, ...group}) => {
    const n = values.length;
    const max = n ? Math.max(...values.map(Math.abs)) : null;
    // Scale before squaring to avoid overflow; all terms are descriptive residual statistics.
    const bias = n ? values.reduce((sum, x) => sum + x / n, 0) : null;
    const rmse = n ? max === 0 ? 0 : max * Math.sqrt(values.reduce((sum, x) => sum + (x / max) ** 2 / n, 0)) : null;
    return {...group, finite_count: n, bias, rmse, max_abs: max,
      status: group.counts.fail ? 'fail' : group.counts.indeterminate ? 'indeterminate' : 'pass'};
  });
}

function direction(azimuth, elevation) {
  if (!finite(azimuth) || !finite(elevation) || Math.abs(elevation) > 90) throw new Error('invalid direction');
  const az = (azimuth % 360) * RAD, el = elevation * RAD, c = Math.cos(el);
  return [c * Math.cos(az), c * Math.sin(az), Math.sin(el)];
}

export function angularSeparationDeg(az1, el1, az2, el2) {
  const a = direction(az1, el1), b = direction(az2, el2);
  const cross = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = a.reduce((sum, x, i) => sum + x * b[i], 0);
  return Math.atan2(Math.hypot(...cross), dot) / RAD;
}

function utcMs(value) {
  const match = typeof value === 'string' && /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})(?:\.(\d{1,3}))?Z$/.exec(value);
  if (!match) throw new Error('epoch must be explicit UTC with at most millisecond precision');
  const ms = Date.parse(value);
  const normalized = `${match[1]}.${(match[2] || '').padEnd(3, '0')}Z`;
  if (!finite(ms) || new Date(ms).toISOString() !== normalized) throw new Error('invalid UTC epoch');
  return ms;
}

function validateRows(rows, label) {
  if (!Array.isArray(rows) || rows.length < 2) throw new Error(`${label}: at least two rows required`);
  return rows.map((r, i) => {
    const ms = utcMs(r.epoch_utc);
    if (i && ms <= utcMs(rows[i - 1].epoch_utc)) throw new Error(`${label}: epochs must increase strictly`);
    if (!finite(r.azimuth_deg) || r.azimuth_deg < 0 || r.azimuth_deg > 360 ||
        !finite(r.elevation_deg) || Math.abs(r.elevation_deg) > 90 ||
        !finite(r.diameter_arcsec) || r.diameter_arcsec <= 0 || r.diameter_arcsec > 180 * 3600)
      throw new Error(`${label}: invalid angle or diameter (degrees, degrees, arcseconds required)`);
    return ms;
  });
}

// Requires a sign change on either side: unbracketed and tangent contacts are not invented.
function crossings(times, values) {
  const result = [];
  let previous = null;
  for (let i = 0; i < values.length; i++) {
    if (values[i] === 0) continue;
    if (previous !== null && Math.sign(values[previous]) !== Math.sign(values[i])) {
      const gap = i - previous;
      if (gap > 2) throw new Error('ambiguous contact: zero gap spans multiple samples');
      const ms = gap === 2 ? times[i - 1] : times[previous] +
        (times[i] - times[previous]) * values[previous] / (values[previous] - values[i]);
      result.push({ms, entering: values[previous] > 0,
        bracket: {before_utc: new Date(times[previous]).toISOString(), after_utc: new Date(times[i]).toISOString(),
          width_s: (times[i] - times[previous]) / 1000}});
    }
    previous = i;
  }
  return result;
}

export function eclipseContacts(sunRows, earthRows) {
  const times = validateRows(sunRows, 'Sun'), earthTimes = validateRows(earthRows, 'Earth');
  if (times.length !== earthTimes.length || times.some((t, i) => t !== earthTimes[i]))
    throw new Error('Sun and Earth epochs must match exactly');
  const external = [], internal = [];
  for (let i = 0; i < times.length; i++) {
    const sun = sunRows[i], earth = earthRows[i];
    const separation = angularSeparationDeg(sun.azimuth_deg, sun.elevation_deg, earth.azimuth_deg, earth.elevation_deg);
    const sunRadius = sun.diameter_arcsec / 7200, earthRadius = earth.diameter_arcsec / 7200;
    external.push(separation - earthRadius - sunRadius);
    // An occulter smaller than the Sun cannot yield a total-eclipse contact.
    internal.push(separation - earthRadius + sunRadius);
  }
  const contacts = Object.fromEntries(CONTACTS.map(k => [k, null]));
  const brackets = Object.fromEntries(CONTACTS.map(k => [k, null]));
  for (const [gaps, entry, exit] of [[external, 'start', 'end'], [internal, 'totalStart', 'totalEnd']]) {
    for (const crossing of crossings(times, gaps)) {
      const key = crossing.entering ? entry : exit;
      if (contacts[key] !== null) throw new Error('multiple eclipse events in one case');
      contacts[key] = crossing.ms;
      brackets[key] = crossing.bracket;
    }
  }
  return {contacts, brackets, sample_count: times.length, method: 'linear_gap_interpolation'};
}
