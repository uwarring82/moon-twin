# WP2 increment 2: plan for the untested conventions (draft, 15 December 2026)

Status: **plan only; no code, no query, nothing run.** Follows the frozen [contact-bias diagnostic](results/2026-12-15-contact-bias-diagnostic.md); `benchmarks/contact-bias-diagnostic.mjs` and its design (declared interventions, one at a time, signed residual model minus reference, no fitting, no tolerance change) stay frozen. New interventions get new ids (I6 onward) in a new file, with the same result layout.

## What the code and the reference say (read 2026-12-15, evidence: repository files)

| Item | Model (`explorer/ephemeris.mjs`) | Reference (Horizons fixture v1, `query-spec.json`) |
|---|---|---|
| Moon-fixed frame | IAU pole and spin from Astronomy Engine `RotationAxis('Moon')`, no physical libration | `center_rotation` MEAN_ME (DE441, high precision) |
| Observer | Sphere radius 1737.4 km, height 0, point 23.47314 E, 0.67416 N, rotated with the frame above | `coord@301`, radii 1737.4 km (same sphere), height 0 |
| Sun direction | `GeoVector('Sun', t, true)`: light-time and aberration applied, seen from the geocentre, not from the observer | `APPARENT=AIRLESS`: apparent place from the site |
| Earth direction | Geocentre minus observer, geometric: no light-time (about 1.28 s), no aberration | `APPARENT=AIRLESS` |
| Radii | Earth 6378.137 km (I2 tested 6371.0), Sun 695700 km (I3 tested 696000 and 696340) | Sun 695700 km in the header, equal to the model value |

The model therefore applies light-time and aberration to the Sun and not to Earth, while the reference applies the apparent-place treatment to both. This asymmetry is **inferred** from reading the code and the query; it is a hypothesis for the first increment, not a result. Order of magnitude (*inferred*, to be checked, not claimed): relative Earth-Moon motion of about 1 km/s over 1.28 s is about 1.3 km, about 0.7 arcsec, and the Earth-Sun separation changes at about 0.5 arcsec/s, so the effect is of the order of seconds, comparable to the 2.6 s common offset. Whether it is smaller or larger, and its sign, is exactly what the experiment measures.

## One convention at a time (order and what each needs)

1. **I6 light-time and aberration for Earth** (offline, no new query). Apply the same treatment to the Earth direction that the Sun already has, using Astronomy Engine only: retarded geocentre position at t minus tau, observer velocity for aberration. Everything else as I0. Prediction written before the run: shift of order seconds at all four contacts, same sign; no pass or fail. Needs a small build (Codex, prompt and bundle to NumberOne for lint first).
2. **I7 observer position**. Offline part: height and the sphere are identical in model and reference, so only the frame difference can move the observer (item 3). Optional read-only query: observer-centred geometric vectors at the four contact times with `VEC_CORR=NONE` to check the geometric Earth and Sun directions, separating reference-side conventions from the model. Draft below.
3. **I8 frame (IAU analytic against MEAN_ME)**. Needs the MEAN_ME orientation at the four contacts. Either a new Horizons query (read-only, below) or a pinned SPICE kernel set (not on this Mac; not proposed). With physical libration of up to a few arcminutes the site moves by up to about 1 km relative to the Earth direction, which is again of the order of a second; again an inferred scale, not a result.
4. Not planned: limb shape (needs a lunar limb profile), refraction (airless Moon).

Each of I6, I7, I8 is run alone against I0, then none combined; a combined run needs its own declaration afterwards.

## Draft of the read-only Horizons queries (for NumberOne to check; not sent)

Same endpoint and site as the existing fixture (`https://ssd.jpl.nasa.gov/api/horizons.api`, `CENTER=coord@301`, `COORD_TYPE=GEODETIC`, `SITE_COORD=23.47314,0.67416,0`, `REF_SYSTEM=ICRF`, `format=json`), `TLIST` of the four model contact epochs from the I0 result (UT, FRACSEC), serial, response limit as the existing script, retained byte for byte beside a manifest, using the existing acquisition script.

- **Q1**: `EPHEM_TYPE=VECTORS`, `COMMAND=399` (Earth) and `COMMAND=10` (Sun), `VEC_CORR=NONE` (geometric), `VEC_TABLE=1`, `OUT_UNITS=KM-S`. For I7.
- **Q2**: as Q1 with `VEC_CORR=LT+S` (light-time and stellar aberration). With Q1 it gives the reference-side size of the correction directly, an independent check of I6.
- **Q3**: orientation of the Moon frame at the same epochs (Horizons does not return a rotation matrix for the Moon in the observer table; whether a suitable table exists in the API must be checked in the documentation before any query). If none, I8 stays unplanned.

Horizons documentation check (read 2026-12-15 of <https://ssd-api.jpl.nasa.gov/doc/horizons.html>, v1.3, by a helper): confirmed there are `VEC_CORR` NONE, LT and LT+S (geometric, light-time, light-time plus stellar aberration), `VEC_TABLE` 1 to 6, `OUT_UNITS` KM-S, `REF_SYSTEM` ICRF, and `TLIST` with single-quoted values and `TLIST_TYPE` CAL. **Not stated on that page:** the `coord@301` centre form for vector tables, what `APPARENT=AIRLESS` includes (the page says it toggles refraction only; the R.A. column is described as compensated for down-leg light-time delay aberration), and any Moon body-fixed orientation output. So Q3 has no known route and I8 stays unplanned; the first Q1 call is one epoch, to see whether `coord@301` is accepted.

## Declared set for the first build (I6, offline)

I6a Earth light-time only; I6b Earth stellar aberration only; I6c both (the only combination, declared in advance as the reference's treatment); I6v validation of the explicit routine on the Sun against the production Sun direction (not a contact experiment; more than 0.5 arcsec disagreement marks I6a to I6c not interpretable). The vendored astronomy build exports no barycentric states (only GeoMoon, GeoVector, RotationAxis and a few others), so the routine is Sun-centred with first-order aberration and neglects the Sun-barycentre offset (about 13 m/s) and the site's rotation speed (4.6 m/s). Prompt: `/Users/uwarring/dev/jobs/2026-12-15-moon-twin/codex-wp2-inc2/prompt.md`.

## Open before anything runs

- NumberOne's check of the query drafts (read-only network call from this Mac; UW's standing rule for new Horizons queries is a card).
- A Codex build for I6 (prompt sha256 and bundle path to NumberOne for lint first).

## Declaration I6e (text only, drafted 2026-12-15, not built, no Codex call)

Status: **inference-driven proposal**, declared before any run. Built only if the Horizons probe (go card 20261215-174816-a71a, Q1/Q2) makes the Sun validation pass or explains the 0.73 arcsec gap (increment 3: [results](results/2026-12-15-contact-bias-increment3.md), `6a7a784`).

- **I6e1**: the explicit routine applied to the Sun and the Earth as in I6d2, but with the aberration velocity taken at the geocentre (Earth's velocity) instead of the lunar observer's (Earth plus Moon). Everything else identical to I6d.
- **Validation I6ev (declared first)**: with the geocentric velocity the explicit Sun must agree with the production Sun within 0.5 arcsec; if not, I6e1 is not interpretable and nothing is read from it.
- **Hypothesis (inference, not a result)**: the 0.73 arcsec gap is the observer-versus-geocentre velocity difference (up to about 1 km/s, roughly 3 arcsec at most, projected into the Sun direction). The Horizons Q1/Q2 vectors give the reference-side correction size independently.
- **Not claimed**: that production or Horizons uses either velocity for the contact epochs; that any model change follows.
