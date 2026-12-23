# Chandrayaan-3 soil properties

Thermal and mechanical regolith properties.

This reviewed lunar-site collection is a resource-retrieval prototype. No match means no matching indexed claim, not that a proposition is false. The index is not live telemetry, an independently validated answer system, or a complete account of the Moon.

Knowledge snapshot: sha256:676541ccc029884e195ce34e353c1012e0d2abbf8e321a2053e826fd98480ed6
Review baseline: db265cd6a73c766c51ef8e8aa4eb68419fd29709

## Different ChaSTE conductivity estimates at depth

Claim ID: ch3-chaste-conductivity-estimates

Mathew et al. report two active-heating estimates at 80 mm of 0.0115 ± 0.0008 and 0.0124 ± 0.0009 W m−1 K−1, respectively. Renju et al. instead report ∼0.02 W m−1 K−1 at ∼8 cm, compared with ∼0.004 W m−1 K−1 at ∼4 cm, which they interpret as evidence of layering.

Evidence: computed; assessment: source-linked.
Applicability: unspecified; Reviewed summary of the cited publications; no validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Mathew et al. report an overall conductivity uncertainty of 7.5% (with a confidence level 95% and coverage factor 2), while Renju et al. quote approximate values.

### Limitations

- The excerpts do not explain the difference between the reported 80 mm and ∼8 cm estimates.

### Evidence records

