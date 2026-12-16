# Contact-bias increment 2, I6: Earth light-time and aberration (15 December 2026)

Code: `benchmarks/contact-bias-increment2.mjs`, test `benchmarks/contact-bias-increment2.test.mjs` (built by Codex, job moon-1215e-wp2-i6, codex-high, one call; checked by the lead: 5 tests pass, output byte-identical on rerun). Output: [2026-12-15-contact-bias-increment2.json](2026-12-15-contact-bias-increment2.json) (sha256 `1cdce5304d5fdc8cb2b38a85b2bfcfd484aca8e471ac06153d90939a9607155e`). Plan and declaration: [WP2-increment-2-plan.md](../WP2-increment-2-plan.md). Same event, site and unchanged linear 30 s reference as the [frozen diagnostic](2026-12-15-contact-bias-diagnostic.md); I0 reproduces its baseline (-2.936, -3.096, -2.168, -2.322 s). Nothing fitted; the frozen file is unchanged.

## Result (signed residual, model minus reference, seconds; c1 c2 c3 c4, mean)
| Intervention | c1 | c2 | c3 | c4 | mean | RMS about mean |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| I0 baseline | -2.936 | -3.096 | -2.168 | -2.322 | -2.631 | 0.393 |
| I6a Earth light-time only | -45.992 | -44.951 | -48.914 | -47.854 | -46.928 | 1.548 |
| I6b Earth aberration only | +41.582 | +40.221 | +46.042 | +44.673 | +43.129 | 2.330 |
| I6c both | -1.477 | -1.640 | -0.698 | -0.857 | -1.168 | 0.399 |

I6c moves the Earth direction by 0.68 arcsec and the Earth-Sun separation by 0.59 to 0.65 arcsec at the contacts; I6a and I6b move it by about 20.6 and 21.3 arcsec in opposite senses.

## Validation I6v: the check declared in advance FAILED
The explicit routine applied to the Sun differs from the production Sun direction by 0.732 arcsec at all four contacts (declared limit 0.5 arcsec); with aberration off the difference is 20.5 arcsec, so production does apply aberration to the Sun. By the rule written before the run, **I6a to I6c are not interpretable** and the result file says so.

## What this does and does not show
- Not a result about the physical cause, and no change to the model follows.
- Inference, to be tested and not claimed: the 0.73 arcsec validation gap has the size of the 0.68 arcsec I6c Earth shift, and about one second of time at the 0.5 arcsec/s separation rate. Production aberrates the Sun for a geocentric observer (Earth velocity), while the explicit routine uses the lunar observer's velocity (Earth plus Moon, up to about 1 km/s, roughly 3 arcsec). So I6c may be moving the Earth to the lunar observer's frame while the Sun stays in the geocentric one, and the improvement from -2.63 s to -1.17 s in the mean may come from that inconsistency, not from a missing Earth correction.
- The next one-at-a-time step is declared as I6d: the explicit routine applied to **both** Sun and Earth (the only consistent reference-like treatment), judged against I6v at the same time. It needs a new declaration and a new file; nothing is added to this one.
- Approximations (in the JSON): Sun-centred frame, Sun-barycentre velocity 13 m/s and site rotation 4.6 m/s neglected, first-order aberration, no deflection, Earth angular radius unchanged.
