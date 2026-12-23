# Chang'e 4 surface mechanics

Regolith properties and wheel-soil behaviour.

Each claim has a separate human review status. Keep it with the claim when citing it. No match means no matching indexed claim, not that a proposition is false. The index is not live telemetry, an independently validated answer system, or a complete account of the Moon.

Knowledge snapshot: sha256:e0b1878287fa74885f43b47a91039283e4683dbfcf799e5ce1e73cc6103d424d
Default source revision: db265cd6a73c766c51ef8e8aa4eb68419fd29709

## Wheel sinkage and bearing capacity

Claim ID: ce4-bearing-capacity

Independent human review is pending.

Ding et al. (2024) estimate a bearing capacity of approximately 4 kPa with an average wheel sinkage of 8 mm along the rover’s trace. Ding et al. (2022) compare the regolith’s bearing properties to dry sand and sandy loam on Earth and report greater bearing strength than identified during the Apollo missions.

Evidence: computed; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The bearing capacity is approximate, and the excerpts give no confidence interval or numerical margin for the Apollo comparison.

### Limitations

- The quoted sinkage is an average along the rover’s trace.

### Evidence records

- supports: [data/sites/change-4/evidence/ce4-ding-2024-terramechanics.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-ding-2024-terramechanics.json); json-pointer: /excerpts/1/quote.
  SHA-256: 458a95cba5e67ab296673277214a5f1e97e1b6393690941d0a49091bf3b7ed6b
  Excerpt: With an average wheel sinkage of 8 mm along the rover’s trace, the estimated bearing capacity reached approximately 4 kPa.
  Citation: Ding L, Zhou R, Yu T, et al. (2024). Lunar rock investigation and tri-aspect characterization of lunar farside regolith by a digital twin. Nature Communications 15, 2098.; excerpt locator: Results, bearing properties
  Source ce4-ding-2024-terramechanics: [Lunar rock investigation and tri-aspect characterization of lunar farside regolith by a digital twin](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC11258293/fullTextXML)
- supports: [data/sites/change-4/evidence/ce4-ding-2022-locomotion.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-ding-2022-locomotion.json); json-pointer: /excerpts/2/quote.
  SHA-256: 4e7aa9294f58e3ebf5463d36c9252838a0f1d066521d96035e4c0efddb0556cb
  Excerpt: Further identification results indicate that the regolith resembles dry sand and sandy loam on Earth in bearing properties, demonstrating greater bearing strength than that identified during the Apollo missions.
  Citation: Ding L, Zhou R, Yuan Y, Yang H, et al. (2022). A 2-year locomotive exploration and scientific investigation of the lunar farside by the Yutu-2 rover. Science Robotics 7, eabj6660.; excerpt locator: Abstract
  Source ce4-ding-2022-locomotion: [A 2-year locomotive exploration and scientific investigation of the lunar farside by the Yutu-2 rover](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=DOI:10.1126/scirobotics.abj6660&resultType=core&format=json)

Related claim IDs: ce4-friction-and-cohesion, ce4-wheel-slip-and-soil

## Estimated friction angle and cohesion

Claim ID: ce4-friction-and-cohesion

Independent human review is pending.

Ding et al. (2024) estimate an internal friction angle of 21.5°−42.0° and associated cohesion of 520-3154 Pa at the Chang’E-4 operational site.

Evidence: computed; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The parameters are reported as ranges without a stated confidence level in the excerpt.

### Limitations

- The parameter identification assumes homogeneous terrain and constant regolith parameters.

### Evidence records

