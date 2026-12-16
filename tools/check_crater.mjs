// tools/check_crater.mjs
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { parseRadlabCsv, summarise } from '../benchmarks/environment/crater-dose.mjs';

const columns = ['timestamp', 'instrument_id', 'absorbed_dose_rate', 'spacecraft'];
const header = columns.join(',');
const t = (hour) => `2024-01-01T${String(hour).padStart(2, '0')}:00:00`;
const row = (hour, rate, instrument = 'CRaTER-D1D2') =>
  `${t(hour)},${instrument},${rate},LRO`;
const csv = (...records) => [header, ...records].join('\n');

test('parses reordered and quoted columns, escaped quotes, and invalid or empty rates', () => {
  const text = [
    '"spacecraft",absorbed_dose_rate,"timestamp",instrument_id',
    `"Lunar, ""Orbiter""","2.5","${t(0)}","CRaTER-D1D2"`,
    `LRO,"",${t(1)},CRaTER-D1D2`,
    `LRO,,${t(2)},CRaTER-D1D2`,
    `LRO,Infinity,${t(3)},CRaTER-D1D2`,
    `LRO,-1,${t(4)},CRaTER-D1D2`,
    `LRO,not-a-number,${t(5)},CRaTER-D1D2`,
    `LRO,0,${t(6)},CRaTER-D1D2`,
    '',
  ].join('\r\n');
  assert.deepEqual(
    parseRadlabCsv(text),
    [2.5, null, null, null, null, null, 0].map((rate, hour) => ({ t: t(hour), rate })),
  );
});

test('rejects a header missing any required column', () => {
  for (const missing of columns) {
    assert.throws(
      () => parseRadlabCsv(columns.filter((name) => name !== missing).join(',')),
      new RegExp(`Missing required column: ${missing}`),
    );
  }
});

test('rejects a header with any duplicate required column', () => {
  for (const name of columns) {
    assert.throws(
      () => parseRadlabCsv(`${header},"${name}"`),
      new RegExp(`Duplicate required column: ${name}`),
    );
  }
});

test('rejects any row with a different instrument', () => {
  assert.throws(
    () => parseRadlabCsv(csv(row(0, 1), row(1, '', 'OTHER'))),
    /Unexpected instrument_id/,
  );
});

test('rejects malformed timestamps, even when the rate is empty', () => {
  for (const stamp of ['', '2024-02-30T00:00:00', '2024-01-01T24:00:00', `${t(0)}Z`]) {
    assert.throws(
      () => parseRadlabCsv(csv(`${stamp},CRaTER-D1D2,,LRO`)),
      /Malformed timestamp/,
    );
  }
});

test('rejects duplicate timestamps, even when one rate is empty', () => {
  assert.throws(() => parseRadlabCsv(csv(row(0, ''), row(0, 2))), /Duplicate timestamp hour/);
});

test('rejects distinct timestamps in the same UTC hour regardless of rates', () => {
  for (const [first, second] of [[1, 2], ['', 2], [1, ''], ['', '']]) {
    assert.throws(
      () => parseRadlabCsv(csv(row(0, first), `2024-01-01T00:30:00,CRaTER-D1D2,${second},LRO`)),
      /Duplicate timestamp hour/,
    );
  }
});

test('rejects malformed quoting and a wrong field count', () => {
  for (const [record, error] of [
    [`${t(0)},CRaTER-D1D2,1,LR"O`, /unexpected quote/],
    [`${t(0)},CRaTER-D1D2,1,"LRO"x`, /after a closing quote/],
    [`${t(0)},CRaTER-D1D2,1,"LRO`, /unterminated quoted field/],
    [`${t(0)},CRaTER-D1D2,1`, /wrong number of fields/],
  ]) {
    assert.throws(() => parseRadlabCsv(csv(record)), error);
  }
});

const intervals = {
  quiet: [`${t(0)}Z`, `${t(4)}Z`],
  event: [t(6), t(11)],
};

test('uses half-open UTC intervals and does not fill missing or null hours', () => {
  const rows = parseRadlabCsv(csv(
    row(0, 2), row(1, 4), row(2, ''), row(3, 6), row(4, 100),
    row(5, 100), row(6, 3), row(8, 10), row(9, ''), row(10, 5), row(11, 100),
  ));
  // Quiet: mean 4, sample variance (4 + 0 + 4) / 2 = 4.
  // Event: excesses -1, 6, 1; peak excess 6 and total excess dose 6.
  assert.deepEqual(summarise(rows, intervals), {
    quiet: { n: 3, missing: 1, mean: 4, sd: 2 },
    event: { n: 3, missing: 2, peakExcess: 6, excessDose: 6 },
  });
});

test('reports missing hours using only whole hours in each interval', () => {
  const rows = parseRadlabCsv(csv(row(0, 2), row(1, 4), row(6, 3), row(7, ''), row(8, 5)));
  const summary = summarise(rows, {
    quiet: [t(0), '2024-01-01T03:30:00'],
    event: [t(6), '2024-01-01T09:30:00'],
  });
  assert.equal(summary.quiet.missing, 1);
  assert.equal(summary.event.missing, 1);
});

test('rejects fewer than two valid quiet samples', () => {
  const rows = parseRadlabCsv(csv(row(0, ''), row(3, 6), row(4, 100), row(6, 3)));
  assert.throws(() => summarise(rows, intervals), /Quiet interval requires at least 2/);
});

test('rejects an event interval with no valid samples', () => {
  const rows = parseRadlabCsv(csv(row(0, 2), row(1, 4), row(6, ''), row(11, 100)));
  assert.throws(() => summarise(rows, intervals), /Event interval requires at least 1/);
});

test('rejects malformed interval bounds', () => {
  assert.throws(() => summarise([], { ...intervals, quiet: ['invalid', t(4)] }), /Malformed interval bound/);
  assert.throws(() => summarise([], { ...intervals, quiet: [`${t(0)}+99:00`, t(4)] }), /Malformed interval bound/);
});

test('B106 quiet and event intervals are ordered and do not overlap', async () => {
  const url = new URL('../benchmarks/cases/B106.json', import.meta.url);
  const { selection } = JSON.parse(await readFile(url, 'utf8'));
  const quiet = selection.quiet_interval_utc;
  const event = selection.event_interval_utc;
  const utcMs = (bound) => {
    assert.equal(typeof bound, 'string');
    const ms = Date.parse(/(?:Z|[+-]\d{2}:\d{2})$/.test(bound) ? bound : `${bound}Z`);
    assert.ok(Number.isFinite(ms), `Invalid UTC bound: ${bound}`);
    return ms;
  };
  assert.ok(Array.isArray(quiet));
  assert.ok(Array.isArray(event));
  assert.equal(quiet.length, 2);
  assert.equal(event.length, 2);
  const [qs, qe] = quiet.map(utcMs);
  const [es, ee] = event.map(utcMs);
  assert.ok(qs < qe, 'quiet start must precede quiet end');
  assert.ok(es < ee, 'event start must precede event end');
  assert.ok(qe <= es, 'quiet must end at or before event start');
});
