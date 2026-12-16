# Chang'e 4 observations

Spectra, radar and radiation measurements.

This reviewed lunar-site collection is a resource-retrieval prototype. No match means no matching indexed claim, not that a proposition is false. The index is not live telemetry, an independently validated answer system, or a complete account of the Moon.

Knowledge snapshot: sha256:a7832fbd8566422c0a5a4e4e2b4bf357f07e5fd556d90ddda96803eedb697b27
Review baseline: db265cd6a73c766c51ef8e8aa4eb68419fd29709

## Total absorbed and neutral particle dose rates

Claim ID: ce4-absorbed-dose-rates

Zhang et al. report an average total absorbed dose rate in silicon of 13.2 ± 1 μGy/hour and a neutral particle dose rate of 3.1 ± 0.5 μGy/hour.

Evidence: observation; assessment: source-linked.
Applicability: unspecified; Reviewed summary of the cited publications; no validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Both rates have quoted uncertainties, and Zhang et al. state that the shielding provided by the lander is unknown to them.

### Limitations

- No SPE was observed during the reported period.

### Evidence records

- supports: [data/sites/change-4/evidence/ce4-zhang-2020-lnd-dose.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-zhang-2020-lnd-dose.json); json-pointer: /excerpts/0/quote.
  SHA-256: 14e073e95a681b8ac702a2c3675113773231e9eb5f499e1922328b81bedd24a0
  Excerpt: We measured an average total absorbed dose rate in silicon of 13.2 ± 1 μGy/hour and a neutral particle dose rate of 3.1 ± 0.5 μGy/hour.
  Citation: Zhang S, Wimmer-Schweingruber RF, Yu J, Wang C, Fu Q, Zou Y, et al. (2020). First measurements of the radiation dose on the lunar surface. Science Advances 6, eaaz1334.; excerpt locator: Abstract
  Source ce4-zhang-2020-lnd-dose: [First measurements of the radiation dose on the lunar surface](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC7518862/fullTextXML)
- qualifies: [data/sites/change-4/evidence/ce4-zhang-2020-lnd-dose.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-zhang-2020-lnd-dose.json); json-pointer: /excerpts/3/quote.
  SHA-256: 14e073e95a681b8ac702a2c3675113773231e9eb5f499e1922328b81bedd24a0
  Excerpt: While we can model the shielding provided by the LND instrument itself, the shielding provided by the lander (Fig. 1) is not known to us.
  Citation: Zhang S, Wimmer-Schweingruber RF, Yu J, Wang C, Fu Q, Zou Y, et al. (2020). First measurements of the radiation dose on the lunar surface. Science Advances 6, eaaz1334.; excerpt locator: Discussion, shielding
  Source ce4-zhang-2020-lnd-dose: [First measurements of the radiation dose on the lunar surface](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC7518862/fullTextXML)
- qualifies: [data/sites/change-4/evidence/ce4-zhang-2020-lnd-dose.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-zhang-2020-lnd-dose.json); json-pointer: /excerpts/4/quote.
  SHA-256: 14e073e95a681b8ac702a2c3675113773231e9eb5f499e1922328b81bedd24a0
  Excerpt: In the time period reported here, no SPE was observed from the surface of the Moon. Such events can increase the dose by orders of magnitude behind only thin shielding (32).
  Citation: Zhang S, Wimmer-Schweingruber RF, Yu J, Wang C, Fu Q, Zou Y, et al. (2020). First measurements of the radiation dose on the lunar surface. Science Advances 6, eaaz1334.; excerpt locator: Discussion, final paragraphs
  Source ce4-zhang-2020-lnd-dose: [First measurements of the radiation dose on the lunar surface](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC7518862/fullTextXML)

Related claim IDs: ce4-dose-equivalent

## Dose equivalent and radiation quality factor

Claim ID: ce4-dose-equivalent

