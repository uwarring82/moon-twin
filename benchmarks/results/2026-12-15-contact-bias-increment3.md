# Contact-bias increment 3, I6d: Sun and Earth by one explicit routine (15 December 2026)

Code: `benchmarks/contact-bias-increment3.mjs`, test `benchmarks/contact-bias-increment3.test.mjs` (built by Codex, job moon-1215e-wp2-i6d, codex-high, one call, prompt sha256 0ebec3d0382446d084855762c70b2c3e2243cc05bd709a5a3d665852b795b2f2; checked by the lead moon-twin-lead-1215f, Sonnet 5.5: 6 tests pass, output byte-identical on rerun, no MCP mention in the event log). Output: [2026-12-15-contact-bias-increment3.json](2026-12-15-contact-bias-increment3.json) (sha256 `8ccdd0c2dda910c7f1f215795d161a217e618b84ea00375b6efb17748e1bf839`). Residual = model minus the unchanged linear 30 s reference, in seconds. Mac scratch run, one event, one site.

## Result
| Intervention | c1 | c2 | c3 | c4 | mean | RMS about mean |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| I0 baseline | -2.936 | -3.096 | -2.168 | -2.322 | -2.631 | 0.393 |
| I6d1 Sun explicit only | -4.509 | -4.664 | -3.763 | -3.913 | -4.212 | 0.382 |
| I6d2 Sun and Earth both explicit | -3.050 | -3.208 | -2.294 | -2.445 | -2.749 | 0.388 |

Sun shift against production 0.732 arcsec at the probe epoch (declared limit 0.5 arcsec); Earth shift in I6d2 about 0.68 arcsec at the contacts.

## What this does and does not show
- Observed: using the explicit routine for the Sun alone moves all contacts about 1.6 s earlier (I6d1, mean -4.21 s); using it for both bodies moves them only about 0.12 s earlier (I6d2, mean -2.75 s). The Sun/Earth asymmetry in the production code is therefore not what produces the 2.6 s common offset; about 98 % of the mean-square residual is the common mean in every row.
- The Sun check still fails: the explicit routine differs from the production Sun by 0.73 arcsec (same as increment 2), so the absolute sizes above are limited by that gap. The reading above is about relative size only.
- Inference, not claimed: the 0.73 arcsec gap is probably the difference between the lunar-observer and geocentric velocity in the aberration (the explicit routine uses the observer's velocity). An I6e with a geocentric velocity for the Sun would test it; not declared yet.
- Not a result about the physical cause; no change to the model follows. Scope: one event, one site, related models share ephemeris ancestry.

## Horizons probe Q1/Q2 (UW card a71a run 2026-12-15 17:57, exit 0; one epoch 2025-03-14T06:58:51Z; files with SHA256SUMS in jobs/2026-12-15-moon-twin/horizons-probe/, read-only vectors CENTER=coord@301, REF_SYSTEM=ICRF)
- coord@301 is accepted for VECTORS tables.
- Reference side, LT+S against geometric at the lunar site: Earth direction moves 0.674 arcsec (explicit routine I6c: 0.677); Sun moves 21.27 arcsec; Earth-Sun separation changes by -3.7 arcsec.
- Production Sun correction (geocentric, GeoVector true against false, same epoch): 20.60 arcsec. Horizons is 0.67 arcsec larger.
- Inference (one epoch): the 0.73 arcsec validation gap is the observer-versus-geocentre velocity (Earth plus Moon, about 1 km/s) in the Sun's aberration; Horizons uses the observer's, production the geocentre's. The explicit routine of I6d is the Horizons-like treatment, and I6d2 moves the contacts only about 0.12 s. So, on this evidence, the light-time and aberration treatment is unlikely to account for the 2.6 s offset (similar correction sizes at one epoch do not show that the vectors agree at all four contacts); I6e is probably unnecessary. Not a physical-cause claim; four-epoch check not made.
