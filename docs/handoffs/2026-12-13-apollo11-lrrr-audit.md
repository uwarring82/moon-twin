# Apollo 11 reflector parameter/source audit · 13 December 2026

Branch: `audit/apollo11-lrrr-parameters` ·
[PR #20](https://github.com/uwarring82/moon-twin/pull/20) ·
[Readable audit](../apollo11-lrrr-parameter-audit.md) ·
[Machine-readable mapping](../../data/engineering/apollo11/lrrr-parameter-audit.json)

One bounded contribution to [issue #1](https://github.com/uwarring82/moon-twin/issues/1).
No geometry revision, new photographic fit, new photograph selection or retrieval
optimization is included. This contribution must receive independent review;
its author has not merged it.

## Starting state and preservation

Fetched current main at `be648fe9fa72bb01c9065d66f7423862c3d6f997`, matching the
supplied checkpoint. PR #19 was the only open PR, unmerged at
`81f49449ac2478a1c03800685a16bb8ab7da838d`. Read its sealed-sample handoff from
that branch without changing it. Read root instructions/HANDOFF, the engineering
and photographic handoffs, issue #1 and relevant PR discussion/status. Main had
not advanced when this audit branch was published.

The production constructor/manifest, engineering register, validation plan,
assumptions, B008 protocol, annotations, fixtures and retained results are
unchanged. No simulation parameter or principle is introduced or altered, so
the assumptions register is not amended. The original lexical retriever,
index/manifest, all 18 development fixtures and frozen retrieval-v1 materials
are byte-for-byte unchanged. No corpus regeneration was used to include this
audit. Agent development reviews are not human adjudication.

## Added record and findings

The mapping audits ten quantities: panel outline, thickness, array count,
aperture pitch, edge margins, optical-face diameter, holder/aperture surround,
entrance plane, panel perimeter trim and physical cavity/recess. Each records
the present expression/value, implementation selector, measurement boundary,
existing evidence references, units/conversions, status and explicit unknowns.
Source review records resolve editions, scan identity, applicability and exact
page/figure/table locations through the existing catalogue rather than creating
another source register.

Three freshly downloaded primary scans match the existing hashes and sizes:
EASEP-MT-01 (25 April 1969), McCullough in NASA SP-282 (1971, pp.171–175), and
NASA SP-214 (1969, ch.7). Relevant scanned table, assembly, mount and flight-unit
pages were rendered and visually inspected. The manual's existing catalogue
also leads to an LPI download; its bytes match the registered USRA scan exactly.
Scans remain external and are not redistributed. The two existing ILRS/JPL
production attributions were reread for nominal dimensions/count.

The main findings are:

- The actual constructor creates a 460 × 460 × 30 mm solid box, a 460/11 mm
  display pitch, closed shallow holders and flat 38 mm discs 4.3 mm above the
  box top. The sources describe a webbed panel and recessed optical elements.
- Table 3-1's pallet and gross array dimensions, the 18-inch-square starting
  stock, approximate web depth and 3.5-inch web spacing have distinct boundaries.
  None establishes a finished panel box, centre pitch or edge margin.
- The full cavity contains the optic and supports. The nominal half-diameter
  description is a front optical-recess relation, not total bore depth or an
  exact visible-rim datum. No absolute cavity-depth value is adopted.
- B008 extracts actual optical-disc origins, while its source annotations
  estimate visible upper rim/ellipse centres. These need not correspond. Body
  top and perimeter-trim top also differ.
- B008 retains Y only as metadata and drops it before the homography. Its
  normalized/projective operator cannot establish absolute size, attitude,
  cavity depth or a unique physical cause of the residuals. The internal control
  can absorb some layout discrepancy; additional photographs may share ancestry.

Finished dimensions, pitch, margins, cavity-mouth/retainer dimensions, optical
plane datums and tolerances remain unknown. Exact unit conversions supply no
uncertainty bounds. Implementation decimals and Float32 roundoff are not extra
physical precision.

## Verification and publication identities

| Checkpoint | Exact reference |
| --- | --- |
| Reviewed main / audit baseline | `be648fe9fa72bb01c9065d66f7423862c3d6f997` |
| Retrieval-v1 immutable freeze | `ae96b190250e991e8b754f12482ceffafae3254e` |
| Published source head | `fa384caa508d3d4ba732aa40440a707918dd76af` |
| Checked source tree | `d7a604d57edc38d988b6bdb76293259d09140c7e` |
| Full source CI | [49134356841](https://github.com/uwarring82/moon-twin/actions/runs/49134356841), passed |
| Source CI test merge | `d5af95c32f5f15a01e3854bb6694991ebf2f736a` (same tree as source head) |
| Final-head verification | [Publication verification record](https://github.com/uwarring82/moon-twin/pull/20#issuecomment-7676009715) |

Local verification passed **117 Python tests and 110 Node tests, zero Node
skips**, frozen retrieval-result reproduction, deterministic knowledge/FAIR
checks, source checks and transcript/media/publication checks. All four new
audit tests ran. They validate source/locator/scan identity, original units and
conversions, explicit unknowns, and actual constructor/extractor correspondence
for all 100 origins. Mutation cases reject broken references, conversion drift
and numerical replacement of unknown quantities. The 1e-8 correspondence
tolerance covers numerical storage only, not physical accuracy.

Direct Git comparison found **140 protected files** unchanged against reviewed
main. A separate exact-byte check against the freeze covered its **9 declared
inputs/evaluator files and 31 lexical/index/development files**. No large
diagnostics JSON was loaded into the development context.

Full CI supplies the complete Chromium/WebGL check as well as the local gates.
The verification record above reports observed completion and exact source/final
head and test-merge identities. It supplies the later documentation commit's
fresh CI rather than putting an impossible self-referential commit hash into
this file. PR verification does not deploy Pages. No new local browser/device
review is claimed.

Publication uses the connected GitHub API, with every uploaded blob and complete
tree checked against local Git object IDs; fetching verifies identical content
and preserved parent history. The final documentation checkpoint adds this
handoff and its root link, clarifies front recess versus full mounting bore in
the readable audit, and regenerates metadata. The mapping and checker retain
their source-checkpoint bytes.

For a future geometry change, the new checker explicitly skips only its live
correspondence test if the audited constructor/manifest/extractor/B008 hashes
differ; source-integrity checks still run. Retain this historical audit and add
a separate revision. This check is not a permanent ban on model development.
There was no such skip in this contribution.

```sh
node --test tools/check_lrrr_audit.mjs
node --test tools/check_engineering.mjs tools/check_equipment.mjs tools/check_photographic.mjs
python3 -B tools/build_knowledge.py --check
python3 -B tools/check_retrieval_evaluation.py
python3 -B tools/evaluate_retrieval.py --check
python3 -B tools/build_metadata.py --check
python3 -B tools/check_fair.py
git diff --check
```

## Next hypothesis and stopping point

The one recorded later hypothesis is that a recessed optical face and separately
defined visible cavity/retainer mouth require different observable points from
today's raised optical-disc origins when predicting upper-rim appearance.
Testing needs flight-applicable dimensioned sections and datums, source-only
human surface identification with repeatability/occlusion records, and a
prospectively declared 3D operator and camera/scan evidence with ancestry assessed.
No geometry or comparison is executed here; B008's height-insensitive operator
cannot test a recess change by itself.

Stop at independent review of PR #20. Leave PR #19 for its separate review and
keep #1 and #11's unresolved objectives open. Do not proceed to fitting, broader
reconstruction, fresh visitor questions or retrieval optimization from this
checkpoint.
