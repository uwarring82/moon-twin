// Strict, offline reader for the archived Horizons observer-table layout.
import {readFileSync, realpathSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {isAbsolute, relative, resolve, sep} from 'node:path';

export const DEFAULT_HORIZONS_MANIFEST = 'benchmarks/fixtures/horizons/v1/manifest.json';
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const COLUMNS = ['Date__(UT)__HR:MN:SC.fff','','','Azimuth_(a-app)','Elevation_(a-app)','Ang-diam','TDB-UT',''];
const NUMERIC = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
const ENDPOINT = 'https://ssd.jpl.nasa.gov/api/horizons.api';
const MIRRORED_HEADERS = ['target','center','target_ephemeris','center_ephemeris','center_rotation','center_geodetic',
  'center_radii','target_radii','eop_file','eop_coverage','header_text'];
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

function requireCondition(condition, message) {
  if (!condition) throw new Error('Horizons: ' + message);
}

function headerValue(header, name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const matches = [...header.matchAll(new RegExp('^'+escaped+'\\s*:\\s*(.+)$','gm'))];
  requireCondition(matches.length === 1, 'missing/duplicate '+name+' header');
  return matches[0][1].trim();
}

function epochFromCalendar(text) {
  const m = /^(\d{4})-([A-Z][a-z]{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})\.(\d{3})$/.exec(text);
  requireCondition(m !== null, 'unsupported calendar timestamp: '+text);
  const [,y,mon,d,h,min,s,ms] = m;
  const month = MONTHS.indexOf(mon)+1;
  requireCondition(Number(y) >= 1962 && month > 0, 'UT before 1962 is not UTC, or month is invalid');
  const iso = `${y}-${String(month).padStart(2,'0')}-${d}T${h}:${min}:${s}.${ms}Z`;
  const instant = Date.parse(iso);
  requireCondition(Number.isFinite(instant) && new Date(instant).toISOString() === iso, 'invalid calendar date');
  return iso;
}

function numeric(text, label) {
  requireCondition(NUMERIC.test(text), 'non-numeric/missing '+label);
  const n = Number(text);
  requireCondition(Number.isFinite(n), 'non-finite '+label);
  return n;
}

function printStep(text) {
  const [base, exponent='0'] = text.toLowerCase().split('e');
  // Parse the decimal increment like the source values. Floating-point power
  // implementations can differ by one ULP across Node/V8 versions (e.g. 1e-4).
  return Number('1e'+(Number(exponent)-(base.split('.')[1]?.length ?? 0)));
}

function columnDefinitions(definitions) {
  const sections = [...definitions.matchAll(/^\s*'([^']+)'\s*=\s*$/gm)];
  const expected = {'Azimuth_(a-app), Elevation_(a-app),':'DEGREES','Ang-diam,':'ARCSECONDS','TDB-UT,':'SECONDS'};
  requireCondition(sections.length === Object.keys(expected).length, 'unexpected column definitions');
  const found = new Set();
  for (const [i,section] of sections.entries()) {
    const name = section[1];
    const text = definitions.slice(section.index,sections[i+1]?.index ?? definitions.length);
    const units = [...text.matchAll(/\bUnits:\s*([A-Z]+)\b/g)];
    requireCondition(Object.hasOwn(expected,name) && !found.has(name) && units.length === 1 && units[0][1] === expected[name],
      'missing/incorrect unit declarations for '+name);
    found.add(name);
  }
  const normalized = definitions.replace(/\s+/g,' ');
  requireCondition(normalized.includes('Times PRIOR to 1962 are UT1') && normalized.includes('Times AFTER 1962 are in UTC') &&
    normalized.includes('For 1962 and later, the difference is with respect to UTC (TDB-UTC)'), 'unrecognized UT/UTC definition');
}

function utcIso(text) {
  requireCondition(typeof text === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(text), 'expected an explicit UTC epoch');
  const normalized = text.includes('.') ? text : text.replace('Z','.000Z');
  const instant = Date.parse(normalized);
  requireCondition(Number.isFinite(instant) && new Date(instant).toISOString() === normalized && Number(text.slice(0,4)) >= 1962,
    'invalid/unsupported UTC epoch');
  return normalized;
}

function validateRequestUrl(record) {
  const url = new URL(record.request_url);
  requireCondition(url.origin+url.pathname === ENDPOINT && !url.username && !url.password && !url.hash, 'request URL is not the official endpoint');
  const parameters = record.request_parameters;
  requireCondition(parameters && typeof parameters === 'object' && !Array.isArray(parameters), 'missing request parameters');
  const entries = [...url.searchParams];
  requireCondition(entries.length === Object.keys(parameters).length && new Set(entries.map(([key])=>key)).size === entries.length,
    'request URL has missing/duplicate/unexpected parameters');
  for (const [key,value] of Object.entries(parameters)) {
    requireCondition(typeof value === 'string' || (key === 'TLIST' && Array.isArray(value) && value.every(v=>typeof v === 'string')),
      'unsupported request parameter type');
    const encoded = key === 'format' ? value : Array.isArray(value) ? value.map(v=>"'"+v+"'").join(' ') : "'"+value+"'";
    requireCondition(url.searchParams.get(key) === encoded, 'request URL/parameter mismatch: '+key);
  }
}

/** Parse exact JSON body bytes, a JSON string or the decoded response object. */
export function parseHorizons(rawJson) {
  const payload = typeof rawJson === 'string' || Buffer.isBuffer(rawJson) ? JSON.parse(rawJson.toString()) : rawJson;
  requireCondition(payload && typeof payload === 'object' && !Array.isArray(payload), 'invalid JSON object');
  requireCondition(!payload.error, 'service error: '+String(payload.error));
  const signature = payload.signature;
  requireCondition(signature?.source === 'NASA/JPL Horizons API' && typeof signature.version === 'string' && signature.version.length > 0,
    'missing/unrecognized API signature');
  const result = payload.result;
  requireCondition(typeof result === 'string', 'no result text');
  requireCondition(result.split('$$SOE').length === 2 && result.split('$$EOE').length === 2, 'missing/duplicate table markers');
  const [header, rest] = result.split('$$SOE');
  requireCondition(rest.includes('$$EOE'), 'reversed table markers');
  const [table, definitions] = rest.split('$$EOE');
  const headers = header.split(/\r?\n/).filter(line=>line.includes('Date__('));
  requireCondition(headers.length === 1 && JSON.stringify(headers[0].split(',').map(x=>x.trim())) === JSON.stringify(COLUMNS),
    'unexpected columns, time scale or angle layout');
  columnDefinitions(definitions);
  requireCondition(headerValue(header,'Atmos refraction') === 'NO (AIRLESS)', 'reference must be AIRLESS');
  requireCondition(headerValue(header,'Time format') === 'CAL' && headerValue(header,'Calendar mode') === 'Gregorian' &&
    headerValue(header,'RA format') === 'DEG' && headerValue(header,'Table format') === 'Comma Separated Values (spreadsheet)', 'unsupported header conventions');
  const target = headerValue(header,'Target body name');
  const center = headerValue(header,'Center body name');
  requireCondition(/^Moon \(301\)/.test(center), 'center must be the Moon');
  const targetSource = /\{source:\s*([^}]+)\}/.exec(target);
  const centerSource = /\{source:\s*([^}]+)\}/.exec(center);
  requireCondition(targetSource && centerSource, 'ephemeris versions are missing');
  const geodetic = headerValue(header,'Center geodetic');
  requireCondition(geodetic.includes('{E-lon(deg),Lat(deg),Alt(km)}'), 'unknown site-coordinate conventions');
  const geodeticValues = geodetic.split('{')[0].split(',').map(x=>numeric(x.trim(),'site coordinate'));
  requireCondition(geodeticValues.length === 3, 'unknown site-coordinate triplet');
  const rows = [];
  const steps = {azimuth_deg:0,elevation_deg:0,diameter_arcsec:0,tdb_minus_utc_s:0,time_s:0.001};
  for (const line of table.split(/\r?\n/).filter(line=>line.trim())) {
    const fields = line.split(',').map(x=>x.trim());
    requireCondition(fields.length === COLUMNS.length && fields.at(-1) === '', 'unexpected table column count');
    const epoch_utc = epochFromCalendar(fields[0]);
    const flags = {solar_presence:fields[1],interfering_body_presence:fields[2]};
    requireCondition(['','*'].includes(fields[1]) && ['','i'].includes(fields[2]), 'unexpected lunar observer flags');
    const values = fields.slice(3,7).map((text,i)=>numeric(text,COLUMNS[i+3]));
    const [azimuth_deg,elevation_deg,diameter_arcsec,tdb_minus_utc_s] = values;
    requireCondition(azimuth_deg >= 0 && azimuth_deg < 360 && elevation_deg >= -90 && elevation_deg <= 90 && diameter_arcsec > 0 && diameter_arcsec <= 648000,
      'angles outside physical ranges');
    requireCondition(tdb_minus_utc_s > 0 && tdb_minus_utc_s < 1000, 'time-scale offset outside supported post-1962 range');
    requireCondition(!rows.length || Date.parse(epoch_utc) > Date.parse(rows.at(-1).epoch_utc), 'duplicate/nonmonotonic epochs');
    rows.push({epoch_utc,azimuth_deg,elevation_deg,diameter_arcsec,tdb_minus_utc_s,flags});
    ['azimuth_deg','elevation_deg','diameter_arcsec','tdb_minus_utc_s'].forEach((key,i)=>{
      steps[key] = Math.max(steps[key],printStep(fields[i+3]));
    });
  }
  requireCondition(rows.length > 0, 'empty reference table');
  return {rows,metadata:{
    api_signature:signature,target,center,
    target_ephemeris:targetSource[1].trim(),center_ephemeris:centerSource[1].trim(),
    center_rotation:headerValue(header,'Center pole/equ'),
    center_geodetic:geodetic,center_geodetic_values:geodeticValues,
    center_radii:headerValue(header,'Center radii'),target_radii:headerValue(header,'Target radii'),
    eop_file:headerValue(header,'EOP file'),eop_coverage:headerValue(header,'EOP coverage'),
    time_scale:'UTC for these post-1962 dates',correction:'airless apparent',
    units:{azimuth_deg:'deg',elevation_deg:'deg',diameter_arcsec:'arcsec',tdb_minus_utc_s:'s'},
    printed_resolution:steps,
    resolution_note:'Printed increments describe decimal output, not physical accuracy or standard uncertainty.',
    flags:{solar_presence:{'*':'Solar upper limb on or above apparent horizon','':'Night or body-centered ephemeris'},
      interfering_body_presence:{'i':'Interfering upper limb on or above apparent horizon','':'Interferer below horizon or body-centered ephemeris'}},
    header_text:header,column_definitions:definitions,
  }};
}

