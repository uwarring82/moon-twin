# Diviner RDR pilot: what is known and what must be decided first (WP4, feasibility only)

Claude Sonnet 5.5 session `moon-twin-lead-1215b`, 15 December 2026. Source: work package WP4 of the [consolidated assessment](../reviews/2026-12-15-consolidated-assessment.md) (PR #41), "a single Diviner RDR pilot with explicit observation operator, geometry/channel/quality, fit vs holdout and uncertainty". This note starts no download of science data and fits nothing.

## Facts probed on 2026-12-15 (public PDS Geosciences Node, volume `lrodlr_1001`, product set `lro-l-dlre-4-rdr-v1`)
- The volume is reachable by plain HTTPS. Data sit in `data/<year>/<yyyymm>/<yyyymmdd>/` as one `.zip` per product with a PDS3 `.lbl` and a PDS4 `.xml` label beside it. The first products seen (5 July 2009, product `200907051650_rdr`) are about 17 MB zipped, so a product is about one hour of observations (inferred from the file name and start times, not checked in the label).
- `index/rdrindex.tab` is 72,807,282 bytes at 186 bytes a row (`index/rdrindex.lbl`, sha256 85778d02d024c9a84a02e18029a02f85bbdbfd04f23dc4eef3c853b3a377798b), so about 391,000 products. The index lists file, product id and start and stop time only: **it cannot tell which products see a given site**. Coverage of a site needs the footprint latitude and longitude inside the products.
- The record format (`label/dlre_rdr.fmt`, sha256 31951ce1163e31d2152d38a19e26f8b1159d3e287c1f2a5a5a4abf3d735edb70) carries per detector sample: midpoint time, orbit, channel 1 to 9, detector 1 to 21, calibrated radiance and brightness temperature, footprint centre latitude and east longitude, emission angle, solar zenith and azimuth angle at the footprint centre, local time at the footprint centre, and three quality flags (calibration, geometry, miscellaneous). It gives the Sun's sub-point and the spacecraft position and altitude per sample.

## What a pilot needs, and who decides
1. **One observable and one target.** Candidate matching the existing surface model: the brightness temperature of a patch on the Apollo 11 mare as a function of local time, against the surface layer of [lunar-weather.md](../lunar-weather.md). The patch size and the channel set (infrared channels 6 to 9 are the thermal ones; to be confirmed against the Diviner papers before use) are the owner's choice.
2. **Observation operator, written first.** Footprint size and shape are not a point: the model must be sampled over the footprint at the emission angle and with the channel's band response; slope and local horizon matter at low Sun. None of these exists in the repository yet.
3. **Holdout fixed before fitting.** Split by whole orbits or whole lunations, not by random samples, since neighbouring samples are correlated.
4. **Uncertainty.** Calibration and geometry quality flags decide which records enter; a threshold is a choice recorded before the run. The model's heat capacity and conductance are illustrative (assumptions register), so a fit would calibrate them for one site only and says nothing about the Moon in general.
5. **Size.** Reading every product that might cover a site is large: one lunation is about 700 hourly products, about 12 GB zipped at the 17 MB seen, so the first step is a bounded sample (a few lunations at one season) chosen with the owner, not a full-mission scan.

## Next step (bounded, needs no new decision beyond the target)
Download one product and its labels into a fresh directory, check the footprint columns against the label, and write a small reader and coverage counter for a 1 degree box around the site that reports, per product, how many samples fall inside by local-time bin and emission angle. Run it on a few products spread over one lunation before any further download. Untrusted downloads go in their own empty directory and are read with fixed schemas only.

## Not done
No science data was downloaded; no thermal comparison exists; the channel assignment above is from memory and must be verified against the instrument papers.
