# Visitor and knowledge access: independent review and integration · 13 December 2026

Branch: [integration/visitor-knowledge-review](https://github.com/uwarring82/moon-twin/tree/integration/visitor-knowledge-review). Scope: review and reconciliation of [PR #16](https://github.com/uwarring82/moon-twin/pull/16) and [PR #12](https://github.com/uwarring82/moon-twin/pull/12), with demonstrated access/provenance defects repaired. The broader scientific and retrieval roadmaps remain in [#1](https://github.com/uwarring82/moon-twin/issues/1) and [#11](https://github.com/uwarring82/moon-twin/issues/11). This is a review branch, not a declaration of merger or deployment.

## Reviewed checkpoints

| Record | Exact revision |
| --- | --- |
| Fetched main, after merged visitor-documentation PR #15 | `62c2a3e54eb71926b2a6abd3406429b3031aac7a` |
| PR #16, visitor evidence and access | `d39361e12ac97f93ca52982985a4004769f399bf` |
| PR #12, current knowledge contribution | `bd533a50abdb8abc56423ed663e254e152fe8aa3` |
| Clean local implementation independently tested here | `c47813046a3d85223ae2f66a3ba6b4e66421d41e` |
| Published implementation with the identical tested tree | `494116bde1343968ffec1fc0da04d910b3363fac` |

The repository instructions, current handoffs, both contributions' dated handoffs, PR bodies, review threads and the related #9/#11 discussions were read before integration. Both PRs were still open; #15 was already merged. The two open PRs had no discussion/review threads at the initial fetch. A later fetch confirmed the same three heads before publication.

Published merge `494116bde1343968ffec1fc0da04d910b3363fac` has main and both original PR heads as its three parents. No original contribution was rebased, squashed or rewritten. Its Git tree `7dae4d2cab2cf05f59a0e531d0109af2a44f2bee` is exactly the clean local implementation tree tested at `c478130`. The shell had no GitHub write credentials, so the connected GitHub interface published the verified Git objects; the fetched remote tree was compared byte-for-byte before this handoff and its regenerated FAIR packaging followed separately.

## Independent review of PR #16

The seven evidence classes correctly separate survey-derived terrain, historical reconstruction, calculations, bounded spacecraft observations, illustrative detail, visitor Sandbox marks and unresolved accuracy. The dated status table is consistent with the retained records: 34 primary sky/eclipse comparisons are model intercomparisons with shared JPL ancestry; B008 remains a conditional same-image diagnostic with missing features and indeterminate physical accuracy. Sampling, software checks and source hashes are not promoted to measurement accuracy.

The original full browser harness passed again locally, including actual WebGL rendering and context loss. Additional browser probes nevertheless demonstrated two focus-handling defects across three cases:

| Reproduction at the reviewed PR head | Observed defect | Integrated behavior |
| --- | --- | --- |
| Pause the scene module, focus the fallback model-status link, then fail the request | Focus moved to the first reading link although the selected link remained usable | Preserve focus on the available reading route |
| Render successfully, focus the masthead Sky control, then invoke `WEBGL_lose_context` | Disabling that control left focus on the document body | Move focus to an available reading route |
| At 390 × 844, open both phone site controls and the evidence menu, then press Escape | Both panels closed and focus moved again to Site controls | Close only the evidence menu and retain focus on its summary |

The failure handler now excludes the fallback's own links from disappearing scene controls and includes the Sky control. The evidence menu consumes the Escape it handles. Regressions cover all three cases and retain the original canvas-focus/startup/context-loss assertions. Context loss while a late model load is paused additionally verifies that an already-available reading link keeps focus and asynchronous import completion cannot restore a false ready state.

Desktop and phone screenshots were inspected for the fallback, evidence disclosure, dated model-status table and rendered equipment. The native disclosure, renderer-independent field guide, static reading links and JavaScript-disabled route remain usable. This is scoped browser verification, not a complete accessibility certification.

## Independent review of PR #12 and the post-#15 pins

The current PR #12 had already completed its post-#15 update. All **21 claims, 55 evidence records and 17 referenced source IDs** were read, including the surrounding source context. Independent extraction checked the JSON pointers, HTML anchor/text excerpts and whole-file SHA-256 values. All 11 evidence files match their bytes at main `62c2a3e` and PR #16 `d39361e`.

In particular, PR #15 corrected `docs/model-guide.html`'s Eagle/history account but left the terrain qualification used by `a11-terrain-sampling` intact. The current guide, artifact registry and Eagle/flag claims agree on complete landed geometry, the remaining descent stage, unknown deployment/pose and the distinction between presence and operation.

The curated claims file is byte-identical to PR #12. **No evidence hash or scientific review revision was advanced.** `reviewed_against` remains `62c2a3e54eb71926b2a6abd3406429b3031aac7a`. The 12 December knowledge handoff and the earlier 13 December visitor handoff remain unchanged as historical records, including their then-pending integration notes.

Explicit applicability, unknown uncertainty, source ancestry and evidence relations remain attached to each claim. Open interval bounds do not become continuing observations. NOAA/ARTEMIS do not become measurements at Eagle. B002's historical 60 s criterion, separate 5 s claims and production check remain distinct; B008 is not independent physical validation. The 18 retrieval question fixtures remain development regressions, not a held-out accuracy estimate.

## Reconciliation and limited repairs

- Both metadata-generator extensions are retained: loopback reproduction URLs stay out of automatic source discovery, while knowledge/evaluation files, media types and derivation records enter the existing inventory/RO-Crate. Generated knowledge citations do not become independent source occurrences.
- `verify_links` adds all knowledge HTML pages using its local `root` immediately after collecting ordinary visitor pages and before copying `fragment_pages`, as the visitor handoff specified. Canonical project links, nested fragments and outgoing knowledge links are checked together. The former regression fixture deliberately put an invalid link in an unscanned knowledge page; it was updated for the combined scope, while archived third-party pages remain outside recursive scanning. Two new cases verify the supplied root and broken outgoing knowledge links.
- The combined browser workflow retains both contributions' assertions, the corrected heading spacing, all six film notices and all existing WebGL/scientific-state checks. New routes connect the fallback/evidence menu and dated status page to the static claim index; generated discovery links lead back to the dated status. The browser follows the knowledge route with WebGL unavailable and with JavaScript disabled.
- Two inherited source-catalogue descriptions were corrected after inspecting the records: `horizons` now names the general ephemeris API and distinguishes VECTORS/TDB use from airless OBSERVER tables under their declared conventions; `a11-touchdown` describes the complete landed vehicle's adopted boundary and separates reported precision from uncertainty. Source IDs, external URLs, raw queries and all pinned excerpts are unchanged. The catalogue is a hashed producer input, not one of the 11 pinned excerpt files.
- The knowledge Markdown generator now ends files with one newline, removing the six whitespace errors reported by `git diff --check`. No claim text was edited to achieve this.

All 26 knowledge resources were regenerated first, then the FAIR exports. No generated conflict was hand-merged. The combined snapshot is `sha256:d8eba0432efb0598c299754a45137c9c23388dbc97f62d38b2ba81a2282ed68f`; it changes because producer/discovery/catalogue bytes changed, not because scientific evidence was replaced. Its 19 input hashes and 25 output hashes match the files; the manifest is the 26th resource.

## Verification performed in this session

Local runtime: Python 3.12.16, Node 24.24.0, Chromium 140.0.7339.0 with SwiftShader WebGL. The checked local implementation was clean at `c478130`; the published equivalent is `494116bde1343968ffec1fc0da04d910b3363fac` with the same tree `7dae4d2cab2cf05f59a0e531d0109af2a44f2bee`.

| Check | Independently observed result |
| --- | --- |
| Original PR #16 Python/Node suites | 65 Python and 106 Node tests passed |
| Original PR #16 full Chromium workflow | Passed locally, including actual WebGL and context loss during/after initialization |
| Integrated Python suites | 92 passed: foundation 13, observations 20, metadata 14, Apollo site 10, knowledge 10, retrieval 15, publication links 10 |
| Integrated Node model/science suites | 106 passed, none failed or skipped |
| Knowledge generation, native Apollo import, observation integrity/replay | Deterministic outputs verified; Apollo import reproduces byte-for-byte; retained NOAA/ARTEMIS checks passed |
| FAIR packaging at implementation checkpoint | 479 source links, 149 input records, 53 assumption entries, 315 RO-Crate files and 39 asset records verified; final handoff adds documentation packaging |
| Transcript/publication/media checks | Original cues, three films, three captions and all six snapshot notices passed; film timing/frame counts unchanged |
| Integrated full Chromium workflow | Passed locally, including all new focus/Escape cases, JavaScript-disabled knowledge navigation, actual context loss during/after initialization and all inherited scene/observation/media regressions |
| Whitespace and browser-script syntax | Passed |

The earlier CI runs for [PR #16](https://github.com/uwarring82/moon-twin/actions/runs/49104272122) and [PR #12](https://github.com/uwarring82/moon-twin/actions/runs/49101328113) are inherited evidence. The #16 job log was inspected, but those results were not substituted for the executions above. The integration review request reports the fresh remote CI result for its published head; the unchanged workflow retains the desktop/phone screenshots in its `browser-check` artifact for seven days.

The local integrated browser log has SHA-256 `a702ba05925ec452862ec65b1eea6b5d9716f43731e95d384eb9f8f44306284d`. Its 77 screenshots include the desktop/phone knowledge entry and flag pages, script-free flag route, fallback, evidence sheet and dated status. These views were visually inspected in this session; the fresh CI artifact provides the reviewable remote captures.

The original local Chromium launcher was incomplete. A locally available Chromium bundle, matching SwiftShader libraries and a usable scratch font configuration enabled the complete final run without repository workarounds or skipped WebGL gates. The phone checks emulate viewport/touch behavior; physical-device Safari, hardware GPU combinations and a comprehensive assistive-technology audit remain untested. The 2D plan still needs JavaScript, and the 3D scene has no complete nonvisual spatial equivalent.

Reproduce the commands in [current HANDOFF.md](../../HANDOFF.md#reproduce-the-checked-state). If maintained generator inputs change, run `python3 -B tools/build_knowledge.py` before `python3 -B tools/build_metadata.py`, then rerun their checks. Serve the repository under `/moon-twin/`, set `CHROME_BIN` to a working Chromium/Chrome binary, and run the complete `node tools/smoke_browser.mjs http://127.0.0.1:8750/moon-twin/` command. `--visitor-only` does not satisfy the full gate.

## Preserved scientific and release boundaries

Git-byte comparisons preserve mission/artifact histories, physical/model manifests, engineering records, environmental captures, terrain/site/validation records, native benchmark fixtures and retained scientific results. Original movies, captions, cues, recording provenance and earlier dated handoffs are unchanged. `docs/assumptions.html`, `docs/model-guide.html`, `docs/terrain.md`, citation identity and the licence/DOI decision documents remain unchanged. The structured assumption content is identical; only its producer and source-catalogue input hashes change.

No simulation parameter, historical event boundary, scientific baseline or physical-validation claim changed. No licence was selected and no DOI was minted or reserved.

## Next substantive task

For #11, reserve a separately adjudicated held-out visitor-question set before changing retrieval: include missing entity/UTC/mode context, questions outside coverage, flag presence versus pose, stale/conflicting versions, observation transport and benchmark ancestry. Define acceptable claim/evidence IDs and abstention outcomes first, then measure evidence recall, applicability mistakes, citation support and handling of unknowns against this fixed lexical baseline. Keep these questions separate from the 18 development fixtures and any later tuning set. Answer generation and fine-tuning should follow measured retrieval failures rather than this integration alone.

The parallel scientific priority remains an additional photographic view/camera constraint with independently annotated check features, preserving B008's existing diagnostic and unquantified physical uncertainty.
