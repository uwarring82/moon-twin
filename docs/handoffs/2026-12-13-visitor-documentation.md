# Visitor guides and recording snapshots · 13 December 2026

## Scope and review base

This patch addresses the current-guide and film-entry corrections in [issue #9](https://github.com/uwarring82/moon-twin/issues/9). It was prepared on `docs/issue-9-visitor-guides` against [main at 55cc6bd](https://github.com/uwarring82/moon-twin/tree/55cc6bd5ede11da485a342bd448b8404339ded14). It changes visitor documentation, generated notices and regression checks. Simulation parameters, geometry, historical state boundaries and retained scientific results are unchanged.

## Current reconstruction

The homepage, scientific guide, Apollo 11 guide, README and current handoff agree that the complete NASA lunar-module model is available during the landed interval. The descent derivative remains after the adopted ascent-ignition proxy. The default 21 July 1969, 18:00 UTC entry selects the after-ascent state; it is not a restriction imposed by missing ascent-stage geometry.

The guides distinguish mapped TV camera, reflector, seismometer and flag locations from independently validated registration. Display poses, terrain seating and detailed vehicle configuration remain approximate. Exact deployment times within the EVA, positional covariance and the flag’s later pose remain unresolved. The flag is still recorded as left behind, and PSEP cessation of response remains separate from physical presence. Historical handoffs remain unchanged and the current handoff identifies them as dated checkpoints.

The explorer’s initial reference-status message now describes loading. Its previous claim that equipment geometry was not reconstructed could remain visible when startup failed; the runtime geometry and state-selection behavior are unchanged.

Evidence: [Eagle model manifest](../../data/models/eagle/manifest.json), [equipment manifest](../../data/models/apollo11-equipment/manifest.json), [artifact states](../../data/missions/artifacts.json), [registration limits](../apollo11-site.html#registration), [scientific guide](../model-guide.html#history).

## Recording provenance

All three homepage players and all three generated transcript players now carry a visible, adjacent **Earlier model snapshot** notice associated through `aria-describedby`. Each notice identifies edition 1.0, dated 11 December 2026, and the original publication archive. Transcript notices describe material differences from the current reconstruction, link current guides, and separate simulated UTC and elapsed film time from edition and capture provenance.

The new [recordings.json](../../tours/recordings.json) retains publication revision `0b936b37e4d4e24644807c0960e7271e587e02b4`, the original cue-sheet hash and MP4/VTT hashes. The publication commit contains the originals and dated review records; it does not prove the rendering checkout. Neither retained production/review records nor media tags specify the exact recording time or rendering source revision. Both fields therefore remain explicitly `null`, with a reason.

The original films, captions, cue data, narration, simulated UTC and dated reviews are unchanged. In particular, first-steps shows the lower stage at a simulated time after ascent; that view is historically appropriate. The current model additionally offers the complete landed vehicle, mapped equipment, flag-state handling and explicit Sandbox isolation for visitor marks. Film gauges remain illustrative.

[build_transcripts.py](../../tours/build_transcripts.py) generates the three transcript pages, the framing of the annotated script and delimited homepage notice blocks. Its `--check` mode rejects stale output. The original narration and cue sheet remain separate from the new recording record. [Production guidance](../../tours/production.md) distinguishes investigation of the archived edition from creating a new recording with the current renderer.

## Regression coverage and reproduction

The existing [publication checker](../../tools/check_publication.py) now verifies original cue, movie and caption hashes, agreement with the retained final-frame review, the six player-specific notices, traceable publication identity, explicitly missing capture provenance and current-guide statements with uncertainty caveats. Its original stream, duration, frame-count, caption and relative-link/fragment checks remain in place.

The existing [browser smoke check](../../tools/smoke_browser.mjs) now visits all three transcripts at desktop and mobile widths, checks visible adjacent notices and associated descriptions, loads English captions, seeks through narration links, checks active caption text and follows the current-model guide links. Existing reconstruction and observation-mode checks remain in the same CI entry point.

Run the existing verification workflow from the repository root:

```sh
python3 -B tools/check.py
python3 -B tools/check_observations.py
python3 -B tools/check_metadata.py
python3 -B tools/import_apollo11_site.py --check
python3 -B tools/check_apollo11_site.py
python3 -B tools/fetch_observations.py --check
node --test tools/check_*.mjs
python3 -B tools/check_fair.py
python3 -B tours/build_transcripts.py --check
python3 -B tools/check_publication.py
```

Serve the checkout under `/moon-twin/` and run `node tools/smoke_browser.mjs http://127.0.0.1:8750/moon-twin/`, with `CHROME_BIN` pointing to an installed Chromium/Chrome. Keep the server and browser in the same network environment. `MOON_SCREENSHOT_DIR` retains the rendered pages for review.

For focused publication verification, append `--visitor-only`. This runs the homepage, scientific/Apollo guides and the same three-transcript helper used by the full check. It explicitly reports that WebGL/3D was not exercised; the default invocation and CI continue to run the full suite.

### Recorded verification

Local verification on 13 December 2026 used Python 3.12.16 and Node 24.24.0.

| Check | Result |
| --- | --- |
| JavaScript model and scientific regressions | 105 passed, none failed or skipped |
| Python foundation, observation, metadata and Apollo site checks | 13 + 20 + 12 + 10 = 55 passed |
| Apollo site import | Byte-for-byte reproduction passed |
| Observation capture/replay check | Retained NOAA evidence and deterministic ARTEMIS replay passed |
| Transcript generation and publication checks | Passed; all six notices, original cue/MP4/VTT hashes, internal links/fragments, stream timing and caption alignment verified |
| Focused browser run (`--visitor-only`) | Passed with Chromium 138.0.7204.0 under `/moon-twin/`; homepage, scientific/Apollo guides and all three transcripts at 1,280 and 390 CSS pixels; all six adjacent notices and associated descriptions, completed seeking, active English captions and current-guide backlinks |
| Generated metadata and FAIR checks | Deterministic exports, schemas, file hashes, source references and retained asset provenance passed |
| Preserved films | 30/100/300 s; 720/2,400/7,200 frames; 3/6/15 narrated shots |
| Negative regression probes | Removed notice association, wrong recording identity, reintroduced missing-ascent statement and changed movie checksum were all rejected |

Independent review found no blocking scientific or recording-provenance defect. The full browser run passed the homepage and guide layouts, then stopped at the existing explorer initialization check: the available Chromium 138.0.7204.0 headless runtime reported `Error creating WebGL context`, and a direct probe confirmed WebGL 2 was unavailable. This is a local verification limitation; it is not a successful full smoke run. The default CI command retains all WebGL/state checks.

## Remaining work in issue #9

This patch does not close the whole issue. Explorer evidence controls, unsupported-WebGL access, broader navigation/accessibility auditing, the broader model-status/expansion view and the remaining small presentation checks are separate work. The original downloadable MP4s have no new in-frame snapshot card. A future revised or annotated export must retain a visible edition/model identifier, a distinct derivative filename and provenance, and the original media and review records. Current recording warnings do not retroactively establish missing capture provenance or physical accuracy.
