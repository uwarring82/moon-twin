# Chang'e 4 limits

Disagreements, missing data and what is not known.

Each claim has a separate human review status. Keep it with the claim when citing it. No match means no matching indexed claim, not that a proposition is false. The index is not live telemetry, an independently validated answer system, or a complete account of the Moon.

Knowledge snapshot: sha256:0d7de915a99474ede3cdabcb1d6b7d3f115dc53eec2f097c7e802f19896abf92
Default source revision: db265cd6a73c766c51ef8e8aa4eb68419fd29709

## Shallow and deep radar results have different limits

Claim ID: ce4-radar-depth-limits

Independent human review is pending.

Li et al. report no detectable signal below 40 m in their shallow analysis, leaving the properties at the base of the ejecta undetermined; they infer that the upper contact of the mare basal layer is deeper than 40 m. Lai et al. report that CH-1 can reach up to ~330 m but that its top section is saturated by coupling with metal in the rover.

Evidence: observation; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The shallow analysis does not give an exact basal-contact depth, and the deep analysis quotes an approximate maximum penetration.

### Limitations

- The shallow non-detection does not describe the reach of CH-1.
- The excerpts do not provide primary radar traces for independent comparison.

### Evidence records

- supports: [data/sites/change-4/evidence/ce4-li-2020-lpr-layering.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-li-2020-lpr-layering.json); json-pointer: /excerpts/4/quote.
  SHA-256: 09f70f3d29f523eae53e9bf98c2c689bc9cec4013b0515e0fca32f14cac5b854
  Excerpt: Last, the lack of a detectable radar signal below 40 m does not allow us to make any definite conclusion about the properties of the materials at the base of the ejecta, although we can speculate that the granular materials extend beneath such a depth; accordingly, the upper contact of the mare basal layer must be deeper than 40 m.
  Citation: Li C, Su Y, Pettinelli E, Xing S, Ding C, Liu J, et al. (2020). The Moon’s farside shallow subsurface structure unveiled by Chang’E-4 Lunar Penetrating Radar. Science Advances 6, eaay6898.; excerpt locator: Discussion
  Source ce4-li-2020-lpr-layering: [The Moon’s farside shallow subsurface structure unveiled by Chang’E-4 Lunar Penetrating Radar](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC7043921/fullTextXML)
- supports: [data/sites/change-4/evidence/ce4-lai-2020-lpr-deep.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-lai-2020-lpr-deep.json); json-pointer: /excerpts/2/quote.
  SHA-256: 4ca78947b902ca955235bcb4276526aca802e43d7fffc378ee479f208c179d50
  Excerpt: The penetrating depth of LPR CH-1 can reach up to ~330 m (Supplementary Note 2 and Supplementary Fig. 2), although the top section of the radar signals becomes saturated due to the strong coupling effects from the electromagnetic interaction with the metal in the rover.
  Citation: Lai J, Xu Y, Bugiolacchi R, Meng X, Xiao L, et al. (2020). First look by the Yutu-2 rover at the deep subsurface structure at the lunar farside. Nature Communications 11, 3426.; excerpt locator: Results, lunar-penetrating radar
  Source ce4-lai-2020-lpr-deep: [First look by the Yutu-2 rover at the deep subsurface structure at the lunar farside](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC7347897/fullTextXML)
- qualifies: [data/sites/change-4/evidence/ce4-li-2020-lpr-layering.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-li-2020-lpr-layering.json); json-pointer: /excerpts/1/quote.
  SHA-256: 09f70f3d29f523eae53e9bf98c2c689bc9cec4013b0515e0fca32f14cac5b854
  Excerpt: Given the lack of any other information, we assumed that this velocity does not appreciably change with depth and that it does not vary across the entire radar section.
  Citation: Li C, Su Y, Pettinelli E, Xing S, Ding C, Liu J, et al. (2020). The Moon’s farside shallow subsurface structure unveiled by Chang’E-4 Lunar Penetrating Radar. Science Advances 6, eaay6898.; excerpt locator: Results, velocity analysis
  Source ce4-li-2020-lpr-layering: [The Moon’s farside shallow subsurface structure unveiled by Chang’E-4 Lunar Penetrating Radar](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC7043921/fullTextXML)

Related claim IDs: ce4-shallow-radar-units, ce4-deep-radar-reflectors, ce4-radar-loss-tangent

## Cross-product registration is not established

Claim ID: ce4-registration-limit

Independent human review is pending.

Liu et al. report deviations of 226 m in latitude and 348 m in longitude, totaling 415 m, between two sets of terrain data on the lunar farside. These offsets are distinct from Liu et al.’s horizontal and vertical RMS errors of 0.7 m (1δ) and 1.0 m (1δ) and LROC’s refined position uncertainty of 13 meters (95% confidence interval). The excerpts do not establish a registration transformation between the published lander solutions.

Evidence: computed; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The terrain-data offsets and the quoted position uncertainties describe different quantities.

### Limitations

- The excerpts do not supply primary registration control data or a transformation.

### Evidence records

