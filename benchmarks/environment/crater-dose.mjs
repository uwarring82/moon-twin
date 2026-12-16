// benchmarks/environment/crater-dose.mjs
import { createHash } from 'node:crypto';
import { lstat, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const INSTRUMENT = 'CRaTER-D1D2';
const COLUMNS = ['timestamp', 'instrument_id', 'absorbed_dose_rate', 'spacecraft'];
const CASE_URL = new URL('../cases/B106.json', import.meta.url);
const API_URL = 'https://visualization.osdr.nasa.gov/radlab/api/';
const MAX_BYTES = 2_000_000;
const TIMEOUT_MS = 120_000;
const HOUR_MS = 3_600_000;

function* csvRecords(text) {
  let fields = [];
  let field = '';
  let state = 'plain';
  const start = text.charCodeAt(0) === 0xfeff ? 1 : 0;

  for (let i = start; i < text.length; i++) {
    const ch = text[i];

    if (state === 'quoted') {
      if (ch !== '"') {
        field += ch;
      } else if (text[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        state = 'closed';
      }
      continue;
    }

    if (ch === ',' || ch === '\r' || ch === '\n') {
      fields.push(field);
      field = '';
      state = 'plain';
      if (ch !== ',') {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        yield fields;
        fields = [];
      }
    } else if (state === 'closed') {
      throw new Error('Malformed CSV: unexpected character after a closing quote');
    } else if (ch === '"') {
      if (field !== '') throw new Error('Malformed CSV: unexpected quote');
      state = 'quoted';
    } else {
      field += ch;
    }
  }

  if (state === 'quoted') throw new Error('Malformed CSV: unterminated quoted field');
  if (fields.length || field !== '' || state === 'closed') {
    yield [...fields, field];
  }
}

function timestampMs(t) {
  if (typeof t === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(t)) {
    const ms = Date.parse(`${t}Z`);
    // Date.parse can normalize impossible dates instead of rejecting them.
    if (Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 19) === t) return ms;
  }
  throw new Error(`Malformed timestamp: ${JSON.stringify(t)}`);
}

function boundMs(value) {
  const match = typeof value === 'string' &&
    /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})(\.\d+)?(Z|[+-]\d{2}:\d{2})?$/.exec(value);
  if (!match) throw new Error(`Malformed interval bound: ${JSON.stringify(value)}`);
  const [, whole, fraction = '', zone = 'Z'] = match;
  timestampMs(whole);
  const ms = Date.parse(`${whole}${fraction}${zone}`);
  if (!Number.isFinite(ms)) throw new Error(`Malformed interval bound: ${JSON.stringify(value)}`);
  return ms;
}

export function parseRadlabCsv(text) {
  const records = csvRecords(text);
  const header = records.next().value ?? [];
  const [timeCol, instrumentCol, rateCol] = COLUMNS.map((name) => {
    const index = header.indexOf(name);
    if (index === -1) throw new Error(`Missing required column: ${name}`);
    if (header.lastIndexOf(name) !== index) throw new Error(`Duplicate required column: ${name}`);
    return index;
  });

  const rows = [];
  const seen = new Set();
  let recordNumber = 1;
  for (const fields of records) {
    recordNumber++;
    if (fields.length !== header.length) {
      throw new Error(`Malformed CSV: wrong number of fields in record ${recordNumber}`);
    }
    if (fields[instrumentCol] !== INSTRUMENT) {
      throw new Error(`Unexpected instrument_id in record ${recordNumber}: ${JSON.stringify(fields[instrumentCol])}`);
    }
    const t = fields[timeCol];
    timestampMs(t);
    const hour = t.slice(0, 13);
    if (seen.has(hour)) throw new Error(`Duplicate timestamp hour: ${hour}`);
    seen.add(hour);

    const raw = fields[rateCol].trim();
    const number = raw === '' ? NaN : Number(raw);
    const rate = Number.isFinite(number) && number >= 0 ? number : null;
    rows.push({ t, rate });
  }
  return rows;
}