/** Read one immutable snapshot; reject corruption, missing records and coverage drift. */
export function loadHorizonsSnapshot(manifestPath=DEFAULT_HORIZONS_MANIFEST, root=ROOT) {
  const rootPath = realpathSync(root instanceof URL ? fileURLToPath(root) : root);
  const hashes = {};
  function read(path, expectedHash) {
    requireCondition(typeof path === 'string' && path.length > 0 && !isAbsolute(path) && !path.includes('\\'), 'artifact path must be relative');
    const actualPath = realpathSync(resolve(rootPath,path));
    const rel = relative(rootPath,actualPath);
    requireCondition(rel !== '..' && !rel.startsWith('..'+sep) && !isAbsolute(rel), 'artifact path escapes checkout');
    const bytes = readFileSync(actualPath);
    const hash = sha256(bytes);
    if (expectedHash !== undefined) requireCondition(typeof expectedHash === 'string' && /^[a-f0-9]{64}$/.test(expectedHash) && hash === expectedHash,
      'SHA-256 mismatch: '+path);
    hashes[path] = hash;
    return bytes;
  }
  function readVerified(path, expectedHash) {
    requireCondition(typeof expectedHash === 'string' && /^[a-f0-9]{64}$/.test(expectedHash), 'missing/invalid SHA-256: '+path);
    return read(path,expectedHash);
  }
  const manifest = JSON.parse(read(manifestPath));
  requireCondition(manifest.schema_version === '0.2.0' && manifest.source_id === 'horizons' && Array.isArray(manifest.records), 'unsupported snapshot manifest');
  requireCondition(manifest.acquired_by && manifest.acquired_by.canonical_path === 'tools/fetch_benchmark_horizons.py', 'missing acquisition provenance');
  readVerified(manifest.acquired_by.path,manifest.acquired_by.sha256);
  const querySpec = JSON.parse(readVerified(manifest.query_spec_path,manifest.query_spec_sha256));
  requireCondition(querySpec.schema_version === '0.2.0' && querySpec.endpoint === ENDPOINT && Array.isArray(querySpec.point_epochs) && Array.isArray(querySpec.targets), 'invalid query specification');
  const common = querySpec.common_parameters;
  requireCondition(common?.CENTER === 'coord@301' && common.COORD_TYPE === 'GEODETIC' && common.TIME_TYPE === 'UT' &&
    common.APPARENT === 'AIRLESS' && common.QUANTITIES === '4,13,30', 'unsupported query conventions');
  const site = common.SITE_COORD.split(',').map(Number);
  requireCondition(site.length === 3 && site.every(Number.isFinite), 'invalid requested site');
  const datasets = {};
  for (const record of manifest.records) {
    requireCondition(typeof record.id === 'string' && !Object.hasOwn(datasets,record.id), 'missing/duplicate record ID');
    const bytes = readVerified(record.path,record.sha256);
    requireCondition(bytes.length === record.bytes, 'response byte-count mismatch');
    const parsed = parseHorizons(bytes);
    requireCondition(record.row_count === parsed.rows.length, 'row-count mismatch');
    requireCondition(record.api_signature?.source === parsed.metadata.api_signature.source && record.api_signature.version === parsed.metadata.api_signature.version,
      'manifest/API signature mismatch');
    requireCondition(record.metadata && JSON.stringify(Object.keys(record.metadata).sort()) === JSON.stringify([...MIRRORED_HEADERS].sort()) &&
      MIRRORED_HEADERS.every(key=>record.metadata[key] === parsed.metadata[key]),
      'manifest/reference metadata mismatch');
    const targetSpec = querySpec.targets.find(t=>t.body === record.body);
    requireCondition(targetSpec && parsed.metadata.target.startsWith(record.body+' ('+targetSpec.command+')'), 'manifest/target mismatch');
    requireCondition(site.every((v,i)=>Math.abs(v-parsed.metadata.center_geodetic_values[i]) <= 1e-8), 'returned observer differs from requested site');
    validateRequestUrl(record);
    requireCondition(Object.entries(common).every(([key,value])=>record.request_parameters[key] === value) && record.request_parameters.COMMAND === targetSpec.command,
      'manifest request does not match declared conventions');
    utcIso(record.retrieved_at_utc);
    requireCondition(record.http?.status === 200 && /^application\/json(?:;|$)/i.test(record.http.headers?.['content-type'] ?? ''), 'invalid recorded HTTP response');
    let expected;
    let expectedParameters;
    if (record.kind === 'points') {
      expected = querySpec.point_epochs.map(p=>utcIso(p.epoch_utc));
      expectedParameters = {...common,COMMAND:targetSpec.command,TLIST_TYPE:'CAL',TLIST:querySpec.point_epochs.map(p=>p.epoch_utc.replace('T',' ').replace(/Z$/,''))};
    } else {
      requireCondition(record.kind === 'eclipse_series', 'unsupported record kind');
      const {start_utc,stop_utc,interval_count,sample_seconds,expected_rows} = querySpec.eclipse_series;
      requireCondition(Number.isSafeInteger(interval_count) && interval_count > 0 && interval_count <= 10000 && expected_rows === interval_count+1 &&
        Number.isFinite(sample_seconds) && sample_seconds > 0 && Date.parse(stop_utc)-Date.parse(start_utc) === interval_count*sample_seconds*1000,
        'invalid declared series coverage');
      utcIso(start_utc); utcIso(stop_utc);
      expected = Array.from({length:expected_rows},(_,i)=>new Date(Date.parse(start_utc)+i*sample_seconds*1000).toISOString());
      expectedParameters = {...common,COMMAND:targetSpec.command,START_TIME:start_utc.replace('T',' ').replace(/Z$/,''),STOP_TIME:stop_utc.replace('T',' ').replace(/Z$/,''),STEP_SIZE:String(interval_count)};
    }
    requireCondition(record.id === (record.kind === 'points' ? 'points-' : 'eclipse-')+record.body.toLowerCase(), 'record ID/body/kind mismatch');
    requireCondition(Object.keys(record.request_parameters).length === Object.keys(expectedParameters).length &&
      Object.entries(expectedParameters).every(([key,value])=>JSON.stringify(record.request_parameters[key]) === JSON.stringify(value)),
      'request epochs differ from query specification');
    requireCondition(expected.length === parsed.rows.length && expected.every((t,i)=>t === parsed.rows[i].epoch_utc), 'epoch coverage differs from query specification');
    datasets[record.id] = {record,...parsed};
  }
  const requiredIds = querySpec.targets.flatMap(t=>['points-'+t.body.toLowerCase(),'eclipse-'+t.body.toLowerCase()]).sort();
  requireCondition(JSON.stringify(Object.keys(datasets).sort()) === JSON.stringify(requiredIds), 'missing/unexpected datasets');
  return {manifest,querySpec,datasets,sha256:hashes};
}