Zhang et al. report an average quality factor of 〈Q〉 = 4.3 ± 0.7 and an LND average dose equivalent of 1369 μSv/day on the lunar surface. They observed no SPE in the reported period and note that such events can increase the dose by orders of magnitude behind only thin shielding.

Evidence: computed; assessment: source-linked.
Applicability: unspecified; Reviewed summary of the cited publications; no validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The quality factor has a quoted uncertainty, but the dose-equivalent excerpt does not give one and Zhang et al. do not know the lander shielding.

### Limitations

- The reported average does not include an observed SPE.

### Evidence records

- supports: [data/sites/change-4/evidence/ce4-zhang-2020-lnd-dose.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-zhang-2020-lnd-dose.json); json-pointer: /excerpts/1/quote.
  SHA-256: 14e073e95a681b8ac702a2c3675113773231e9eb5f499e1922328b81bedd24a0
  Excerpt: we obtain an average quality factor of 〈Q〉 = 4.3 ± 0.7
  Citation: Zhang S, Wimmer-Schweingruber RF, Yu J, Wang C, Fu Q, Zou Y, et al. (2020). First measurements of the radiation dose on the lunar surface. Science Advances 6, eaaz1334.; excerpt locator: Results
  Source ce4-zhang-2020-lnd-dose: [First measurements of the radiation dose on the lunar surface](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC7518862/fullTextXML)
- supports: [data/sites/change-4/evidence/ce4-zhang-2020-lnd-dose.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-zhang-2020-lnd-dose.json); json-pointer: /excerpts/2/quote.
  SHA-256: 14e073e95a681b8ac702a2c3675113773231e9eb5f499e1922328b81bedd24a0
  Excerpt: LND measured an average dose equivalent of 1369 μSv/day on the surface of the Moon.
  Citation: Zhang S, Wimmer-Schweingruber RF, Yu J, Wang C, Fu Q, Zou Y, et al. (2020). First measurements of the radiation dose on the lunar surface. Science Advances 6, eaaz1334.; excerpt locator: Discussion
  Source ce4-zhang-2020-lnd-dose: [First measurements of the radiation dose on the lunar surface](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC7518862/fullTextXML)
- qualifies: [data/sites/change-4/evidence/ce4-zhang-2020-lnd-dose.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-zhang-2020-lnd-dose.json); json-pointer: /excerpts/3/quote.
  SHA-256: 14e073e95a681b8ac702a2c3675113773231e9eb5f499e1922328b81bedd24a0
  Excerpt: While we can model the shielding provided by the LND instrument itself, the shielding provided by the lander (Fig. 1) is not known to us.
  Citation: Zhang S, Wimmer-Schweingruber RF, Yu J, Wang C, Fu Q, Zou Y, et al. (2020). First measurements of the radiation dose on the lunar surface. Science Advances 6, eaaz1334.; excerpt locator: Discussion, shielding
  Source ce4-zhang-2020-lnd-dose: [First measurements of the radiation dose on the lunar surface](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC7518862/fullTextXML)
- qualifies: [data/sites/change-4/evidence/ce4-zhang-2020-lnd-dose.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-zhang-2020-lnd-dose.json); json-pointer: /excerpts/4/quote.
  SHA-256: 14e073e95a681b8ac702a2c3675113773231e9eb5f499e1922328b81bedd24a0
  Excerpt: In the time period reported here, no SPE was observed from the surface of the Moon. Such events can increase the dose by orders of magnitude behind only thin shielding (32).
  Citation: Zhang S, Wimmer-Schweingruber RF, Yu J, Wang C, Fu Q, Zou Y, et al. (2020). First measurements of the radiation dose on the lunar surface. Science Advances 6, eaaz1334.; excerpt locator: Discussion, final paragraphs
  Source ce4-zhang-2020-lnd-dose: [First measurements of the radiation dose on the lunar surface](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC7518862/fullTextXML)

