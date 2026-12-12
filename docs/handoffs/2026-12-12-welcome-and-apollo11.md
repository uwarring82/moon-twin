# Welcome page and Apollo 11 guide · 12 December 2026

## Purpose and visitor paths

Following the combined scientific integration, the welcome page needed to explain what Moon Twin represents and give visitors readable access to deeper layers. It now introduces measured terrain, reconstructed history, calculated physics and dated observations, then explains the comparison and revision process. The three mode entries identify Historical replay, Now and Sandbox before a visitor enters the explorer.

Two new HTML guides remain readable on the published website:

- [How Moon Twin works](../model-guide.html): eight anchored chapters with optional technical details, from evidence and terrain to comparisons and reproducibility.
- [Begin at Tranquility Base](../apollo11.html): a first visit, the evidence behind the scene, explicit epoch links, reconstruction limits and proposed next work.

The existing assumptions and reuse pages, the explorer’s Field guide and README link to these guides. Human-facing Markdown references in the edited HTML pages use GitHub’s rendered version; JSON and other native evidence remain labelled as machine-readable records. The narrated films remain available and are labelled as an earlier recorded snapshot.

## Apollo 11 decision

Develop the existing Tranquility Base world as the first coherent site. Its main entry is explicitly `surface.html?mode=replay&time=1969-07-21T18:00:00Z`, after the adopted ascent proxy. This matches the available descent-stage geometry. The guide identifies later survey terrain, synthetic rocks and texture, unknown instrument registration and the missing attached ascent stage. The touchdown link is a historical-state boundary, without a flight-dynamics claim.

No simulation parameters, physical algorithms, retained observations or benchmark results were changed. Benchmark numbers in the guide are explicitly scoped to the 12 December checkpoint: 34 primary comparisons at one site and one eclipse, with shared JPL ancestry and unknown physical uncertainty. Current spacecraft measurements remain environmental context; they do not measure Eagle’s local surface conditions. Thermal text also distinguishes terrain-horizon shadows from rendered lander/rock shadows, which are omitted from heating.

## Verification and publication

`tools/check_publication.py` discovers both new HTML pages and verifies local file and fragment links, as well as existing film streams and captions. `tools/smoke_browser.mjs` now follows the actual home → scientific guide → Apollo guide → home route, checks desktop and mobile layouts and native disclosure controls, and preserves six full-page screenshots when `MOON_SCREENSHOT_DIR` is set. CI retains these with the existing rendered explorer capture. Mobile checks use Chromium touch emulation; they do not claim Safari/iOS coverage.

The existing WebGL history/rewind, Sandbox isolation, dated observations, evidence-export, outage, atlas and scientific regression gates remain in the publication workflow. Generated source and RO-Crate records include the new pages. Use [the current Actions run](https://github.com/uwarring82/moon-twin/actions/workflows/publish.yml) for the outcome of the exact revision under review; inspect the `browser-check` artifact for layout evidence.

## Suggested next reconstruction

1. Import source-backed ascent-stage geometry and connect it to the existing landed/ascent state intervals.
2. Register mission photographs and camera poses to terrain control points, with uncertainty, before placing instruments.
3. Add deployment events and traverses where evidence supports them; preserve unresolved gaps.
4. Reserve photographic views for validation after registration and report geometric/lighting residuals. Thermal calibration requires appropriate observations and its own observation model.

These are proposed additions, not completed features. The broader scientific tasks remain in [issue #1](https://github.com/uwarring82/moon-twin/issues/1) and the [combined integration handoff](2026-12-12-combined-science-integration.md).