- supports: [data/sites/chandrayaan-3/evidence/ch3-mathew-2025-chaste-conductivity.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-mathew-2025-chaste-conductivity.json); json-pointer: /excerpts/0/quote.
  SHA-256: 40b19c1044f1a0a41c52008f131e5a104216321a9c9252023c4125284f458987
  Excerpt: Through the two active heating experiments at a depth of 80 mm, the thermal conductivity of the lunar regolith at the Vikram landing site is estimated to be 0.0115 ± 0.0008 and 0.0124 ± 0.0009 W m−1 K−1 , respectively.
  Citation: Mathew, N. et al. (2025). Thermal conductivity of high latitude lunar regolith measured by Chandra’s Surface Thermophysical Experiment (ChaSTE) onboard Chandrayaan 3 lander. Scientific Reports 15, 7535.; excerpt locator: Abstract
  Source ch3-mathew-2025-chaste-conductivity: [journal article](https://www.nature.com/articles/s41598-025-91866-4.pdf)
- supports: [data/sites/chandrayaan-3/evidence/ch3-renju-2026-chaste-layering.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-renju-2026-chaste-layering.json); json-pointer: /excerpts/0/quote.
  SHA-256: acd64c2e9ac56b15b8ee3ed73bbfb895213d742f360df05b9383df1f9a2fcc6e
  Excerpt: The K values determined were distinctly low $\sim$0.004 W m−1 K−1 at $\sim$4 cm depth compared to those at $\sim$8 cm depth ($\sim$0.02 W m−1 K−1), indicating layering of the lunar regolith.
  Citation: Renju, R., Kumawat, V. & Raju, C. S. (2026). Layering of lunar regolith at the Chandrayaan-3 landing site observed from the ChaSTE experiments from the lander. Monthly Notices of the Royal Astronomical Society 553, stag1961. Publisher abstract as deposited with Crossref.; excerpt locator: Abstract
  Source ch3-renju-2026-chaste-layering: [journal article (abstract)](https://api.crossref.org/works/10.1093/mnras/stag1961)
- qualifies: [data/sites/chandrayaan-3/evidence/ch3-mathew-2025-chaste-conductivity.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-mathew-2025-chaste-conductivity.json); json-pointer: /excerpts/2/quote.
  SHA-256: 40b19c1044f1a0a41c52008f131e5a104216321a9c9252023c4125284f458987
  Excerpt: uncertainty of the measurement of thermal conductivity using the ChaSTE probe, which accounts for all the sources mentioned above, is estimated to be 7.5% (with a confidence level 95% and coverage factor 2).
  Citation: Mathew, N. et al. (2025). Thermal conductivity of high latitude lunar regolith measured by Chandra’s Surface Thermophysical Experiment (ChaSTE) onboard Chandrayaan 3 lander. Scientific Reports 15, 7535.; excerpt locator: Uncertainty evaluation
  Source ch3-mathew-2025-chaste-conductivity: [journal article](https://www.nature.com/articles/s41598-025-91866-4.pdf)

Related claim IDs: ch3-post-hop-conductivity, ch3-density-and-cohesion

## Packing density, bulk density, and cohesion

Claim ID: ch3-density-and-cohesion

Mathew et al. derive an average packing density of 1940 ± 10 kg m−3 from penetration motor current. Durga Prasad et al. report bulk density between 750 and 1600 kg m−3 and cohesion ranging from 300 to 1600 Pa, derived from penetration motor current and thermal modeling.

Evidence: computed; assessment: source-linked.
Applicability: unspecified; Reviewed summary of the cited publications; no validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Mathew et al. quote ± 10 kg m−3, while Durga Prasad et al. report ranges that describe vertical variability.

### Limitations

- The excerpts do not establish that the packing density and the bulk-density range describe the same material.

### Evidence records

- supports: [data/sites/chandrayaan-3/evidence/ch3-mathew-2025-chaste-conductivity.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-mathew-2025-chaste-conductivity.json); json-pointer: /excerpts/1/quote.
  SHA-256: 40b19c1044f1a0a41c52008f131e5a104216321a9c9252023c4125284f458987
  Excerpt: The average packing density of the lunar regolith derived using the penetration motor current is 1940 ± 10 kg m−3 .
  Citation: Mathew, N. et al. (2025). Thermal conductivity of high latitude lunar regolith measured by Chandra’s Surface Thermophysical Experiment (ChaSTE) onboard Chandrayaan 3 lander. Scientific Reports 15, 7535.; excerpt locator: Abstract
  Source ch3-mathew-2025-chaste-conductivity: [journal article](https://www.nature.com/articles/s41598-025-91866-4.pdf)
- supports: [data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2026-hop-twilight.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2026-hop-twilight.json); json-pointer: /excerpts/4/quote.
  SHA-256: 4e40342f6c31d5ff63afd2bf20b29d22fa5eb346cea9d811a3abcb9ea342559a
  Excerpt: Geotechnical parameters derived from penetration motor current and thermal modeling indicate significant vertical variability, with cohesion ranging from 300 to 1600 Pa and bulk density between 750 and 1600 kg m−3.
  Citation: Durga Prasad, K. et al. (2026). In Situ Temperatures, Regolith Properties, and Evidence of Erosion at Chandrayaan-3 Post-hop Location from ChaSTE Twilight Observations. The Astrophysical Journal 1001, 135.; excerpt locator: Abstract
  Source ch3-durgaprasad-2026-hop-twilight: [journal article](https://iopscience.iop.org/article/10.3847/1538-4357/ae5228/pdf)
- supports: [data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2026-hop-twilight.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2026-hop-twilight.json); json-pointer: /excerpts/3/quote.
  SHA-256: 4e40342f6c31d5ff63afd2bf20b29d22fa5eb346cea9d811a3abcb9ea342559a
  Excerpt: In situ measurements and analysis of the cooling curve reveal a distinct two-layer stratigraphy within the top 6.5 cm at the post-hop site, with the upper layer (0–3 cm) characterized by a higher bulk thermal conductivity (2.01 × 10−2 W m−1 K−1) and the lower layer (3–6.5 cm) exhibiting a slightly lower thermal conductivity (1–1.2 × 10−2 W m−1 K−1).
  Citation: Durga Prasad, K. et al. (2026). In Situ Temperatures, Regolith Properties, and Evidence of Erosion at Chandrayaan-3 Post-hop Location from ChaSTE Twilight Observations. The Astrophysical Journal 1001, 135.; excerpt locator: Abstract
  Source ch3-durgaprasad-2026-hop-twilight: [journal article](https://iopscience.iop.org/article/10.3847/1538-4357/ae5228/pdf)

Related claim IDs: ch3-chaste-conductivity-estimates, ch3-post-hop-conductivity, ch3-hop-erosion

## Regolith removal during the hop

Claim ID: ch3-hop-erosion

Durga Prasad et al. attribute removal of the uppermost 3 cm of regolith to the engine firing. They report that the firing exposed and slightly compacted underlying material.

Evidence: historical-reconstruction; assessment: source-linked.
Applicability: unspecified; Reviewed summary of the cited publications; no validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The excerpt gives no uncertainty for the removed thickness and describes the compaction qualitatively.

### Limitations

- The excerpt does not give the lateral extent of the erosion.

### Evidence records

- supports: [data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2026-hop-twilight.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2026-hop-twilight.json); json-pointer: /excerpts/2/quote.
  SHA-256: 4e40342f6c31d5ff63afd2bf20b29d22fa5eb346cea9d811a3abcb9ea342559a
  Excerpt: The engine firing resulted in the removal of the uppermost 3 cm of the regolith, exposing and slightly compacting the underlying material.
  Citation: Durga Prasad, K. et al. (2026). In Situ Temperatures, Regolith Properties, and Evidence of Erosion at Chandrayaan-3 Post-hop Location from ChaSTE Twilight Observations. The Astrophysical Journal 1001, 135.; excerpt locator: Abstract
  Source ch3-durgaprasad-2026-hop-twilight: [journal article](https://iopscience.iop.org/article/10.3847/1538-4357/ae5228/pdf)
- qualifies: [data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2026-hop-twilight.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2026-hop-twilight.json); json-pointer: /excerpts/3/quote.
  SHA-256: 4e40342f6c31d5ff63afd2bf20b29d22fa5eb346cea9d811a3abcb9ea342559a
  Excerpt: In situ measurements and analysis of the cooling curve reveal a distinct two-layer stratigraphy within the top 6.5 cm at the post-hop site, with the upper layer (0–3 cm) characterized by a higher bulk thermal conductivity (2.01 × 10−2 W m−1 K−1) and the lower layer (3–6.5 cm) exhibiting a slightly lower thermal conductivity (1–1.2 × 10−2 W m−1 K−1).
  Citation: Durga Prasad, K. et al. (2026). In Situ Temperatures, Regolith Properties, and Evidence of Erosion at Chandrayaan-3 Post-hop Location from ChaSTE Twilight Observations. The Astrophysical Journal 1001, 135.; excerpt locator: Abstract
  Source ch3-durgaprasad-2026-hop-twilight: [journal article](https://iopscience.iop.org/article/10.3847/1538-4357/ae5228/pdf)

Related claim IDs: ch3-lander-hop, ch3-post-hop-conductivity, ch3-density-and-cohesion

## Post-hop thermal layering

Claim ID: ch3-post-hop-conductivity

Durga Prasad et al. report two layers within the top 6.5 cm at the post-hop site from in situ observations and cooling-curve analysis. They give bulk thermal conductivity of 2.01 × 10−2 W m−1 K−1 for the upper layer (0–3 cm) and 1–1.2 × 10−2 W m−1 K−1 for the lower layer (3–6.5 cm).

Evidence: computed; assessment: source-linked.
Applicability: unspecified; Reviewed summary of the cited publications; no validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The lower-layer conductivity is given as a range, and the excerpt gives no uncertainty interval for the upper-layer value.

### Limitations

- The inferred layering is local to the post-hop probe site.
- The source reports erosion and slight compaction from the hop firing.

### Evidence records

- supports: [data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2026-hop-twilight.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2026-hop-twilight.json); json-pointer: /excerpts/3/quote.
  SHA-256: 4e40342f6c31d5ff63afd2bf20b29d22fa5eb346cea9d811a3abcb9ea342559a
  Excerpt: In situ measurements and analysis of the cooling curve reveal a distinct two-layer stratigraphy within the top 6.5 cm at the post-hop site, with the upper layer (0–3 cm) characterized by a higher bulk thermal conductivity (2.01 × 10−2 W m−1 K−1) and the lower layer (3–6.5 cm) exhibiting a slightly lower thermal conductivity (1–1.2 × 10−2 W m−1 K−1).
  Citation: Durga Prasad, K. et al. (2026). In Situ Temperatures, Regolith Properties, and Evidence of Erosion at Chandrayaan-3 Post-hop Location from ChaSTE Twilight Observations. The Astrophysical Journal 1001, 135.; excerpt locator: Abstract
  Source ch3-durgaprasad-2026-hop-twilight: [journal article](https://iopscience.iop.org/article/10.3847/1538-4357/ae5228/pdf)
- qualifies: [data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2026-hop-twilight.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2026-hop-twilight.json); json-pointer: /excerpts/2/quote.
  SHA-256: 4e40342f6c31d5ff63afd2bf20b29d22fa5eb346cea9d811a3abcb9ea342559a
  Excerpt: The engine firing resulted in the removal of the uppermost 3 cm of the regolith, exposing and slightly compacting the underlying material.
  Citation: Durga Prasad, K. et al. (2026). In Situ Temperatures, Regolith Properties, and Evidence of Erosion at Chandrayaan-3 Post-hop Location from ChaSTE Twilight Observations. The Astrophysical Journal 1001, 135.; excerpt locator: Abstract
  Source ch3-durgaprasad-2026-hop-twilight: [journal article](https://iopscience.iop.org/article/10.3847/1538-4357/ae5228/pdf)

Related claim IDs: ch3-lander-hop, ch3-hop-erosion, ch3-chaste-conductivity-estimates
