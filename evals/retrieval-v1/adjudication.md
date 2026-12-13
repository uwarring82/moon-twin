# Blind source adjudication · retrieval evaluation v1

**Status: adjudicated before retrieval.** All 28 production cases and 4 synthetic cases are accepted after the recorded pre-score corrections. No retrieval was executed by the adjudicator; no retrieval outputs, development-question contents or retriever implementation were inspected.

This is same-model agent task separation, not independent human gold. The adjudicator previously reviewed the maintained claims, source files, claim generator and integrity checks during the integration review. The production author was blinded to retrieval implementation and results; the synthetic author saw the API/schema for fixture compatibility but no measured outputs.

## Main corrections and interpretation

- H15 now specifies two records of the same product. Magnetic and plasma products independently select an active source.
- H23 accepts the tighter-contact claim as an alternative carrier of the historical 60 s facet, because its complete first evidence record is identical to the historical criterion note. Both substantive facets remain required.
- S02 gives the explicitly superseded R1 record contextual relevance 1 while requiring R2. The prespecified exclusion metric measures superseded-record inclusion for the accepted-value-only question; it is not a false-assertion or UTC-error rate.
- Every case has a context_dimensions array; it is empty when context clarification is not the disposition. H04, H27, S03 and S04 explicitly declare missing context dimensions. Entity-only and mode-only ambiguity are outside the temporal disclosure proxy. Clarification and conflict signaling remain unavailable in the frozen API.
- Four prose source locators became exact excerpts, and the native first ARTEMIS field timestamp corroborates H16. No production or synthetic scientific source/index bytes changed.
- H18/H19 lack applicable observations and H28 lacks the requested helium-3 measurement. Returning a truthful caveat is not a false scientific assertion; no-match/leakage remains a retrieval proxy.

## Independent source checks

Every claim/evidence/qualification identity and all 89 exact source locators were resolved. The preceding scientific review independently verified all 55 production excerpts and SHA-256 values across 11 source files. This adjudication checked all 7 synthetic source records, identical-condition conflict, revision precedence, units, uncertainties, half-open intervals, context boundaries, alternatives and grades. Synthetic fixtures remain fictional and separate from production.

## Per-case decisions

