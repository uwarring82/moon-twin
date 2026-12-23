# Yutu-2 rover

Traverse and tracks.

Each claim has a separate human review status. Keep it with the claim when citing it. No match means no matching indexed claim, not that a proposition is false. The index is not live telemetry, an independently validated answer system, or a complete account of the Moon.

Knowledge snapshot: sha256:91cee802279069400581d5a608ce56b3faa4d4319542cc55a4d175e702cdbc34
Default source revision: db265cd6a73c766c51ef8e8aa4eb68419fd29709

## Traverse total as of March 2022

Claim ID: ce4-march-2022-traverse

Independent human review is pending.

Di et al. report that Yutu-2 had traversed 1087.1 m as of 9 March 2022. The LROC estimate of 502 meters is a track-based lower limit through the earlier date of 18 Oct 2020.

Evidence: computed; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Di et al.’s excerpt does not quote an uncertainty for the traverse total.

### Limitations

- The excerpts do not provide a comparison at a shared cutoff date.

### Evidence records

- supports: [data/sites/change-4/evidence/ce4-di-2022-traverse-mapping.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-di-2022-traverse-mapping.json); json-pointer: /excerpts/0/quote.
  SHA-256: cd43859d1bf277d97f81f00d18f0860e7b7ac34b10ea2b63af08104ac8eaca1a
  Excerpt: As of 9 March 2022, the rover Yutu-2 (Jade Rabbit-2) had traversed 1087.1 m
  Citation: Di K, Liu Z, Wan W, Gou S, Yu T, Wang J, et al. (2022). Applications of photogrammetry and remote sensing technologies in Chang’e-4 mission. Int. Arch. Photogramm. Remote Sens. Spatial Inf. Sci. XLIII-B3-2022, 1053.; excerpt locator: Section 2
  Source ce4-di-2022-traverse-mapping: [Applications of photogrammetry and remote sensing technologies in Chang’e-4 mission](https://isprs-archives.copernicus.org/articles/XLIII-B3-2022/1053/2022/isprs-archives-XLIII-B3-2022-1053-2022.pdf)
- qualifies: [data/sites/change-4/evidence/ce4-lroc-2020-rover-tracks.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-lroc-2020-rover-tracks.json); json-pointer: /excerpts/0/quote.
  SHA-256: c05f4eefe1fc3937fdfe63899115d869be31d1537b8509ce7623687569302b02
  Excerpt: Since its landing and through 18 Oct 2020, the rover has traveled 502 meters estimated from the tracks. The rover may have back tracked in some cases so consider this value to be a lower limit.
  Citation: Robinson M. (1 December 2020). LROC post 1168, Yutu-2 tracks and refined lander coordinates, image of 18 October 2020. NASA/GSFC/Arizona State University.; excerpt locator: Body text, traverse paragraph
  Source ce4-lroc-2020-rover-tracks: [LROC featured image 1168 (NAC M1357657468LR)](https://lroc.im-ldi.com/images/1168)

Related claim IDs: ce4-orbital-track-distances, ce4-unresolved-tracks

## Traverse distances estimated from orbital tracks

Claim ID: ce4-orbital-track-distances

Independent human review is pending.

Robinson’s June 2019 LROC post reports 186 meters from the rover tracks. The 2020 LROC product estimates 502 meters through 18 Oct 2020 and treats it as a lower limit because Yutu-2 may have backtracked.

Evidence: computed; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; No numerical error bounds are quoted, and possible backtracking makes the later estimate a lower limit.

### Limitations

- The estimates cover different dates.
- Some track portions are only faintly visible.

### Evidence records

- supports: [data/sites/change-4/evidence/ce4-robinson-2019-lroc-rover-june.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-robinson-2019-lroc-rover-june.json); json-pointer: /excerpts/0/quote.
  SHA-256: 51d1c6f258caf39d643d9cb799c5e239b5adb356b7ec3cfcf3ffcc8107236e1d
  Excerpt: LROC has now imaged the site five times (since the landing) and observed Yutu-2 to have traveled a total of 186 meters (distance measured using the rover tracks).
  Citation: Robinson M. (27 June 2019). LROC post 1109, Yutu-2 traverse and landing site as of 3 June 2019. NASA/GSFC/Arizona State University.; excerpt locator: Body text, paragraph 1
  Source ce4-robinson-2019-lroc-rover-june: [LROC featured image 1109 (NAC M1314237625L)](https://lroc.im-ldi.com/images/1109)
- supports: [data/sites/change-4/evidence/ce4-lroc-2020-rover-tracks.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-lroc-2020-rover-tracks.json); json-pointer: /excerpts/0/quote.
  SHA-256: c05f4eefe1fc3937fdfe63899115d869be31d1537b8509ce7623687569302b02
  Excerpt: Since its landing and through 18 Oct 2020, the rover has traveled 502 meters estimated from the tracks. The rover may have back tracked in some cases so consider this value to be a lower limit.
  Citation: Robinson M. (1 December 2020). LROC post 1168, Yutu-2 tracks and refined lander coordinates, image of 18 October 2020. NASA/GSFC/Arizona State University.; excerpt locator: Body text, traverse paragraph
  Source ce4-lroc-2020-rover-tracks: [LROC featured image 1168 (NAC M1357657468LR)](https://lroc.im-ldi.com/images/1168)
- qualifies: [data/sites/change-4/evidence/ce4-robinson-2019-lroc-rover-june.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-robinson-2019-lroc-rover-june.json); json-pointer: /excerpts/1/quote.
  SHA-256: 51d1c6f258caf39d643d9cb799c5e239b5adb356b7ec3cfcf3ffcc8107236e1d
  Excerpt: If you squint, portions of the rover tracks are visible as a dark path in the images from April, May, and possibly June.
  Citation: Robinson M. (27 June 2019). LROC post 1109, Yutu-2 traverse and landing site as of 3 June 2019. NASA/GSFC/Arizona State University.; excerpt locator: Body text, paragraph 1
  Source ce4-robinson-2019-lroc-rover-june: [LROC featured image 1109 (NAC M1314237625L)](https://lroc.im-ldi.com/images/1109)

Related claim IDs: ce4-march-2022-traverse, ce4-unresolved-tracks
