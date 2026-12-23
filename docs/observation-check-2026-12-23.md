# NOAA observation check, 23 December 2026

**Now mode can miss fresh data.** The [scheduled check](../.github/workflows/observations.yml)
and the browser independently reject a refresh when two active rows in one
product disagree at the same UTC instant. A failed job leaves Pages unchanged.

## Evidence from [issue #68](https://github.com/uwarring82/moon-twin/issues/68)

| Job and failure time (UTC) | First conflict reported (UTC) | Approximate age at failure |
| --- | --- | --- |
| [19 Dec 12:22:54](https://github.com/uwarring82/moon-twin/actions/runs/50486845566/job/155780636169) | 18 Dec 13:35 | 22 h 48 min |
| [22 Dec 14:13:08](https://github.com/uwarring82/moon-twin/actions/runs/51078958994/job/157718719845) | 22 Dec 09:32 | 4 h 41 min |
| [23 Dec 13:56:53](https://github.com/uwarring82/moon-twin/actions/runs/51349563745/job/158641387373) | 23 Dec 03:38 | 10 h 19 min |

All three tracebacks end in [`normalize_noaa`](../tools/fetch_observations.py#L113-L135).
The failure path writes `status.json` before any raw response is saved.
The logs identify the timestamp alone. The product, spacecraft and differing
fields in those exact responses remain unknown.

## Reproduction on 23 December

The 19:18 UTC check replayed fresh NOAA [magnetometer](https://services.swpc.noaa.gov/json/rtsw/rtsw_mag_1m.json)
and [plasma](https://services.swpc.noaa.gov/json/rtsw/rtsw_wind_1m.json)
responses through Python and the Now panel in Chromium. Both rejected 03:38 UTC.
The plasma feed had two active **SOLAR1** rows at that minute. One reported
302.9 km/s, 1.2 cm⁻³ and 28,246 K. The other had nulls for all three.
At 01:16 UTC a similar pair appeared in reverse order. Choosing the first or
last row would therefore give inconsistent results. The magnetometer feed
had no duplicate active timestamps.

The rolling plasma response covered 22 Dec 19:18 to 23 Dec 19:14 UTC for
active rows (SHA-256 `b525bbe3fd9440d565dd8990f18772a548ebfe086a39c8803409ff2699d6d337`).
It cannot establish the causes of the two earlier failures.

Python and the [browser adapter](../explorer/observations.mjs#L169-L202) check the full feed
before trimming it to [two hours](../data/environment/streams.json).
Even an older conflict blocks both products. The [panel](../explorer/observations-panel.js)
reported a failed refresh and retained the stale bundled snapshot in Chromium.
It keeps the last successful snapshot when available, marks usable readings
older than 15 minutes stale, and retries every five minutes while Now is visible.
Without a snapshot it reports observations unavailable.

## Recommended next steps

1. Retain the product ID, response hash, conflicting rows and quality flags
   with the seven-day failure record, separate from accepted observations.
2. Ask SWPC how to interpret same-source null duplicates. Test both row
   orders, distinct active spacecraft and conflicting non-null readings in
   Python and JavaScript before changing the selection rule.
3. Evaluate reporting older conflicts separately while rejecting unresolved
   conflicts inside the retained window. Keep freshness and quality checks
   and document any revised policy in both adapters.
