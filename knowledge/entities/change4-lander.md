# Chang'e 4 lander

Landing position and descent.

Each claim has a separate human review status. Keep it with the claim when citing it. No match means no matching indexed claim, not that a proposition is false. The index is not live telemetry, an independently validated answer system, or a complete account of the Moon.

Knowledge snapshot: sha256:91cee802279069400581d5a608ce56b3faa4d4319542cc55a4d175e702cdbc34
Default source revision: db265cd6a73c766c51ef8e8aa4eb68419fd29709

## Hover and southwest descent maneuver

Claim ID: ce4-descent-hover

Independent human review is pending.

Liu et al. reconstruct a hover for ~13 s at 99 m above the lunar surface, followed by movement of 12 m to the southwest across a crater with a diameter of 25 m. The altitude decreased to 30 m and the velocity changed to ~1.5 m/s.

Evidence: historical-reconstruction; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The hover duration and velocity are quoted as approximate, and the excerpt gives no maneuver-specific error bounds.

### Limitations

- The excerpt describes only part of the descent trajectory.

### Evidence records

- supports: [data/sites/change-4/evidence/ce4-liu-2019-landing-position.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-liu-2019-landing-position.json); json-pointer: /excerpts/4/quote.
  SHA-256: 31fc5b803ee25f2645c3efd4aaf9a2d257593dfabba44b8b9bacec0f2d8d41c4
  Excerpt: At an altitude of 99 m above the lunar surface (B in Fig. 1), CE-4 hovered for ~13 s. Then, the trajectory moved 12 m to the southwest and crossed the crater with a diameter of 25 m. The altitude above the lunar surface decreased to 30 m, and the velocity changed to ~1.5 m/s.
  Citation: Liu J, Ren X, Yan W, Li C, Zhang H, Jia Y, et al. (2019). Descent trajectory reconstruction and landing site positioning of Chang’E-4 on the lunar farside. Nature Communications 10, 4229.; excerpt locator: Results, descent trajectory
  Source ce4-liu-2019-landing-position: [Descent trajectory reconstruction and landing site positioning of Chang’E-4 on the lunar farside](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC6760200/fullTextXML)

Related claim IDs: ce4-touchdown-setting, ce4-lander-coordinates

## Published lander coordinates differ

Claim ID: ce4-lander-coordinates

Independent human review is pending.

Liu et al. report 177.5991°E, 45.4446°S with an elevation of −5935 m. Robinson’s 2019 LROC product gives 45.4561°S, 177.5885°E, and the 2020 LROC refinement gives 45.4562°S, 177.5885 °E with an uncertainty of 13 meters (95% confidence interval).

Evidence: historical-reconstruction; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Liu et al. report horizontal and vertical RMS errors of 0.7 m (1δ) and 1.0 m (1δ), respectively, whereas the refined LROC product quotes a confidence interval.

### Limitations

- The quoted uncertainties do not establish how to register the coordinate solutions to one another.

### Evidence records

- supports: [data/sites/change-4/evidence/ce4-liu-2019-landing-position.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-liu-2019-landing-position.json); json-pointer: /excerpts/0/quote.
  SHA-256: 31fc5b803ee25f2645c3efd4aaf9a2d257593dfabba44b8b9bacec0f2d8d41c4
  Excerpt: We confirmed that the precise location of the landing site is 177.5991°E, 45.4446°S with an elevation of −5935 m.
  Citation: Liu J, Ren X, Yan W, Li C, Zhang H, Jia Y, et al. (2019). Descent trajectory reconstruction and landing site positioning of Chang’E-4 on the lunar farside. Nature Communications 10, 4229.; excerpt locator: Abstract
  Source ce4-liu-2019-landing-position: [Descent trajectory reconstruction and landing site positioning of Chang’E-4 on the lunar farside](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC6760200/fullTextXML)