Related claim IDs: ce4-absorbed-dose-rates

## Estimated olivine-norite rock composition

Claim ID: ce4-olivine-norite-composition

Lin et al. report that the rock may consist of 38.1 ± 5.4% low-Ca pyroxene, 13.9 ± 5.1% olivine and 48.0 ± 3.1% plagioclase, and refer to it as olivine-norite.

Evidence: computed; assessment: source-linked.
Applicability: unspecified; Reviewed summary of the cited publications; no validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Each mineral proportion has a quoted uncertainty, and the composition is presented as possible rather than definitive.

### Limitations

- The proportions describe the analyzed rock, not the entire landing site.

### Evidence records

- supports: [data/sites/change-4/evidence/ce4-lin-2020-vnis-olivine-norite.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-lin-2020-vnis-olivine-norite.json); json-pointer: /excerpts/0/quote.
  SHA-256: 50d7e6db9114c456c38dad351c819c5dc66fbd51dc7fcc609ed48d6886ef8136
  Excerpt: The rock may consist of 38.1 ± 5.4% low-Ca pyroxene, 13.9 ± 5.1% olivine and 48.0 ± 3.1% plagioclase, referred to as olivine-norite.
  Citation: Lin H, He Z, Yang W, Lin Y, Xu R, Zhang C, et al. (2020). Olivine-norite rock detected by the lunar rover Yutu-2 likely crystallized from the SPA-impact melt pool. National Science Review 7, 913-920.; excerpt locator: Abstract / Results
  Source ce4-lin-2020-vnis-olivine-norite: [Olivine-norite rock detected by the lunar rover Yutu-2 likely crystallized from the SPA-impact melt pool](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC8288882/fullTextXML)

Related claim IDs: ce4-spectral-origin-disagreement, ce4-vnis-minerals-and-chemistry

## Conflicting spectral provenance interpretations

Claim ID: ce4-spectral-origin-disagreement

Li et al. interpret initial VNIS observations as low-calcium (ortho)pyroxene and olivine that may originate from the mantle, and suggest transport by the impact that formed the nearby 72-km-diameter Finsen crater. Lin et al. favor differentiated impact-melt-pond rocks over original lower crust or mantle for the analyzed regolith and boulder. Zeng et al. report that no olivine-rich materials with low–medium Mg # were found at the site and suggest a non-mantle source while not ruling out a lower-crust contribution.

Evidence: historical-reconstruction; assessment: source-linked.
Applicability: unspecified; Reviewed summary of the cited publications; no validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The source interpretations differ, and Zeng et al. caution that space weathering may cause olivine content to be underestimated.

### Limitations

- The excerpts do not identify a single source that reconciles the spectral interpretations.

### Evidence records