- supports: [data/sites/change-4/evidence/ce4-liu-2019-landing-position.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-liu-2019-landing-position.json); json-pointer: /excerpts/1/quote.
  SHA-256: 31fc5b803ee25f2645c3efd4aaf9a2d257593dfabba44b8b9bacec0f2d8d41c4
  Excerpt: our results show a 226 m deviation along the latitude direction and a 348 m deviation along the longitude direction. The total positional deviation is 415 m, which reflects the deviation of the two sets of terrain data on the lunar farside
  Citation: Liu J, Ren X, Yan W, Li C, Zhang H, Jia Y, et al. (2019). Descent trajectory reconstruction and landing site positioning of Chang’E-4 on the lunar farside. Nature Communications 10, 4229.; excerpt locator: Results, landing site information (comparison with LRO terrain data)
  Source ce4-liu-2019-landing-position: [Descent trajectory reconstruction and landing site positioning of Chang’E-4 on the lunar farside](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC6760200/fullTextXML)
- qualifies: [data/sites/change-4/evidence/ce4-liu-2019-landing-position.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-liu-2019-landing-position.json); json-pointer: /excerpts/2/quote.
  SHA-256: 31fc5b803ee25f2645c3efd4aaf9a2d257593dfabba44b8b9bacec0f2d8d41c4
  Excerpt: The horizontal and the vertical RMS errors of the landing site are 0.7 m (1δ) and 1.0 m (1δ) respectively (see the Methods section for details).
  Citation: Liu J, Ren X, Yan W, Li C, Zhang H, Jia Y, et al. (2019). Descent trajectory reconstruction and landing site positioning of Chang’E-4 on the lunar farside. Nature Communications 10, 4229.; excerpt locator: Discussion
  Source ce4-liu-2019-landing-position: [Descent trajectory reconstruction and landing site positioning of Chang’E-4 on the lunar farside](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC6760200/fullTextXML)
- qualifies: [data/sites/change-4/evidence/ce4-lroc-2020-rover-tracks.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-lroc-2020-rover-tracks.json); json-pointer: /excerpts/1/quote.
  SHA-256: c05f4eefe1fc3937fdfe63899115d869be31d1537b8509ce7623687569302b02
  Excerpt: With more observations in hand, the LROC team refined the lander coordinates to be 45.4562°S, 177.5885 °E, with an uncertainty of 13 meters (95% confidence interval).
  Citation: Robinson M. (1 December 2020). LROC post 1168, Yutu-2 tracks and refined lander coordinates, image of 18 October 2020. NASA/GSFC/Arizona State University.; excerpt locator: Body text, traverse paragraph
  Source ce4-lroc-2020-rover-tracks: [LROC featured image 1168 (NAC M1357657468LR)](https://lroc.im-ldi.com/images/1168)

Related claim IDs: ce4-lander-coordinates

## A complete track history is not resolved

Claim ID: ce4-unresolved-tracks

Independent human review is pending.

Robinson describes only portions of a dark track path visible in April, May, and possibly June imagery; the 2020 LROC product notes possible backtracking and treats its 502 meters estimate through 18 Oct 2020 as a lower limit. The excerpts do not resolve the complete track history or provide the primary track imagery or a segment-by-segment trace.

Evidence: observation; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Visibility in June is described as possible, and the extent of any backtracking is not given.

### Limitations

- The excerpts do not allow a segment-by-segment reconstruction.

### Evidence records

- supports: [data/sites/change-4/evidence/ce4-robinson-2019-lroc-rover-june.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-robinson-2019-lroc-rover-june.json); json-pointer: /excerpts/1/quote.
  SHA-256: 51d1c6f258caf39d643d9cb799c5e239b5adb356b7ec3cfcf3ffcc8107236e1d
  Excerpt: If you squint, portions of the rover tracks are visible as a dark path in the images from April, May, and possibly June.
  Citation: Robinson M. (27 June 2019). LROC post 1109, Yutu-2 traverse and landing site as of 3 June 2019. NASA/GSFC/Arizona State University.; excerpt locator: Body text, paragraph 1
  Source ce4-robinson-2019-lroc-rover-june: [LROC featured image 1109 (NAC M1314237625L)](https://lroc.im-ldi.com/images/1109)
- supports: [data/sites/change-4/evidence/ce4-lroc-2020-rover-tracks.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-lroc-2020-rover-tracks.json); json-pointer: /excerpts/0/quote.
  SHA-256: c05f4eefe1fc3937fdfe63899115d869be31d1537b8509ce7623687569302b02
  Excerpt: Since its landing and through 18 Oct 2020, the rover has traveled 502 meters estimated from the tracks. The rover may have back tracked in some cases so consider this value to be a lower limit.
  Citation: Robinson M. (1 December 2020). LROC post 1168, Yutu-2 tracks and refined lander coordinates, image of 18 October 2020. NASA/GSFC/Arizona State University.; excerpt locator: Body text, traverse paragraph
  Source ce4-lroc-2020-rover-tracks: [LROC featured image 1168 (NAC M1357657468LR)](https://lroc.im-ldi.com/images/1168)

Related claim IDs: ce4-orbital-track-distances, ce4-march-2022-traverse
