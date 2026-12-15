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