- supports: [data/sites/change-4/evidence/ce4-robinson-2019-lroc-first-look.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-robinson-2019-lroc-first-look.json); json-pointer: /excerpts/0/quote.
  SHA-256: 3d4770fb4f751e627443405c586c60e912391c60c876c3c301f9c301e644ed5c
  Excerpt: Arrow shows location of Chang'e 4 lander with coordinates -5927 elevation, 45.4561°S latitude, 177.5885°E longitude.
  Citation: Robinson M. (30 April 2019). LROC post 1100, Chang'e 4 landing site topographic model. NASA/GSFC/Arizona State University.; excerpt locator: Image caption with arrow
  Source ce4-robinson-2019-lroc-first-look: [LROC featured image 1100 (describes NAC_DTM_CHANGE4)](https://lroc.im-ldi.com/images/1100)
- supports: [data/sites/change-4/evidence/ce4-lroc-2020-rover-tracks.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-lroc-2020-rover-tracks.json); json-pointer: /excerpts/1/quote.
  SHA-256: c05f4eefe1fc3937fdfe63899115d869be31d1537b8509ce7623687569302b02
  Excerpt: With more observations in hand, the LROC team refined the lander coordinates to be 45.4562°S, 177.5885 °E, with an uncertainty of 13 meters (95% confidence interval).
  Citation: Robinson M. (1 December 2020). LROC post 1168, Yutu-2 tracks and refined lander coordinates, image of 18 October 2020. NASA/GSFC/Arizona State University.; excerpt locator: Body text, traverse paragraph
  Source ce4-lroc-2020-rover-tracks: [LROC featured image 1168 (NAC M1357657468LR)](https://lroc.im-ldi.com/images/1168)
- qualifies: [data/sites/change-4/evidence/ce4-liu-2019-landing-position.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-liu-2019-landing-position.json); json-pointer: /excerpts/2/quote.
  SHA-256: 31fc5b803ee25f2645c3efd4aaf9a2d257593dfabba44b8b9bacec0f2d8d41c4
  Excerpt: The horizontal and the vertical RMS errors of the landing site are 0.7 m (1δ) and 1.0 m (1δ) respectively (see the Methods section for details).
  Citation: Liu J, Ren X, Yan W, Li C, Zhang H, Jia Y, et al. (2019). Descent trajectory reconstruction and landing site positioning of Chang’E-4 on the lunar farside. Nature Communications 10, 4229.; excerpt locator: Discussion
  Source ce4-liu-2019-landing-position: [Descent trajectory reconstruction and landing site positioning of Chang’E-4 on the lunar farside](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC6760200/fullTextXML)

Related claim IDs: ce4-registration-limit, ce4-descent-hover

## Touchdown near a degraded crater rim

Claim ID: ce4-touchdown-setting

Independent human review is pending.

Liu et al. interpret the LCAM and PCAM images as showing touchdown on a gentle slope of a degraded crater, 8.35 m from the rim of a 25 m crater to the north. The lander was surrounded by 5 craters with diameters of 10.21~25.00 m and depths of 1.21~3.03 m.

Evidence: observation; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The excerpt gives no uncertainty for the rim distance or crater dimensions.

### Limitations

- The described setting is local to the lander.

### Evidence records

- supports: [data/sites/change-4/evidence/ce4-liu-2019-landing-position.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-liu-2019-landing-position.json); json-pointer: /excerpts/5/quote.
  SHA-256: 31fc5b803ee25f2645c3efd4aaf9a2d257593dfabba44b8b9bacec0f2d8d41c4
  Excerpt: The images of the LCAM and Yutu-2 panoramic camera (PCAM) (Fig. 5) show that CE-4 landed on a gentle slope of a degraded crater, only 8.35 m from the rim of a 25 m crater to the north and was surrounded by 5 craters with diameters of 10.21~25.00 m and depths of 1.21~3.03 m.
  Citation: Liu J, Ren X, Yan W, Li C, Zhang H, Jia Y, et al. (2019). Descent trajectory reconstruction and landing site positioning of Chang’E-4 on the lunar farside. Nature Communications 10, 4229.; excerpt locator: Results, Fig. 5 discussion
  Source ce4-liu-2019-landing-position: [Descent trajectory reconstruction and landing site positioning of Chang’E-4 on the lunar farside](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC6760200/fullTextXML)

Related claim IDs: ce4-descent-hover
