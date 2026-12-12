# Observation streams and reproducible replay

Moon Twin can show operational solar-wind measurements and a historical ARTEMIS
interval beside its scene. These are measurements **at the spacecraft**. No
L1-to-Moon propagation, lunar wake, terrestrial magnetotail, surface charging or
radiation-dose inference is validated by this adapter. Existing temperature,
argon and footprint simulations remain illustrative models. Their values do not
become observations when an external feed is available.

## Products and clocks

The machine-readable service catalogue is
[`data/environment/streams.json`](../data/environment/streams.json). The
[observation JSON Schema](../data/environment/schemas/observation-manifest.schema.json)
defines the normalized interchange format. The existing
[`observations.json`](../data/environment/observations.json) remains authoritative
for the bundled historical raw products.

| Product | Quantities | Where and when | Interpretation |
| --- | --- | --- | --- |
| [NOAA SWPC RTSW magnetometer](https://services.swpc.noaa.gov/json/rtsw/rtsw_mag_1m.json) | Field magnitude and GSE vector, nT | Provider-selected upstream spacecraft; independent acquisition timestamps | Operational, provisional observations; not a surface vector map |
| [NOAA SWPC RTSW plasma](https://services.swpc.noaa.gov/json/rtsw/rtsw_wind_1m.json) | Proton speed, km/s; number density, cm⁻³; temperature, K | Provider-selected upstream spacecraft; independent of the magnetic-field clock and source | No propagation delay is applied |
| [ARTEMIS P1 / THEMIS-B FGM and orbit](https://cdaweb.gsfc.nasa.gov/hapi) | Field magnitude and GSE vector, nT; GSE position, RE | Requested interval 2025-03-14 06:58:00 ≤ UTC < 07:00:00 | Archived spacecraft observations; the first field sample is at 06:58:00.643 UTC |

The NOAA [product documentation](https://www.spaceweather.gov/products/solar-wind)
and [Service Change Notice 26-21](https://www.weather.gov/media/notification/pdf_2026/scn26-21_Data_Format_Changes_Impacting_SWPC_Products.pdf)
describe the replacement products. Legacy `products/solar-wind/*-2-hour.json`
endpoints returned HTTP 404 in the integration check on 12 December 2026. The
replacement endpoints returned HTTP 200 and `Access-Control-Allow-Origin: *`.
That is a tested observation of the service, not a promise of future availability.

`time_tag` is treated as UTC according to the provider convention. Ingestion
normalizes it to an explicit `Z` timestamp, while the original response bytes
are retained. Observation time, retrieval time and scene time are separate.
The original ARTEMIS provenance contains a retrieval **date**, not a time of
day; the adapter preserves that date and uses `retrieved_at: null` with a reason.

`source` is read from every NOAA row. `active` means selected by SWPC forecasters
at that timestamp, independently for each product. It is not a quality flag.
The capture included SOLAR1, ACE and IMAP records, with SOLAR1 selected. Source
switching does not cause the adapter to rename the spacecraft or join unrelated
sample times. A magnetic-field magnitude averaged by the provider need not equal
the norm of an independently averaged vector; the adapter preserves both.

## Scientific selection and missing values

* Use the newest actual acquisition at or before the requested UTC. No temporal
  interpolation is performed. A newer flagged or missing sample is shown as
  unavailable instead of silently substituting an older good measurement.
* Preserve native nulls and HAPI fill values as missing. Zero field or zero
  density is not automatically missing. Negative scalar speed, magnitude,
  density or temperature is rejected as a physical measurement and represented
  as missing; signed vector components remain valid.
* Preserve NOAA `overall_quality` and `*_flag` fields. A nonzero flag is
  conservatively excluded from usable selections. All-zero flags are labelled
  **provisional**; missing flags are **unassessed**. This policy does not claim
  that every spacecraft's flag definitions have been independently calibrated.
  ARTEMIS FGM flag 0 is explicitly defined as good in the bundled HAPI metadata.
* Do not manufacture error bars. `uncertainty: null` means the selected product
  supplied no per-sample uncertainty. It never means zero uncertainty.
* NOAA data older than 900 seconds are stale. This is a declared interface
  policy, not a spacecraft measurement uncertainty or a physical propagation
  time. Acquisition age is evaluated when the data are used; a new download of
  an old observation cannot make it fresh.
* ARTEMIS field selection has a 10-second maximum gap and position selection a
  90-second maximum gap, chosen for this bundled roughly 4.3-second field and
  60-second position sampling. No selection is allowed outside the requested
  half-open two-minute interval. No modern observation is attached to 1969.

The normalized NOAA manifest retains the most recent two hours for a compact
interface. Its raw evidence contains the entire responses received from the
provider, including inactive spacecraft, flags and timestamps. Each input's
coverage and row counts describe that complete response's **active** subset;
the manifest's coverage describes the retained normalized window. Rejected
inactive records remain available in the raw evidence.

## Capture, integrity and replay

The committed capture was retrieved at **2026-12-12 10:55:04 UTC**. Its latest
magnetic record is 10:51 UTC (3.01 nT), and its latest plasma record is 10:50 UTC
(419.5 km/s, 0.75 cm⁻³, 91,219 K). These numbers are a reproducibility example,
not a claim that the committed file remains live. The UI computes their age.

Each input record includes the exact request URL, source ID, observed coverage,
retrieval time, HTTP modification metadata where supplied, byte length, original
SHA-256, compression and reuse-policy link. Raw responses are stored losslessly
as `raw/<sha256>.json.gz`; both stored and uncompressed bytes have checksums.
The normalization records its version, code path and code SHA-256. A product
revision that the provider does not expose remains null with a reason.

Run these commands from the repository root:

```sh
# Offline integrity and reproducibility checks, with no network:
python3 -B tools/check_observations.py
python3 -B tools/fetch_observations.py --check

# Deterministically rebuild the normalized historical replay:
python3 -B tools/fetch_observations.py --replay

# One bounded public-data capture into a separate working directory:
python3 -B tools/fetch_observations.py --output /tmp/moon-twin-observations

# After reviewing an adapter change, regenerate the normalized frozen capture
# from its existing raw bytes, preserving its original retrieval timestamps:
python3 -B tools/fetch_observations.py --rebuild-capture
```

`--check` recomputes normalized values from the retained raw evidence and
requires the recorded transform hash to match the checked-out implementation.
Changing normalization requires reviewing and rebuilding the derived manifest;
it does not require redownloading or changing historical observations. The
published schema can additionally be validated by any JSON Schema 2020-12
implementation. Runtime and repository checks use Python's standard library.

## Failure, traffic and retention

The command-line fetcher uses two attempts at most, a 15-second I/O timeout,
12 MiB maximum response and a 60-second retry interval. It does not retry
permanent HTTP 4xx responses (except rate limiting). The interval follows
[NOAA's published retry guidance](https://www.weather.gov/disclaimer). Invalid
JSON, changed required fields, conflicting duplicates, multiple active
spacecraft at one timestamp, unsupported units, wholly unusable required
quantities and implausible future observation times fail validation. An older
provider window cannot replace a newer successfully ingested window.
Every required quantity must also have a usable observation no older than
900 seconds at capture. A reachable service returning stale measurements fails
the live-service check. Offline `--check` verifies integrity and reproduction
without imposing this freshness requirement on historical evidence.

All required products must succeed before promotion. Raw objects are written
first and `manifest.json` is atomically replaced last. `status.json` records
the most recent attempt separately. An outage leaves the last successful
manifest and its evidence intact; it does not overwrite missing data with zero.
Freshness still expires according to the measurements' own timestamps.

Browser Now mode may obtain fresh responses directly when CORS and connectivity
allow it. It keeps original response bytes for a downloadable evidence bundle,
uses a five-minute refresh policy and shows a failed attempt separately from
cached observations. The browser executes the adapter from the exact retained
source bytes and includes those bytes and their hash in the export, so a later
site deployment cannot silently change the identified transform. The provider
may alter or remove its service at any time.
Historical replay and the committed snapshot remain usable offline.

The fetcher performs one capture and exits. It neither commits raw feeds nor
creates an ongoing archive automatically. The daily `Check public observation
services` workflow writes to an isolated temporary directory and retains an
artifact for seven days. It fails for unavailable, invalid or stale required
products; its artifact is not a public live-data API. Repeated local captures deliberately
preserve content-addressed evidence: the operator must choose retention or use
a new temporary output directory. Never prune raw files still referenced by a
retained manifest. Browser exports and selected scientific case studies can be
archived explicitly when a release or DOI is chosen.

## Validation boundary and next scientific step

Offline tests cover sorting, duplicate ambiguity, source changes, nulls,
negative scalar rejection, quality flags, unit drift, stale and future data,
missing-interval behavior, raw corruption, bounded retries, partial failures and
last-good preservation. Python and browser normalization are compared using the
same full captured raw responses. The ARTEMIS replay preserves the original
28 field samples and two position samples. These are ingestion and regression
checks; they are not validation of lunar plasma or surface charging predictions.

The next physical comparison needs an explicit spacecraft-to-Moon observation
operator and independent intervals: spacecraft trajectories, solar-wind travel
time and its uncertainty, terrestrial magnetotail/wake regime, instrument
quality and time alignment. The current two-minute ARTEMIS field/position
fixture contains no plasma particle distribution and cannot calibrate such a
model by itself. Retain fitting and held-out intervals separately, report
residuals and uncertainty, and only then connect a declared estimated driver
to the surface model.