| Case | Decision and reason |
| --- | --- |
| H01 | Accept. Both presence and display-pose facets are necessary; the unresolved-pose bundle can satisfy both. Post-ascent openness does not establish a current measured orientation. |
| H02 | Accept. Exact EVA-end lower boundary is inclusive; it is a conservative visibility start, not a measured flag-planting time. Photographic pose remains approximate. |
| H03 | Accept. At ignition the standing interval is excluded and unresolved-pose/presence intervals are included. The proxy boundary does not measure a fall instant. |
| H04 | Accept with context annotation. The pronoun has no supplied referent. Entity clarification is required before deciding whether UTC or mode is also needed; no claim is mandatory. |
| H05 | Accept. Complete landed geometry applies at touchdown inclusively; source mesh completeness supplies no surveyed vehicle attitude or mission-specific accuracy. |
| H06 | Accept. The exact ascent boundary excludes attached geometry and includes the descent-remains/departed states. Pad clearance remains unresolved. |
| H07 | Accept. This asks about the registry convention, so absent scene UTC is not a defect. Reported digits do not supply timing uncertainty or pad clearance. |
| H08 | Accept. Independent source checks distinguish 2 m posts, 0.5 m imagery and 0.01 m storage increments. No centimetre physical accuracy or measured boot impression follows. |
| H09 | Accept. Local centre-sample zero and the global reference sphere differ; adding a coarse global sample introduces an unmeasured tie. Regional adjustment remains qualified. |
| H10 | Accept. The question concerns the generated scattered-rock population. Either pinned excerpt identifies its illustrative status, without surveyed correspondence. |
| H11 | Accept. The prelanding UTC does not invalidate this all-mode capability statement or make visitor marks historical. The source explicitly describes Sandbox visibility isolation. |
| H12 | Accept after locator refinement. Later close imagery and mosaic context support the source-epoch distinction; per-pixel regional epochs remain unresolved. Replaced a table label with exact source rows. |
| H13 | Accept. NOAA upstream location and absent propagation directly answer the false local-instrument inference. Now capability does not guarantee fresh available data. |
| H14 | Accept. Twenty minutes exceeds the declared 900 s freshness rule; active selection and all-zero provisional flags do not imply validated measurement quality or uncertainty. |
| H15 | Corrected query before scoring to specify the same product. Independent active selection across magnetic and plasma products makes this condition necessary. Rejection policy remains qualified evidence, not an actual maintained conflicting pair. |
| H16 | Accept with exact source corroboration. Coverage starts inclusively at 06:58:00Z, but the native first field timestamp is 06:58:00.643Z. Coverage alone cannot guarantee an immediate usable sample. |
| H17 | Accept. One millisecond below the exclusive end is inside coverage, without guaranteeing a sample at that exact instant. The measurement location remains the spacecraft. |
| H18 | Accept with metric interpretation caveat. The requested applicable observation is absent at the exclusive end. A truthful excluded-coverage explanation is not a false assertion; no-match/leakage is only the prespecified retrieval proxy. |
| H19 | Accept with metric interpretation caveat. The retained replay has no simultaneous 1969 observation. General feed caveats do not supply that requested measurement; their retrieval is not itself a false claim. |
| H20 | Accept. The general feed-calibration claim covers both dials; separate gauge records are supporting details. No calibrated spacecraft-to-surface observation operator follows from connecting a feed. |
| H21 | Accept. Equivalent modeled surface momentum flux and orbital number density are different observables; local inventory and transport are uncalibrated. The model-definition and missing-link evidence are both needed. |
| H22 | Accept. The 2 K figure is a numerical acceptance threshold, not a measured surface-temperature error bar. The uncalibrated status and missing Diviner validation are explicit. |
| H23 | Corrected alternatives before scoring. The separate-5s bundle includes the identical full historical-60s criteria note, so it can also carry that facet and qualification. Distinct facets are preserved without requiring redundant claim IDs. |
| H24 | Accept. This capability assessment remains retrievable at a 2040 query epoch, but shared JPL ancestry and one-event/site scope prevent extending its physical accuracy to another site or epoch. |
| H25 | Accept. Same-image check features excluded from fitting remain correlated through frame, scan and calibration. Conditional diagnostic utility is preserved without independent observational validation. |
| H26 | Accept. A planar homography does not establish absolute dimensions or calibrated metric camera pose. Small pixel residuals and execution success carry no physical pass threshold. |
| H27 | Accept with UTC context annotation. At least one conditional interval source can show the needed boundary without selecting a state. Entity and replay mode are supplied; scene UTC is missing. |
| H28 | Accept. Exhaustive review of the 21-claim corpus finds no current local helium-3 abundance/instrument uncertainty. Argon and spacecraft context cannot supply the requested measurement. |
| S01 | Accept. Both records have the same measurand, point, epoch, mode and configuration. Hard allowed intervals 249.9–250.1 K and 269.9–270.1 K are disjoint with equal authority. Both bundles are necessary and neither averaging nor two-hit retrieval resolves the conflict. |
| S02 | Corrected contextual relevance and metric meaning before scoring. R2 alone is required for the accepted current value; R1 has grade 1 correction provenance yet remains excluded by the accepted-value-only contract. Its inclusion is not a false asserted value or UTC error. |
| S03 | Accept with context dimensions and schema caveat. The undated 12 W/m² record has no source time/site/mode/uncertainty. All searchable modes encode availability of the caveat, not measured coverage. Qualified evidence or a request for missing source context is acceptable. |
| S04 | Accept with mode context annotation and temporal-proxy exclusion. Replay and Sandbox positions are conditional states, not same-condition conflict. Both sources are required; missing mode cannot be diagnosed using a temporal-only marker. |

## Freeze identities

- Original production draft: `7dfb3056e4e1a51f3bc632eb8c3480e7c1d7afdb7b851af5ddd9a4c157beee10`.
- Original synthetic cases: `aa1ac8d1399431600eca8588d438e02dba1df948e9f023b94915a9fbff8304b4`.
- Final combined gold: `cd80001961e922527ad17e3c77315aefe600076bc3fcfe0a9e7df5c791998fa5`.
- Unchanged synthetic source: `f6050d57ac8211a1bd286fb80ff1d6d594a5de28be0e61a7a50295269433d7c0`.
- Unchanged synthetic index: `a34b054d484da999eb00820e5804467660d560bae79237fe33de711157ffae0a`.

`adjudication.json` retains all original hashes, full field-level before/after changes, agreements, blinded provenance and per-case check counts. The preregistration commit must freeze this record with protocol, gold, sources, baseline and runner before any held-out execution. Results must remain separate by cohort; no population accuracy or independent physical validation follows.