- supports: [data/sites/change-4/evidence/ce4-li-2019-vnis-mantle.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-li-2019-vnis-mantle.json); json-pointer: /excerpts/0/quote.
  SHA-256: dffcbe68ba9d98c2a27ffa450f9f1e618910c32ab2c2aaa1a7a431d8f8a2adf2
  Excerpt: Here we report on the initial spectral observations of the Visible and Near Infrared Spectrometer (VNIS)7 onboard Yutu-2, which we interpret to represent the presence of low-calcium (ortho)pyroxene and olivine, materials that may originate from the lunar mantle.
  Citation: Li C, Liu D, Liu B, Ren X, Liu J, He Z, et al. (2019). Chang’E-4 initial spectroscopic identification of lunar far-side mantle-derived materials. Nature 569, 378-382.; excerpt locator: Abstract
  Source ce4-li-2019-vnis-mantle: [Chang’E-4 initial spectroscopic identification of lunar far-side mantle-derived materials](https://www.nature.com/articles/s41586-019-1189-0)
- supports: [data/sites/change-4/evidence/ce4-li-2019-vnis-mantle.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-li-2019-vnis-mantle.json); json-pointer: /excerpts/1/quote.
  SHA-256: dffcbe68ba9d98c2a27ffa450f9f1e618910c32ab2c2aaa1a7a431d8f8a2adf2
  Excerpt: Geological context6 suggests that these materials were excavated from below the SPA floor by the nearby 72-km-diameter Finsen impact crater event, and transported to the landing site.
  Citation: Li C, Liu D, Liu B, Ren X, Liu J, He Z, et al. (2019). Chang’E-4 initial spectroscopic identification of lunar far-side mantle-derived materials. Nature 569, 378-382.; excerpt locator: Abstract
  Source ce4-li-2019-vnis-mantle: [Chang’E-4 initial spectroscopic identification of lunar far-side mantle-derived materials](https://www.nature.com/articles/s41586-019-1189-0)
- qualifies: [data/sites/change-4/evidence/ce4-lin-2020-vnis-olivine-norite.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-lin-2020-vnis-olivine-norite.json); json-pointer: /excerpts/2/quote.
  SHA-256: 50d7e6db9114c456c38dad351c819c5dc66fbd51dc7fcc609ed48d6886ef8136
  Excerpt: Hence, the sources of the regolith and the rock boulder analysed by Yutu-2 are unlikely to be representative of the original lunar lower crust or the mantle as claimed by the previous study [44], but rather are the differentiated rocks from the impact melt pond.
  Citation: Lin H, He Z, Yang W, Lin Y, Xu R, Zhang C, et al. (2020). Olivine-norite rock detected by the lunar rover Yutu-2 likely crystallized from the SPA-impact melt pool. National Science Review 7, 913-920.; excerpt locator: Discussion
  Source ce4-lin-2020-vnis-olivine-norite: [Olivine-norite rock detected by the lunar rover Yutu-2 likely crystallized from the SPA-impact melt pool](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC8288882/fullTextXML)
- qualifies: [data/sites/change-4/evidence/ce4-zeng-2021-vnis-21days.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-zeng-2021-vnis-21days.json); json-pointer: /excerpts/3/quote.
  SHA-256: 9410246143d396cdc57cb1bb81d9a3e15d6b6ee2a3665f948075ebedaaa097f5
  Excerpt: Furthermore, no olivine-rich materials were found at the CE-4 landing site with low–medium Mg #, suggesting that the source might not be the lunar mantle, although the possibility of the mixture’s coming from the lower crust cannot be ruled out.
  Citation: Zeng Q, Chen S, Zhang Y, Mu Y, et al. (2021). Mineralogical and chemical properties inversed from 21-lunar-day VNIS observations taken during the Chang’E-4 mission. Scientific Reports 11, 15435.; excerpt locator: Discussion, Fig. 4 text
  Source ce4-zeng-2021-vnis-21days: [Mineralogical and chemical properties inversed from 21-lunar-day VNIS observations taken during the Chang’E-4 mission](https://www.nature.com/articles/s41598-021-93694-8.pdf)
- qualifies: [data/sites/change-4/evidence/ce4-zeng-2021-vnis-21days.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-zeng-2021-vnis-21days.json); json-pointer: /excerpts/1/quote.
  SHA-256: 9410246143d396cdc57cb1bb81d9a3e15d6b6ee2a3665f948075ebedaaa097f5
  Excerpt: In view of the effects of space weathering, olivine content may be underestimated,
  Citation: Zeng Q, Chen S, Zhang Y, Mu Y, et al. (2021). Mineralogical and chemical properties inversed from 21-lunar-day VNIS observations taken during the Chang’E-4 mission. Scientific Reports 11, 15435.; excerpt locator: Abstract
  Source ce4-zeng-2021-vnis-21days: [Mineralogical and chemical properties inversed from 21-lunar-day VNIS observations taken during the Chang’E-4 mission](https://www.nature.com/articles/s41598-021-93694-8.pdf)

Related claim IDs: ce4-olivine-norite-composition, ce4-vnis-minerals-and-chemistry, ce4-surface-origin-disagreement

## VNIS mineral and chemical estimates

Claim ID: ce4-vnis-minerals-and-chemistry

Zeng et al. report that plagioclase and pyroxene dominate, with little olivine, and that 50 of 86 observations show higher LCP than HCP in pyroxene. They estimate 7.42–18.82 wt% FeO and 1.48–2.1 wt% TiO2, with a low-medium Mg number (Mg # ~ 55).

Evidence: computed; assessment: source-linked.
Applicability: unspecified; Reviewed summary of the cited publications; no validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The chemical contents are quoted as ranges, the Mg number is approximate, and olivine content may be underestimated because of space weathering.

### Limitations

- The estimates describe the materials represented in the VNIS observations.

### Evidence records

- supports: [data/sites/change-4/evidence/ce4-zeng-2021-vnis-21days.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-zeng-2021-vnis-21days.json); json-pointer: /excerpts/0/quote.
  SHA-256: 9410246143d396cdc57cb1bb81d9a3e15d6b6ee2a3665f948075ebedaaa097f5
  Excerpt: We find that CE-4 materials are dominated by plagioclase and pyroxene and feature little olivine, with 50 of 86 observations showing higher LCP than HCP in pyroxene.
  Citation: Zeng Q, Chen S, Zhang Y, Mu Y, et al. (2021). Mineralogical and chemical properties inversed from 21-lunar-day VNIS observations taken during the Chang’E-4 mission. Scientific Reports 11, 15435.; excerpt locator: Abstract
  Source ce4-zeng-2021-vnis-21days: [Mineralogical and chemical properties inversed from 21-lunar-day VNIS observations taken during the Chang’E-4 mission](https://www.nature.com/articles/s41598-021-93694-8.pdf)
- supports: [data/sites/change-4/evidence/ce4-zeng-2021-vnis-21days.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-zeng-2021-vnis-21days.json); json-pointer: /excerpts/2/quote.
  SHA-256: 9410246143d396cdc57cb1bb81d9a3e15d6b6ee2a3665f948075ebedaaa097f5
  Excerpt: Estimates of chemical content are 7.42–18.82 wt% FeO and 1.48–2.1 wt% ­TiO2, with a low-medium Mg number (Mg # ~ 55).
  Citation: Zeng Q, Chen S, Zhang Y, Mu Y, et al. (2021). Mineralogical and chemical properties inversed from 21-lunar-day VNIS observations taken during the Chang’E-4 mission. Scientific Reports 11, 15435.; excerpt locator: Abstract
  Source ce4-zeng-2021-vnis-21days: [Mineralogical and chemical properties inversed from 21-lunar-day VNIS observations taken during the Chang’E-4 mission](https://www.nature.com/articles/s41598-021-93694-8.pdf)
- qualifies: [data/sites/change-4/evidence/ce4-zeng-2021-vnis-21days.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/change-4/evidence/ce4-zeng-2021-vnis-21days.json); json-pointer: /excerpts/1/quote.
  SHA-256: 9410246143d396cdc57cb1bb81d9a3e15d6b6ee2a3665f948075ebedaaa097f5
  Excerpt: In view of the effects of space weathering, olivine content may be underestimated,
  Citation: Zeng Q, Chen S, Zhang Y, Mu Y, et al. (2021). Mineralogical and chemical properties inversed from 21-lunar-day VNIS observations taken during the Chang’E-4 mission. Scientific Reports 11, 15435.; excerpt locator: Abstract
  Source ce4-zeng-2021-vnis-21days: [Mineralogical and chemical properties inversed from 21-lunar-day VNIS observations taken during the Chang’E-4 mission](https://www.nature.com/articles/s41598-021-93694-8.pdf)

Related claim IDs: ce4-spectral-origin-disagreement, ce4-olivine-norite-composition