- supports: [data/sites/change-4/evidence/ce4-ding-2024-terramechanics.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-ding-2024-terramechanics.json); json-pointer: /excerpts/0/quote.
  SHA-256: 458a95cba5e67ab296673277214a5f1e97e1b6393690941d0a49091bf3b7ed6b
  Excerpt: We estimate internal friction angle within 21.5°−42.0° and associated cohesion of 520-3154 Pa in the Chang’E-4 operational site.
  Citation: Ding L, Zhou R, Yu T, et al. (2024). Lunar rock investigation and tri-aspect characterization of lunar farside regolith by a digital twin. Nature Communications 15, 2098.; excerpt locator: Abstract
  Source ce4-ding-2024-terramechanics: [Lunar rock investigation and tri-aspect characterization of lunar farside regolith by a digital twin](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC11258293/fullTextXML)
- qualifies: [data/sites/change-4/evidence/ce4-ding-2024-terramechanics.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-ding-2024-terramechanics.json); json-pointer: /excerpts/2/quote.
  SHA-256: 458a95cba5e67ab296673277214a5f1e97e1b6393690941d0a49091bf3b7ed6b
  Excerpt: Admittedly, the terrain is assumed to be homogeneous and the regolith parameters are assumed to be constant for the above parameter identification process.
  Citation: Ding L, Zhou R, Yu T, et al. (2024). Lunar rock investigation and tri-aspect characterization of lunar farside regolith by a digital twin. Nature Communications 15, 2098.; excerpt locator: Methods, parameter identification
  Source ce4-ding-2024-terramechanics: [Lunar rock investigation and tri-aspect characterization of lunar farside regolith by a digital twin](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC11258293/fullTextXML)

Related claim IDs: ce4-wheel-slip-and-soil, ce4-bearing-capacity

## Mild slip, skid, and soil adhering to wheels

Claim ID: ce4-wheel-slip-and-soil

Independent human review is pending.

Ding et al. (2022) report varying degrees of mild slip and skid, which they interpret as indicating relatively flat terrain at large scales with scattered local gentle slopes. They interpret cloddy soil sticking to the wheels as evidence of greater cohesion than encountered at other lunar landing sites.

Evidence: observation; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The excerpt gives no numerical slip, skid, slope, or cohesion values for these observations.

### Limitations

- The cohesion comparison is inferred from soil adhering to the wheels.

### Evidence records

- supports: [data/sites/change-4/evidence/ce4-ding-2022-locomotion.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-ding-2022-locomotion.json); json-pointer: /excerpts/0/quote.
  SHA-256: 4e7aa9294f58e3ebf5463d36c9252838a0f1d066521d96035e4c0efddb0556cb
  Excerpt: During its journey, Yutu-2 has experienced varying degrees of mild slip and skid, indicating that the terrain is relatively flat at large scales but scattered with local gentle slopes.
  Citation: Ding L, Zhou R, Yuan Y, Yang H, et al. (2022). A 2-year locomotive exploration and scientific investigation of the lunar farside by the Yutu-2 rover. Science Robotics 7, eabj6660.; excerpt locator: Abstract
  Source ce4-ding-2022-locomotion: [A 2-year locomotive exploration and scientific investigation of the lunar farside by the Yutu-2 rover](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=DOI:10.1126/scirobotics.abj6660&resultType=core&format=json)
- supports: [data/sites/change-4/evidence/ce4-ding-2022-locomotion.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-ding-2022-locomotion.json); json-pointer: /excerpts/1/quote.
  SHA-256: 4e7aa9294f58e3ebf5463d36c9252838a0f1d066521d96035e4c0efddb0556cb
  Excerpt: Cloddy soil sticking on its wheels implies a greater cohesion of the lunar soil than encountered at other lunar landing sites.
  Citation: Ding L, Zhou R, Yuan Y, Yang H, et al. (2022). A 2-year locomotive exploration and scientific investigation of the lunar farside by the Yutu-2 rover. Science Robotics 7, eabj6660.; excerpt locator: Abstract
  Source ce4-ding-2022-locomotion: [A 2-year locomotive exploration and scientific investigation of the lunar farside by the Yutu-2 rover](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=DOI:10.1126/scirobotics.abj6660&resultType=core&format=json)

Related claim IDs: ce4-friction-and-cohesion, ce4-bearing-capacity
