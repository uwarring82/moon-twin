# Explorer evidence and access · 13 December 2026

Branch: `feat/visitor-evidence-and-access`. Base: [`62c2a3e`](https://github.com/uwarring82/moon-twin/commit/62c2a3e54eb71926b2a6abd3406429b3031aac7a), after the visitor-guide/recording contribution in PR #15. This increment follows the remaining visitor-access work in [issue #9](https://github.com/uwarring82/moon-twin/issues/9). The scientific roadmap remains in [issue #1](https://github.com/uwarring82/moon-twin/issues/1).

## Observed problem and delivered behavior

A local Chromium check at the base revision, with WebGL contexts unavailable and a 390 × 844 phone viewport, found only the homepage link visible after the explorer failed. The sidebar, site plan and source links remained hidden; the status included a raw graphics exception. This was an observed route failure, not a general accessibility audit.

The explorer now offers a native **Evidence & access** disclosure independently of its renderer. Seven text-labelled classes identify survey-derived terrain, reconstructed hardware, calculated quantities, dated spacecraft observations, illustrative rocks/materials, visitor Sandbox marks and unresolved accuracy. Each links an existing source or limitations page. The selected mode and UTC appear once the scene starts; a failure explicitly removes that live-state claim.

A static fallback provides the 2D site plan, equipment history, model status, sources and an existing terrain reference image. It is available during startup, after module/WebGL failure and with JavaScript disabled. The plan itself still needs JavaScript; the linked guides, transcripts and model-status page do not. Field-guide dialog controls initialize independently of the scene module. Scene-only controls stay unavailable until successful startup. Context loss during or after loading preserves the reading route, and keyboard focus transfers when its previous target becomes hidden.

The new [state-of-the-model page](../model-status.html) is dated to the scientific baseline. Its table separates implemented capability, demonstrated check/comparison and unresolved accuracy/next work. It covers terrain registration, historical hardware, camera poses and deployment attitudes, B001/B002, B008, spacecraft observations and illustrative surface gauges. It links the existing benchmark acceptance-criteria table, and records the global/local coverage boundary and open licence/DOI decisions.

The homepage links the plan and model status. Plain-text heading extraction now preserves the space after “Moon,”. Before the change, Chromium's visual line break and accessible heading name already had correct word boundaries; only `textContent` concatenated them. The README now names the central Eagle reference sample as the local survey's zero. Comments identify the transcript generator's ownership of the homepage recording notices.

## Reproducibility and navigation fixes

- The source catalogue's automatic URL extraction excludes `localhost` and IPv4/IPv6 loopback hosts, including mapped IPv4 addresses. Remote sources and the maintained catalogue survive. At the base revision, exactly five local reproduction URLs were incorrectly counted among 467 sources. Further source counts reflect the added documentation as well as that removal.
- Horizons printed-resolution metadata parses a decimal exponent instead of using floating-point exponentiation. This removes the reported Node/V8 representation dependency at `1e-4`; six format cases protect trailing-zero significance and exponent handling. Source values, physical parameters and retained comparison reports are unchanged. The full suite recommends Node 24, as CI does; the browser harness requires Node 22+.
- The existing publication checker now checks canonical same-site HTTP(S), scheme-relative and `/moon-twin/` links offline, including query strings and HTML fragments. It rejects missing targets, missing fragments, omitted project prefixes and paths escaping the publication root. It parses linked nested HTML for fragments while preserving the explicit root/docs/tours visitor-page scope. It does not recursively crawl archived external pages or test external-service availability.

## Verification

Local runtime: Python 3.12.16 and Node 24.24.0. The Python scientific, observation, metadata and Apollo mapping suites pass **57 tests**; the publication-link suite adds **8** positive/negative cases. All **106 Node tests** pass. Native Apollo mapping reproduces byte-for-byte; retained NOAA/ARTEMIS integrity/replay, transcript generation, original media checks and publication links pass. FAIR exports are regenerated from the final maintained files.

Local Chromium 138 verified desktop/phone model-status layouts, visible focus, native evidence disclosure, deliberate WebGL unavailability, field-guide access, the working 2D plan, blocked scene-module startup, JavaScript-disabled routes, and all three existing transcripts with captions and seeking. Screenshots of the new fallback, evidence menu and status page were inspected. The local browser lacks the graphics libraries for the complete 3D run; the default CI gate still requires the real WebGL checks and additionally tests startup focus transfer and actual context loss during and after initialization. The final pull request's Actions result is the authority for that gate.

Reproduce the ordinary checks with the commands in [the current handoff](../../HANDOFF.md#reproduce-the-checked-state). The focused browser route is:

```sh
node tools/smoke_browser.mjs http://127.0.0.1:8000/ --visitor-only
```

This explicitly reports that 3D is untested. Run without `--visitor-only` for the required full gate. CI serves the archive under `/moon-twin/` and retains screenshots in its `browser-check` artifact.

## Scientific boundary and remaining work

No simulation parameter, physical algorithm, survey input, registered artifact state, retained photographic/ephemeris baseline, film or caption changes. The structured assumptions register is unchanged. Evidence labels describe the existing support, not new measurement accuracy. The source manifest and RO-Crate are regenerated after all prose and implementation changes.

This addresses the remaining explorer legend, non-WebGL route, dated status, local datum and heading items in #9, and closes its demonstrated same-site-link checking gap. It is not a comprehensive assistive-technology or browser audit. In particular, the WebGL scene has no nonvisual spatial equivalent, the 2D plan remains JavaScript-dependent, and the static image is a terrain reference rather than a complete equipment map. External link monitoring and new film exports remain separate possible work.

The next substantive research steps remain independent camera/terrain registration, engineering constraints tied to flight configuration, retained comparison observations with uncertainty, and matched/held-out spacecraft and surface-model tests. [Issues #13](https://github.com/uwarring82/moon-twin/issues/13) and [#14](https://github.com/uwarring82/moon-twin/issues/14) discuss broader cultural and technology observatories; they are not implemented here.

## Integration with the open knowledge-access work

[PR #12](https://github.com/uwarring82/moon-twin/pull/12) is a separate contribution for [issue #11](https://github.com/uwarring82/moon-twin/issues/11). This branch builds on current main and does not incorporate or publish its claims. PR #12 still needs the documented review/re-pin against the merged model guide from PR #15. This increment does not change `docs/model-guide.html`, `docs/terrain.md`, the physical assumptions or retained evidence files.

When combining the branches, preserve both FAIR generator extensions and both browser/publication checks; regenerate generated metadata rather than hand-merging it. In `verify_links`, keep PR #12's knowledge-page `pages.update(...)` immediately after the initial visitor-page collection and before `fragment_pages = dict(pages)`, using the function's local `root`. Retain the heading expectation with a space, and keep the new fallback checks alongside the knowledge-page checks. Review the final complete diff and run the full gate before merge.
