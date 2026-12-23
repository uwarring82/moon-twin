# Chandrayaan-3 observations

Temperature, plasma and seismic measurements.

Each claim has a separate human review status. Keep it with the claim when citing it. No match means no matching indexed claim, not that a proposition is false. The index is not live telemetry, an independently validated answer system, or a complete account of the Moon.

Knowledge snapshot: sha256:91cee802279069400581d5a608ce56b3faa4d4319542cc55a4d175e702cdbc34
Default source revision: db265cd6a73c766c51ef8e8aa4eb68419fd29709

## ChaSTE peak temperature and Diviner comparison

Claim ID: ch3-chaste-diviner-peak

Independent human review is pending.

Durga Prasad et al. report a ChaSTE peak surface temperature of 355 K ( ± 0.5 K), higher than the Diviner observation of 330 K ( ± 3 K) for the landing site. They note that ChaSTE is a point observation, while Diviner has a resolution of ~240 m per pixel.

Evidence: observation; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The quoted uncertainties are ± 0.5 K for ChaSTE and ± 3 K for Diviner.

### Limitations

- The two observations represent different spatial scales.

### Evidence records

- supports: [data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2025-chaste-temperature.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2025-chaste-temperature.json); json-pointer: /excerpts/0/quote.
  SHA-256: 8203595511b7cfd19ec926640cb203a61ea69a20c11edcd6ca3efd413eaba003
  Excerpt: The peak surface temperature of 355 K ( ± 0.5 K) is higher than Diviner observation of 330 K ( ± 3 K) for the landing site.
  Citation: Durga Prasad, K. et al. (2025). Higher surface temperatures near south polar region of the Moon measured by ChaSTE experiment on-board Chandrayaan-3. Communications Earth & Environment 6, 153.; excerpt locator: Results, Temperature profiles
  Source ch3-durgaprasad-2025-chaste-temperature: [journal article](https://www.nature.com/articles/s43247-025-02114-6.pdf)
- qualifies: [data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2025-chaste-temperature.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2025-chaste-temperature.json); json-pointer: /excerpts/5/quote.
  SHA-256: 8203595511b7cfd19ec926640cb203a61ea69a20c11edcd6ca3efd413eaba003
  Excerpt: It is important to note that ChaSTE measurement is a point observation, while other estimations are regional based on either energy balance at that latitude2,21 or are derived from coarse resolution observations (~240 m per pixel, Diviner9).
  Citation: Durga Prasad, K. et al. (2025). Higher surface temperatures near south polar region of the Moon measured by ChaSTE experiment on-board Chandrayaan-3. Communications Earth & Environment 6, 153.; excerpt locator: Results, Temperature profiles
  Source ch3-durgaprasad-2025-chaste-temperature: [journal article](https://www.nature.com/articles/s43247-025-02114-6.pdf)

Related claim IDs: ch3-chaste-sensor-profile, ch3-diurnal-temperature-model

## ChaSTE temperatures by sensor

Claim ID: ch3-chaste-sensor-profile

Independent human review is pending.

Durga Prasad et al. report differences between S2 and the bottommost sensor S10 of nearly 85 K, 80 K and 55 K at 9:42 LT, 12:00 LT and 15:00 LT, respectively. With effective probe penetration around 100 ± 3 mm, the authors place S1 just above or on the surface and report its peak of ~365 K (±0.5 K) at local noon (12 h Lunar Local Time (LT)), distinct from their reported peak surface temperature of 355 K ( ± 0.5 K). The kelvin and degree Celsius have equal step sizes, so a temperature difference of 85 K equals 85 °C.

Evidence: observation; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The exact placement of S1 relative to the surface is unresolved, and the S2-to-S10 differences are approximate.

### Limitations

- The S1 peak and the reported surface peak are distinct quoted values.

### Evidence records

- supports: [data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2025-chaste-temperature.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2025-chaste-temperature.json); json-pointer: /excerpts/1/quote.
  SHA-256: 8203595511b7cfd19ec926640cb203a61ea69a20c11edcd6ca3efd413eaba003
  Excerpt: A temperature difference of nearly 85 K, 80 K and 55 K was observed at 9:42 LT, 12:00 LT and 15:00 LT, respectively, between the sensor S2 and the bottom most sensor S10 in the regolith.
  Citation: Durga Prasad, K. et al. (2025). Higher surface temperatures near south polar region of the Moon measured by ChaSTE experiment on-board Chandrayaan-3. Communications Earth & Environment 6, 153.; excerpt locator: Results, Temperature profiles
  Source ch3-durgaprasad-2025-chaste-temperature: [journal article](https://www.nature.com/articles/s43247-025-02114-6.pdf)
- supports: [data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2025-chaste-temperature.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2025-chaste-temperature.json); json-pointer: /excerpts/2/quote.
  SHA-256: 8203595511b7cfd19ec926640cb203a61ea69a20c11edcd6ca3efd413eaba003
  Excerpt: With the effective ChaSTE probe penetration depth being around 100 ± 3 mm, the top sensor S1 is just above or on the surface and followed solar insolation with a peak temperature of ~365 K (±0.5 K) at local noon (12 h Lunar Local Time (LT)).
  Citation: Durga Prasad, K. et al. (2025). Higher surface temperatures near south polar region of the Moon measured by ChaSTE experiment on-board Chandrayaan-3. Communications Earth & Environment 6, 153.; excerpt locator: Results, Temperature profiles
  Source ch3-durgaprasad-2025-chaste-temperature: [journal article](https://www.nature.com/articles/s43247-025-02114-6.pdf)
- qualifies: [data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2025-chaste-temperature.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2025-chaste-temperature.json); json-pointer: /excerpts/0/quote.
  SHA-256: 8203595511b7cfd19ec926640cb203a61ea69a20c11edcd6ca3efd413eaba003
  Excerpt: The peak surface temperature of 355 K ( ± 0.5 K) is higher than Diviner observation of 330 K ( ± 3 K) for the landing site.
  Citation: Durga Prasad, K. et al. (2025). Higher surface temperatures near south polar region of the Moon measured by ChaSTE experiment on-board Chandrayaan-3. Communications Earth & Environment 6, 153.; excerpt locator: Results, Temperature profiles
  Source ch3-durgaprasad-2025-chaste-temperature: [journal article](https://www.nature.com/articles/s43247-025-02114-6.pdf)

Related claim IDs: ch3-chaste-diviner-peak, ch3-diurnal-temperature-model

## Modeled noon and nighttime temperatures

Claim ID: ch3-diurnal-temperature-model

Independent human review is pending.

Durga Prasad et al. report a modeled peak surface temperature of 355 K ± 5 K at local noon and a nighttime temperature converging to 105 ± 5 K. They report a peak of ~320 K ± 1 K from the housekeeping sensor beneath the lander, and a modeled noon peak for 0° slope of ~332 K ± 5 K, which they describe as consistent with it.

Evidence: computed; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The modeled values have quoted uncertainties of ± 5 K.

### Limitations

- The nighttime value is a model result, not a nighttime observation established by the excerpt.
- The 0° slope condition is stated only for the model value.
- The quoted ± ranges of the ~320 K and ~332 K values do not overlap, and the excerpt does not explain the basis for calling them consistent.

### Evidence records

- supports: [data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2025-chaste-temperature.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2025-chaste-temperature.json); json-pointer: /excerpts/3/quote.
  SHA-256: 8203595511b7cfd19ec926640cb203a61ea69a20c11edcd6ca3efd413eaba003
  Excerpt: The model derived diurnal temperature showed a peak surface temperature of 355 K ± 5 K at local noon with night-time temperature converging to 105 ± 5 K.
  Citation: Durga Prasad, K. et al. (2025). Higher surface temperatures near south polar region of the Moon measured by ChaSTE experiment on-board Chandrayaan-3. Communications Earth & Environment 6, 153.; excerpt locator: Results, Diurnal variability
  Source ch3-durgaprasad-2025-chaste-temperature: [journal article](https://www.nature.com/articles/s43247-025-02114-6.pdf)
- supports: [data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2025-chaste-temperature.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2025-chaste-temperature.json); json-pointer: /excerpts/4/quote.
  SHA-256: 8203595511b7cfd19ec926640cb203a61ea69a20c11edcd6ca3efd413eaba003
  Excerpt: We found this peak temperature to be ~320 K ± 1 K. Model simulations for 0° slope condition is also plotted in Fig. 5. The modelled peak temperature at noon for 0° slope is ~332 K ± 5 K, which is consistent with in-situ observations (from housekeeping sensor beneath the lander).
  Citation: Durga Prasad, K. et al. (2025). Higher surface temperatures near south polar region of the Moon measured by ChaSTE experiment on-board Chandrayaan-3. Communications Earth & Environment 6, 153.; excerpt locator: Results, Diurnal variability
  Source ch3-durgaprasad-2025-chaste-temperature: [journal article](https://www.nature.com/articles/s43247-025-02114-6.pdf)

Related claim IDs: ch3-chaste-diviner-peak, ch3-chaste-sensor-profile

## Seismic candidate reanalysis

Claim ID: ch3-ilsa-candidate-reanalysis

Independent human review is pending.

Onodera and Kawamura analyzed about 100 natural moonquake candidates supplied by the ILSA team, mainly in the frequency domain. They found no positive evidence for naturally driven moonquakes or impacts among those candidates and report that artificially driven thermal moonquakes are more likely to be detectable than other event types.

Evidence: computed; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The candidate count is approximate, and the excerpts give no event-by-event confidence values.

### Limitations

- The result concerns the analyzed candidates and does not rule out natural moonquakes or impacts.

### Evidence records

- supports: [data/sites/chandrayaan-3/evidence/ch3-onodera-2025-ilsa-reanalysis.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-onodera-2025-ilsa-reanalysis.json); json-pointer: /excerpts/0/quote.
  SHA-256: bf2f203faf066c15e68586589e210e3ddfcdb93e49db65d531b24341cf7aba38
  Excerpt: Our results indicate that artificially driven thermal moonquakes are more likely to be detectable than other types of events.
  Citation: Onodera, K. & Kawamura, T. (2025). Analysis of Chandrayaan-3 Lunar Seismic Data: Performance Evaluation and Interpretation of Potential Natural Seismic Events. Earth and Space Science. Publisher abstract as deposited with Crossref.; excerpt locator: Abstract
  Source ch3-onodera-2025-ilsa-reanalysis: [journal article (abstract)](https://api.crossref.org/works/10.1029/2025EA004307)
- supports: [data/sites/chandrayaan-3/evidence/ch3-onodera-2025-ilsa-reanalysis.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-onodera-2025-ilsa-reanalysis.json); json-pointer: /excerpts/1/quote.
  SHA-256: bf2f203faf066c15e68586589e210e3ddfcdb93e49db65d531b24341cf7aba38
  Excerpt: To investigate the origin of about 100 natural moonquake candidates provided by the ILSA team, we analyzed them mainly in the frequency domain.
  Citation: Onodera, K. & Kawamura, T. (2025). Analysis of Chandrayaan-3 Lunar Seismic Data: Performance Evaluation and Interpretation of Potential Natural Seismic Events. Earth and Space Science. Publisher abstract as deposited with Crossref.; excerpt locator: Abstract
  Source ch3-onodera-2025-ilsa-reanalysis: [journal article (abstract)](https://api.crossref.org/works/10.1029/2025EA004307)
- supports: [data/sites/chandrayaan-3/evidence/ch3-onodera-2025-ilsa-reanalysis.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-onodera-2025-ilsa-reanalysis.json); json-pointer: /excerpts/2/quote.
  SHA-256: bf2f203faf066c15e68586589e210e3ddfcdb93e49db65d531b24341cf7aba38
  Excerpt: Therefore, we could not find any positive evidence supporting the existence of the naturally driven moonquakes/impacts in the natural moonquake candidates.
  Citation: Onodera, K. & Kawamura, T. (2025). Analysis of Chandrayaan-3 Lunar Seismic Data: Performance Evaluation and Interpretation of Potential Natural Seismic Events. Earth and Space Science. Publisher abstract as deposited with Crossref.; excerpt locator: Abstract
  Source ch3-onodera-2025-ilsa-reanalysis: [journal article (abstract)](https://api.crossref.org/works/10.1029/2025EA004307)

Related claim IDs: ch3-traverse-and-primary-data

## Early and published plasma estimates

Claim ID: ch3-rambha-plasma-estimates

Independent human review is pending.

ISRO's initial early-daytime assessment gives a number density of approximately 5 to 30 million electrons per cubic meter. Manju et al. report daytime observations from 2023 August 24 to 2023 September 2 at 2 m above the surface, giving mean electron density of 380–600/cc and mean electron temperature of 3000–8000 K.

Evidence: computed; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The excerpts give different density estimates but no uncertainty intervals or explanation for the difference.

### Limitations

- The early assessment and the published daytime means are not established to cover the same interval or use the same averaging method.

### Evidence records

- supports: [data/sites/chandrayaan-3/evidence/ch3-isro-2023-rambha-early.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-isro-2023-rambha-early.json); json-pointer: /excerpts/0/quote.
  SHA-256: c061d302adcc90454c5b9de07e2cd0c3b1cfafc90f9ca48d4b99f5e3a72b9949
  Excerpt: The initial assessment indicates that the plasma encompassing the lunar surface is relatively sparse, characterized by a number density ranging from approximately 5 to 30 million electrons per cubic meter. This evaluation specifically pertains to the early stages of the lunar daytime.
  Citation: ISRO (2023). RAMBHA-LP on-board Chandrayaan-3 measures near-surface plasma content. 31 August 2023.; excerpt locator: Paragraph 3
  Source ch3-isro-2023-rambha-early: [ISRO web statement](https://www.isro.gov.in/Ch3_Rambha-LP_near-surface_Plasma.html)
- supports: [data/sites/chandrayaan-3/evidence/ch3-manju-2025-rambha-plasma.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-manju-2025-rambha-plasma.json); json-pointer: /excerpts/0/quote.
  SHA-256: de57296cd464f082b1d75199d886bd9fb6acda391384cc8186b91a9558cfccb4
  Excerpt: In situ measurements of the near surface lunar plasma environment are made using the RAMBHA-LP (Radio Anatomy of the Moon Bound Hypersensitive ionosphere and Atmosphere-Langmuir Probe) payload onboard India’s Chandrayaan-3 Lander during lunar daytime (2023 August 24 to 2023 September 2).
  Citation: Manju, G. et al. (2025). In situ ionospheric observations near lunar south pole by the Langmuir Probe on Chandrayaan-3 lander. Monthly Notices of the Royal Astronomical Society 542, 2647. Publisher abstract as deposited with Crossref.; excerpt locator: Abstract
  Source ch3-manju-2025-rambha-plasma: [journal article (abstract)](https://api.crossref.org/works/10.1093/mnras/staf1276)
- supports: [data/sites/chandrayaan-3/evidence/ch3-manju-2025-rambha-plasma.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-manju-2025-rambha-plasma.json); json-pointer: /excerpts/1/quote.
  SHA-256: de57296cd464f082b1d75199d886bd9fb6acda391384cc8186b91a9558cfccb4
  Excerpt: These observations provide estimates of near surface (2 m above the surface) lunar electron density and electron temperature from the south polar region, ‘for the first time’. The estimations reveal the daytime lunar plasma to have mean electron density (N$_e$) in the range of 380–600/cc and mean electron temperature (T$_e$) in the range of 3000–8000 K.
  Citation: Manju, G. et al. (2025). In situ ionospheric observations near lunar south pole by the Langmuir Probe on Chandrayaan-3 lander. Monthly Notices of the Royal Astronomical Society 542, 2647. Publisher abstract as deposited with Crossref.; excerpt locator: Abstract
  Source ch3-manju-2025-rambha-plasma: [journal article (abstract)](https://api.crossref.org/works/10.1093/mnras/staf1276)

Related claim IDs: ch3-traverse-and-primary-data