export function summarise(rows, { quiet: [quietStart, quietEnd], event: [eventStart, eventEnd] }) {
  const qs = boundMs(quietStart);
  const qe = boundMs(quietEnd);
  const es = boundMs(eventStart);
  const ee = boundMs(eventEnd);

  let quietN = 0;
  let mean = 0;
  let m2 = 0;
  const eventRates = [];

  for (const { t, rate } of rows) {
    if (rate === null) continue;
    const ms = timestampMs(t);
    if (ms >= qs && ms < qe) {
      quietN++;
      const delta = rate - mean;
      mean += delta / quietN;
      m2 += delta * (rate - mean);
    }
    if (ms >= es && ms < ee) eventRates.push(rate);
  }

  if (quietN < 2) throw new Error('Quiet interval requires at least 2 valid samples');
  if (eventRates.length < 1) throw new Error('Event interval requires at least 1 valid sample');

  let peak = -Infinity;
  let excessDose = 0;
  for (const rate of eventRates) {
    peak = Math.max(peak, rate);
    excessDose += rate - mean; // Each observed sample represents one hour.
  }

  return {
    quiet: { n: quietN, missing: Math.floor((qe - qs) / HOUR_MS) - quietN, mean, sd: Math.sqrt(m2 / (quietN - 1)) },
    event: { n: eventRates.length, missing: Math.floor((ee - es) / HOUR_MS) - eventRates.length, peakExcess: peak - mean, excessDose },
  };
}

async function fetchCsv({ quiet, event }) {
  const query = [
    `instrument_id=${INSTRUMENT}`,
    `timestamp%3E=${encodeURIComponent(quiet[0])}`,
    `timestamp%3C${encodeURIComponent(event[1])}`,
    'spacecraft',
    'absorbed_dose_rate',
    'format=csv',
  ].join('&');
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  const response = await fetch(`${API_URL}?${query}`, { signal, redirect: 'error' });
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(`RadLab HTTP error: ${response.status}`);
  }

  const chunks = [];
  let size = 0;
  if (response.body) {
    for await (const chunk of response.body) {
      size += chunk.byteLength;
      if (size > MAX_BYTES) throw new Error(`RadLab response exceeds ${MAX_BYTES} bytes`);
      chunks.push(chunk);
    }
  }
  signal.throwIfAborted();
  return Buffer.concat(chunks, size);
}

async function main(args) {
  const fromFile = args.length === 2 && args[0] === '--csv' && Boolean(args[1]);
  const fromApi = args.length === 3 && args[0] === '--fetch' &&
    args[1] === '--save' && Boolean(args[2]);
  if (!fromFile && !fromApi) {
    throw new Error('Usage: node crater-dose.mjs --csv FILE | --fetch --save FILE');
  }

  const { selection } = JSON.parse(await readFile(CASE_URL, 'utf8'));
  const intervals = {
    quiet: selection.quiet_interval_utc,
    event: selection.event_interval_utc,
  };

  let bytes;
  if (fromFile) {
    bytes = await readFile(args[1]);
  } else {
    const file = args[2];
    try {
      await lstat(file);
      throw new Error(`Refusing to overwrite existing file: ${file}`);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    bytes = await fetchCsv(intervals);
    await writeFile(file, bytes, { flag: 'wx' });
  }

  const sha256 = createHash('sha256').update(bytes).digest('hex');
  const summary = summarise(parseRadlabCsv(bytes.toString('utf8')), intervals);
  console.log(JSON.stringify({ caseId: 'B106', intervals, sha256, summary }, null, 2));
}

const isMain = import.meta.main ??
  (process.argv[1] !== undefined && pathToFileURL(resolve(process.argv[1])).href === import.meta.url);

if (isMain) {
  try {
    await main(process.argv.slice(2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
