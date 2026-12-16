# Lunokhod 1 soil mechanics

Penetrometer and track behaviour.

This reviewed lunar-site collection is a resource-retrieval prototype. No match means no matching indexed claim, not that a proposition is false. The index is not live telemetry, an independently validated answer system, or a complete account of the Moon.

Knowledge snapshot: sha256:a7832fbd8566422c0a5a4e4e2b4bf357f07e5fd556d90ddda96803eedb697b27
Review baseline: db265cd6a73c766c51ef8e8aa4eb68419fd29709

## Reported bearing-capacity ranges

Claim ID: l17-bearing-capacity

Basilevsky et al. (2015) report PROP bearing capacities of 0.04 to 1.44 kg/cm2, with a modal value close to 0.45 kg/cm2. Slyuta reports 19.6-98 kPa along the route and 2-3 kPa in the top 1 cm, while Basilevsky et al. (2021) report 19.6-98.1 kPa at up to 50 mm penetration and a most frequent class of 0.255–0.465 kg/cm2 (25.5–46.5 kPa).

Evidence: observation; assessment: source-linked.
Applicability: unspecified; Reviewed summary of the cited publications; no validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Basilevsky et al. (2015) cite estimated measurement accuracies of 5–10% of the measured values.

### Limitations

- A modal value and a most frequent class are different summaries.
- The excerpts do not show that all ranges cover the same depths or measurements.

### Evidence records

- supports: [data/sites/luna-17/evidence/l17-basilevsky-2015-geology.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-basilevsky-2015-geology.json); json-pointer: /excerpts/5/quote.
  SHA-256: d2ddb355002a6a2a52590d8a28a51ba934d0d667e93cb014494f2c53bda24eb9
  Excerpt: Measurements by the PROP instrument, which was part of the Lunokhod 1 payload, showed that the bearing capacity of the regolith along the traverse varied from 0.04 to 1.44 kg/cm2, with a modal value close to 0.45 kg/cm2.
  Citation: Basilevsky, A. T., Abdrakhimov, A. M., Head, J. W., Pieters, C. M., Wu, Y., Xiao, L. (2015). Geologic characteristics of the Luna 17/Lunokhod 1 and Chang'E-3/Yutu landing sites, Northwest Mare Imbrium of the Moon. Planetary and Space Science 117, 385-400.; excerpt locator: Section 2.3
  Source l17-basilevsky-2015-geology: [Geologic characteristics of the Luna 17/Lunokhod 1 and Chang'E-3/Yutu landing sites](https://doi.org/10.1016/j.pss.2015.08.006)
- supports: [data/sites/luna-17/evidence/l17-slyuta-2014-soil.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-slyuta-2014-soil.json); json-pointer: /excerpts/1/quote.
  SHA-256: cf2a4721226023069e687b53e5cbeb0b9024232bc00218fe406b76e9349f21ec
  Excerpt: В целом, по трассе Лунохода 1 не сущая способность в разных местах изменялась от 19.6 до 98 кПа. Несущая способность самого верх него слоя глубиной до 1 см оказалась достаточно малой, равной 2–3 кПа.
  Citation: Слюта Е. Н. (2014). Физико-механические свойства лунного грунта (обзор). Астрономический вестник 48(5), 358-382.; excerpt locator: Text on bearing capacity
  Source l17-slyuta-2014-soil: [Физико-механические свойства лунного грунта (обзор)](https://doi.org/10.7868/S0320930X14050053)
- supports: [data/sites/luna-17/evidence/l17-basilevsky-2021-track-strength.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-basilevsky-2021-track-strength.json); json-pointer: /excerpts/5/quote.
  SHA-256: 61afd0ddb08122677f5779c55988c3892e8181d7151bacbf11c85ec1738e2a49
  Excerpt: Фактический диапазон измерений ПрОП по трассе на глубине погружения штампа не более 50 мм составил 98.1–19.6 кПа.
  Citation: Базилевский А. Т., Маленков М. И., Волов В. А., Абдрахимов А. М., Козлова Н. А., Зубарев А. Э., Надеждина И. Е. (2021). Оценка прочности лунного грунта по глубине колеи колес луноходов. Астрономический вестник 55(4), 291-315.; excerpt locator: Comparison with PrOP (formula 33)
  Source l17-basilevsky-2021-track-strength: [Оценка прочности лунного грунта по глубине колеи колес луноходов](https://sciencejournals.ru/view-article/?j=astvest&y=2021&v=55&n=4&a=AstVest2104001Bazilevskii)
- supports: [data/sites/luna-17/evidence/l17-basilevsky-2021-track-strength.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-basilevsky-2021-track-strength.json); json-pointer: /excerpts/3/quote.
  SHA-256: 61afd0ddb08122677f5779c55988c3892e8181d7151bacbf11c85ec1738e2a49
  Excerpt: Наиболее часто встречается грунт с несущей способностью в диапазоне 0.255–0.465 кг/см2 (25.5–46.5 кПа)
  Citation: Базилевский А. Т., Маленков М. И., Волов В. А., Абдрахимов А. М., Козлова Н. А., Зубарев А. Э., Надеждина И. Е. (2021). Оценка прочности лунного грунта по глубине колеи колес луноходов. Астрономический вестник 55(4), 291-315.; excerpt locator: Text at Figure 12a
  Source l17-basilevsky-2021-track-strength: [Оценка прочности лунного грунта по глубине колеи колес луноходов](https://sciencejournals.ru/view-article/?j=astvest&y=2021&v=55&n=4&a=AstVest2104001Bazilevskii)
- qualifies: [data/sites/luna-17/evidence/l17-basilevsky-2015-geology.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-basilevsky-2015-geology.json); json-pointer: /excerpts/7/quote.
  SHA-256: d2ddb355002a6a2a52590d8a28a51ba934d0d667e93cb014494f2c53bda24eb9
  Excerpt: Accuracies of these measurements are estimated to be 5–10% of the measured values (Malenkov, personal communication). Values of these two parameters were found to decrease by a factor of 3–4 with an increase of the surface slope from ∼2 to 12°.
  Citation: Basilevsky, A. T., Abdrakhimov, A. M., Head, J. W., Pieters, C. M., Wu, Y., Xiao, L. (2015). Geologic characteristics of the Luna 17/Lunokhod 1 and Chang'E-3/Yutu landing sites, Northwest Mare Imbrium of the Moon. Planetary and Space Science 117, 385-400.; excerpt locator: Section 2.3
  Source l17-basilevsky-2015-geology: [Geologic characteristics of the Luna 17/Lunokhod 1 and Chang'E-3/Yutu landing sites](https://doi.org/10.1016/j.pss.2015.08.006)

Related claim IDs: l17-shear-resistance, l17-rut-derived-strength, l17-probe-coverage

## Penetration resistance range in a 2026 review

Claim ID: l17-bearing-range-2026-review

A secondary source, the 2026 review by Karimova et al., cites Basilevsky (2021) for penetration resistance of approximately 0.2 to 2.5 kg/cm2 from more than five hundred Lunokhod 1 penetrometer measurements. This range differs numerically from the 0.04 to 1.44 kg/cm2 bearing capacity that Basilevsky et al. (2015) report; the excerpts do not establish that the two are equivalent quantities, and they are not merged.

Evidence: historical-reconstruction; assessment: source-linked.
Applicability: unspecified; Reviewed summary of the cited publications; no validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The review gives an approximate range without uncertainty or depth.

### Limitations

- Secondary restatement, not an independent measurement.

### Evidence records

- supports: [data/sites/luna-17/evidence/l17-karimova-2026-review.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-karimova-2026-review.json); json-pointer: /excerpts/0/quote.
  SHA-256: 466a656bcfbeabd2da4a7fe5851d0187bb8e30a5821575f5436b8f5689b313e0
  Excerpt: Analysis of more than five hundred penetrometer measurements collected by Lunokhod 1 documented substantial spatial variability in regolith mechanical response, with penetration resistance values ranging from approximately 0.2 to 2.5 kilograms per square centimeter (Basilevsky 2021).
  Citation: Karimova, U., Yi, Y. & Min, K. (2026). Soviet Lunar Science in Context: From Luna to Artemis. Journal of Astronomy and Space Sciences 43(3), 129-146.; excerpt locator: Section 3.1, pages 134-135
  Source l17-karimova-2026-review: [review paper](https://www.janss.kr/download/download_pdf?pid=jass-43-3-129)
- qualifies: [data/sites/luna-17/evidence/l17-basilevsky-2015-geology.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-basilevsky-2015-geology.json); json-pointer: /excerpts/5/quote.
  SHA-256: d2ddb355002a6a2a52590d8a28a51ba934d0d667e93cb014494f2c53bda24eb9
  Excerpt: Measurements by the PROP instrument, which was part of the Lunokhod 1 payload, showed that the bearing capacity of the regolith along the traverse varied from 0.04 to 1.44 kg/cm2, with a modal value close to 0.45 kg/cm2.
  Citation: Basilevsky, A. T., Abdrakhimov, A. M., Head, J. W., Pieters, C. M., Wu, Y., Xiao, L. (2015). Geologic characteristics of the Luna 17/Lunokhod 1 and Chang'E-3/Yutu landing sites, Northwest Mare Imbrium of the Moon. Planetary and Space Science 117, 385-400.; excerpt locator: Section 2.3
  Source l17-basilevsky-2015-geology: [Geologic characteristics of the Luna 17/Lunokhod 1 and Chang'E-3/Yutu landing sites](https://doi.org/10.1016/j.pss.2015.08.006)

Related claim IDs: l17-bearing-capacity, l17-penetrometer-first-values

## Soil exposed during in-place turns

Claim ID: l17-exposed-soil

Slyuta reports that turning in place removed 8–10 cm of soil. The exposed soil had a bearing capacity of 100 kPa and rotational shear resistance of 6 kPa.

Evidence: observation; assessment: source-linked.
Applicability: unspecified; Reviewed summary of the cited publications; no validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The excerpt gives no uncertainties for the exposed-soil strength values.

### Limitations

- The values describe soil exposed by turning, not the intact surface.

### Evidence records

- supports: [data/sites/luna-17/evidence/l17-slyuta-2014-soil.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-slyuta-2014-soil.json); json-pointer: /excerpts/3/quote.
  SHA-256: cf2a4721226023069e687b53e5cbeb0b9024232bc00218fe406b76e9349f21ec
  Excerpt: В результате разворота снимался верхний слой грунта толщиной 8–10 см. Несущая способность вскрытого грунта обладала более вы сокими механическими свойствами по сравнению с грунтом на поверхности и составляла 100 кПа, а сопротивление вращательному срезу – 6 кПа.
  Citation: Слюта Е. Н. (2014). Физико-механические свойства лунного грунта (обзор). Астрономический вестник 48(5), 358-382.; excerpt locator: Text on in-place turns
  Source l17-slyuta-2014-soil: [Физико-механические свойства лунного грунта (обзор)](https://doi.org/10.7868/S0320930X14050053)

Related claim IDs: l17-bearing-capacity, l17-shear-resistance

## Preliminary strength values reported in 1971

Claim ID: l17-penetrometer-first-values

Johnson and Carrier quote the conclusions presented by Soviet representatives in May 1971: bearing strength from 0.2 to 1.0 kg/cm2 depending on terrain (most frequent 0.34 kg/cm2) and rotational shear from 0.02 to 0.09 kg/cm2 (most frequent 0.048 kg/cm2). The same list gives a fine-grained soil layer at least 50 - 100 mm thick.

Evidence: historical-reconstruction; assessment: source-linked.
Applicability: unspecified; Reviewed summary of the cited publications; no validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The report prints rotational shear 'strain'; Johnson and Carrier infer that shear strength is meant.

### Limitations

- Preliminary report giving second-hand values from presentations by Soviet representatives; they are not merged with other published ranges.

### Evidence records

- supports: [data/sites/luna-17/evidence/l17-johnson-1971-penetrometer.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-johnson-1971-penetrometer.json); json-pointer: /excerpts/0/quote.
  SHA-256: aa25a9935a24049bece304ed00c581c0ea55511cc44c5f7fa9436cf5f26ee03f
  Excerpt: The bearing strength of the soil varies depending on the terrain conditions from 0.2 to 1.0 kg/cm2 and rotational shear strain from 0.02 to 0.09 kg/cm2. The bearing strength of 0.34 kg/cm2 and rotational shear strain of 0.048 kg/cm2 are the most frequently occurring.
  Citation: Johnson, S. W., Carrier, W. D., III (1971). Soil mechanics results of Luna 16 and Lunokhod 1: a preliminary report. NASA TM X-67566, MSC-SM-71-3.; excerpt locator: PDF page 3, General conclusions, item 3
  Source l17-johnson-1971-penetrometer: [NASA TM X-67566 (NTRS 19720007196)](https://ntrs.nasa.gov/api/citations/19720007196/downloads/19720007196.pdf)
- supports: [data/sites/luna-17/evidence/l17-johnson-1971-penetrometer.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-johnson-1971-penetrometer.json); json-pointer: /excerpts/2/quote.
  SHA-256: aa25a9935a24049bece304ed00c581c0ea55511cc44c5f7fa9436cf5f26ee03f
  Excerpt: The layer of fine-grained soil has a thickness of at least 50 - 100 mm and is uniform in depth.
  Citation: Johnson, S. W., Carrier, W. D., III (1971). Soil mechanics results of Luna 16 and Lunokhod 1: a preliminary report. NASA TM X-67566, MSC-SM-71-3.; excerpt locator: PDF page 3, General conclusions, item 2
  Source l17-johnson-1971-penetrometer: [NASA TM X-67566 (NTRS 19720007196)](https://ntrs.nasa.gov/api/citations/19720007196/downloads/19720007196.pdf)
- supports: [data/sites/luna-17/evidence/l17-johnson-1971-penetrometer.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-johnson-1971-penetrometer.json); json-pointer: /excerpts/4/quote.
  SHA-256: aa25a9935a24049bece304ed00c581c0ea55511cc44c5f7fa9436cf5f26ee03f
  Excerpt: These reports, which were presented by representatives of the Academy of Science of the USSR, concentrated on mechanical and physical properties of the lunar soil.
  Citation: Johnson, S. W., Carrier, W. D., III (1971). Soil mechanics results of Luna 16 and Lunokhod 1: a preliminary report. NASA TM X-67566, MSC-SM-71-3.; excerpt locator: PDF page 2, Introduction
  Source l17-johnson-1971-penetrometer: [NASA TM X-67566 (NTRS 19720007196)](https://ntrs.nasa.gov/api/citations/19720007196/downloads/19720007196.pdf)
- qualifies: [data/sites/luna-17/evidence/l17-johnson-1971-penetrometer.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-johnson-1971-penetrometer.json); json-pointer: /excerpts/5/quote.
  SHA-256: aa25a9935a24049bece304ed00c581c0ea55511cc44c5f7fa9436cf5f26ee03f
  Excerpt: We infer that when they refer to rotational shear "strain" they actually mean rotational shear strength.
  Citation: Johnson, S. W., Carrier, W. D., III (1971). Soil mechanics results of Luna 16 and Lunokhod 1: a preliminary report. NASA TM X-67566, MSC-SM-71-3.; excerpt locator: PDF page 3, below item 4
  Source l17-johnson-1971-penetrometer: [NASA TM X-67566 (NTRS 19720007196)](https://ntrs.nasa.gov/api/citations/19720007196/downloads/19720007196.pdf)
- qualifies: [data/sites/luna-17/evidence/l17-johnson-1971-penetrometer.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-johnson-1971-penetrometer.json); json-pointer: /excerpts/3/quote.
  SHA-256: aa25a9935a24049bece304ed00c581c0ea55511cc44c5f7fa9436cf5f26ee03f
  Excerpt: it was announced that this unmanned vehicle had completed a 9200 meter closed-loop traverse during 6 months of lunar operations.
  Citation: Johnson, S. W., Carrier, W. D., III (1971). Soil mechanics results of Luna 16 and Lunokhod 1: a preliminary report. NASA TM X-67566, MSC-SM-71-3.; excerpt locator: PDF page 3, Analysis of Lunokhod penetrometer results
  Source l17-johnson-1971-penetrometer: [NASA TM X-67566 (NTRS 19720007196)](https://ntrs.nasa.gov/api/citations/19720007196/downloads/19720007196.pdf)

Related claim IDs: l17-bearing-capacity, l17-shear-resistance

## Lunokhod 1 penetrometer dimensions

Claim ID: l17-penetrometer-geometry

Johnson and Carrier tabulate the Lunokhod 1 penetrometer as having a 5.0 cm cone base diameter, 4.4 cm cone height, 60° cone angle and 7.0 cm vane diameter, with a penetration effort in excess of 20 kg, 10.0 cm maximum penetration depth and vane rotation up to 90°.

Evidence: historical-reconstruction; assessment: source-linked.
Applicability: unspecified; Reviewed summary of the cited publications; no validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The table gives no tolerances.

### Limitations

- The table is marked as modified from a NASA photograph; it is not an instrument drawing.

### Evidence records

- supports: [data/sites/luna-17/evidence/l17-johnson-1971-penetrometer.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-johnson-1971-penetrometer.json); json-pointer: /excerpts/1/quote.
  SHA-256: aa25a9935a24049bece304ed00c581c0ea55511cc44c5f7fa9436cf5f26ee03f
  Excerpt: Diameter of cone base 5.0 cm Height of cone 4.4 cm Angle of cone 60° Diameter of vanes 7.0 cm Penetration effort in excess of 20 kg Maximum penetration depth 10.0 cm Angle of turn of vanes up to 90°
  Citation: Johnson, S. W., Carrier, W. D., III (1971). Soil mechanics results of Luna 16 and Lunokhod 1: a preliminary report. NASA TM X-67566, MSC-SM-71-3.; excerpt locator: PDF page 4, Table 1 (modified from NASA photograph S-71-34018)
  Source l17-johnson-1971-penetrometer: [NASA TM X-67566 (NTRS 19720007196)](https://ntrs.nasa.gov/api/citations/19720007196/downloads/19720007196.pdf)
- supports: [data/sites/luna-17/evidence/l17-johnson-1971-penetrometer.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-johnson-1971-penetrometer.json); json-pointer: /excerpts/6/quote.
  SHA-256: aa25a9935a24049bece304ed00c581c0ea55511cc44c5f7fa9436cf5f26ee03f
  Excerpt: The penetrometer on Lunokhod-1 has the characteristics shown in Table 1:
  Citation: Johnson, S. W., Carrier, W. D., III (1971). Soil mechanics results of Luna 16 and Lunokhod 1: a preliminary report. NASA TM X-67566, MSC-SM-71-3.; excerpt locator: PDF page 3, last paragraph
  Source l17-johnson-1971-penetrometer: [NASA TM X-67566 (NTRS 19720007196)](https://ntrs.nasa.gov/api/citations/19720007196/downloads/19720007196.pdf)

Related claim IDs: l17-probe-coverage

## PrOP sampling along the traverse

Claim ID: l17-probe-coverage

Basilevsky et al. (2021) report PrOP measurements every 15-30 m along the Lunokhod 1 route and 537 cycles in all. Slyuta reports 327 measurements of mechanical properties with the rover's cone-vane penetrometer along 5224 m of the route.

Evidence: historical-reconstruction; assessment: source-linked.
Applicability: unspecified; Reviewed summary of the cited publications; no validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The excerpts do not establish whether the two accounts use identical criteria for counting a measurement or cycle.

### Limitations

- Only Slyuta's account states a route length (5224 m); the account reporting 537 cycles does not.

### Evidence records

- supports: [data/sites/luna-17/evidence/l17-basilevsky-2021-track-strength.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-basilevsky-2021-track-strength.json); json-pointer: /excerpts/2/quote.
  SHA-256: 61afd0ddb08122677f5779c55988c3892e8181d7151bacbf11c85ec1738e2a49
  Excerpt: По трассе движения Лунохода-1 измерения проводились через каждые 15–30 м пути, а общее количество циклов измерений составило 537 (Леонович и др., 1978).
  Citation: Базилевский А. Т., Маленков М. И., Волов В. А., Абдрахимов А. М., Козлова Н. А., Зубарев А. Э., Надеждина И. Е. (2021). Оценка прочности лунного грунта по глубине колеи колес луноходов. Астрономический вестник 55(4), 291-315.; excerpt locator: Section comparing with PrOP, after Fig. 11
  Source l17-basilevsky-2021-track-strength: [Оценка прочности лунного грунта по глубине колеи колес луноходов](https://sciencejournals.ru/view-article/?j=astvest&y=2021&v=55&n=4&a=AstVest2104001Bazilevskii)
- supports: [data/sites/luna-17/evidence/l17-slyuta-2014-soil.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-slyuta-2014-soil.json); json-pointer: /excerpts/0/quote.
  SHA-256: cf2a4721226023069e687b53e5cbeb0b9024232bc00218fe406b76e9349f21ec
  Excerpt: по трассе лунохода протяженностью 5224 м у западного побережья Моря Дождей было выполнено 327 измерений механических свойств лунного грунта (Леонович и др., 1971).
  Citation: Слюта Е. Н. (2014). Физико-механические свойства лунного грунта (обзор). Астрономический вестник 48(5), 358-382.; excerpt locator: Text near Figure 12
  Source l17-slyuta-2014-soil: [Физико-механические свойства лунного грунта (обзор)](https://doi.org/10.7868/S0320930X14050053)
- supports: [data/sites/luna-17/evidence/l17-slyuta-2014-soil.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-slyuta-2014-soil.json); json-pointer: /excerpts/5/quote.
  SHA-256: cf2a4721226023069e687b53e5cbeb0b9024232bc00218fe406b76e9349f21ec
  Excerpt: С помощью конусно лопастного штампа (ко нического пенетрометра), установленного на Лу ноходе 1,
  Citation: Слюта Е. Н. (2014). Физико-механические свойства лунного грунта (обзор). Астрономический вестник 48(5), 358-382.; excerpt locator: penetrometer paragraph
  Source l17-slyuta-2014-soil: [Физико-механические свойства лунного грунта (обзор)](https://doi.org/10.7868/S0320930X14050053)

Related claim IDs: l17-bearing-capacity, l17-primary-records-missing

## Strength inferred from wheel ruts

Claim ID: l17-rut-derived-strength

Basilevsky et al. (2021) report Lunokhod 1 rut depths of 9–49 mm (mean 24 mm) and infer strength of 9.8–23.4 kPa (mean 16.9 kPa). The same study reports a higher PrOP range of 19.6-98.1 kPa at up to 50 mm penetration, though the ranges overlap.

Evidence: computed; assessment: source-linked.
Applicability: unspecified; Reviewed summary of the cited publications; no validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The excerpts give ranges and means but no uncertainty for the rut-based estimate.

### Limitations

- Rut-derived strength and PrOP readings come from different methods.

### Evidence records

- supports: [data/sites/luna-17/evidence/l17-basilevsky-2021-track-strength.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-basilevsky-2021-track-strength.json); json-pointer: /excerpts/0/quote.
  SHA-256: 61afd0ddb08122677f5779c55988c3892e8181d7151bacbf11c85ec1738e2a49
  Excerpt: Они оказались равными 9–49 мм (среднее 24 мм) для Лунохода-1, и 12–32 мм (среднее 21 мм) для Лунохода-2, то есть близки друг к другу.
  Citation: Базилевский А. Т., Маленков М. И., Волов В. А., Абдрахимов А. М., Козлова Н. А., Зубарев А. Э., Надеждина И. Е. (2021). Оценка прочности лунного грунта по глубине колеи колес луноходов. Астрономический вестник 55(4), 291-315.; excerpt locator: Abstract
  Source l17-basilevsky-2021-track-strength: [Оценка прочности лунного грунта по глубине колеи колес луноходов](https://sciencejournals.ru/view-article/?j=astvest&y=2021&v=55&n=4&a=AstVest2104001Bazilevskii)
- supports: [data/sites/luna-17/evidence/l17-basilevsky-2021-track-strength.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-basilevsky-2021-track-strength.json); json-pointer: /excerpts/1/quote.
  SHA-256: 61afd0ddb08122677f5779c55988c3892e8181d7151bacbf11c85ec1738e2a49
  Excerpt: Разброс значений прочности по трассе Лунохода-1 оказался равным 9.8–23.4 кПа (среднее 16.9 кПа),
  Citation: Базилевский А. Т., Маленков М. И., Волов В. А., Абдрахимов А. М., Козлова Н. А., Зубарев А. Э., Надеждина И. Е. (2021). Оценка прочности лунного грунта по глубине колеи колес луноходов. Астрономический вестник 55(4), 291-315.; excerpt locator: Abstract
  Source l17-basilevsky-2021-track-strength: [Оценка прочности лунного грунта по глубине колеи колес луноходов](https://sciencejournals.ru/view-article/?j=astvest&y=2021&v=55&n=4&a=AstVest2104001Bazilevskii)
- qualifies: [data/sites/luna-17/evidence/l17-basilevsky-2021-track-strength.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-basilevsky-2021-track-strength.json); json-pointer: /excerpts/5/quote.
  SHA-256: 61afd0ddb08122677f5779c55988c3892e8181d7151bacbf11c85ec1738e2a49
  Excerpt: Фактический диапазон измерений ПрОП по трассе на глубине погружения штампа не более 50 мм составил 98.1–19.6 кПа.
  Citation: Базилевский А. Т., Маленков М. И., Волов В. А., Абдрахимов А. М., Козлова Н. А., Зубарев А. Э., Надеждина И. Е. (2021). Оценка прочности лунного грунта по глубине колеи колес луноходов. Астрономический вестник 55(4), 291-315.; excerpt locator: Comparison with PrOP (formula 33)
  Source l17-basilevsky-2021-track-strength: [Оценка прочности лунного грунта по глубине колеи колес луноходов](https://sciencejournals.ru/view-article/?j=astvest&y=2021&v=55&n=4&a=AstVest2104001Bazilevskii)
- qualifies: [data/sites/luna-17/evidence/l17-basilevsky-2021-track-strength.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-basilevsky-2021-track-strength.json); json-pointer: /excerpts/6/quote.
  SHA-256: 61afd0ddb08122677f5779c55988c3892e8181d7151bacbf11c85ec1738e2a49
  Excerpt: Измеренная глубина колеи минимальна и, соответственно прочность грунта на сжатие максимальна в непосредственной близости (10–20 м) от посадочных платформ Луны-17 и Луны-21. Очевидно, это связано с раздуванием выхлопными газами садящихся аппаратов верхнего, наиболее рыхлого слоя грунта.
  Citation: Базилевский А. Т., Маленков М. И., Волов В. А., Абдрахимов А. М., Козлова Н. А., Зубарев А. Э., Надеждина И. Е. (2021). Оценка прочности лунного грунта по глубине колеи колес луноходов. Астрономический вестник 55(4), 291-315.; excerpt locator: Conclusions
  Source l17-basilevsky-2021-track-strength: [Оценка прочности лунного грунта по глубине колеи колес луноходов](https://sciencejournals.ru/view-article/?j=astvest&y=2021&v=55&n=4&a=AstVest2104001Bazilevskii)

Related claim IDs: l17-bearing-capacity, l17-shallow-ruts-near-lander

## Shallowest ruts near landing platforms

Claim ID: l17-shallow-ruts-near-lander

Basilevsky et al. (2021) report the shallowest ruts and highest inferred compressive strength within 10–20 m of the Luna 17 and Luna 21 landing platforms. They attribute this pattern to engine exhaust removing the loosest upper soil.

Evidence: observation; assessment: source-linked.
Applicability: unspecified; Reviewed summary of the cited publications; no validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The excerpt attributes the pattern to exhaust but does not quantify the amount of soil removed.

### Limitations

- The cited conclusion covers both landing sites.
- The exhaust explanation is an interpretation of the rut pattern.

### Evidence records

- supports: [data/sites/luna-17/evidence/l17-basilevsky-2021-track-strength.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-basilevsky-2021-track-strength.json); json-pointer: /excerpts/6/quote.
  SHA-256: 61afd0ddb08122677f5779c55988c3892e8181d7151bacbf11c85ec1738e2a49
  Excerpt: Измеренная глубина колеи минимальна и, соответственно прочность грунта на сжатие максимальна в непосредственной близости (10–20 м) от посадочных платформ Луны-17 и Луны-21. Очевидно, это связано с раздуванием выхлопными газами садящихся аппаратов верхнего, наиболее рыхлого слоя грунта.
  Citation: Базилевский А. Т., Маленков М. И., Волов В. А., Абдрахимов А. М., Козлова Н. А., Зубарев А. Э., Надеждина И. Е. (2021). Оценка прочности лунного грунта по глубине колеи колес луноходов. Астрономический вестник 55(4), 291-315.; excerpt locator: Conclusions
  Source l17-basilevsky-2021-track-strength: [Оценка прочности лунного грунта по глубине колеи колес луноходов](https://sciencejournals.ru/view-article/?j=astvest&y=2021&v=55&n=4&a=AstVest2104001Bazilevskii)

Related claim IDs: l17-rut-derived-strength, l17-landing-and-deployment

## Reported shear and cohesion summaries

Claim ID: l17-shear-resistance

Basilevsky et al. (2015) report shear strength between 0.02 and 0.1 kg/cm2, with a modal value close to 0.05 kg/cm2, while Slyuta reports rotational shear resistance of 2-9 kPa. Basilevsky et al. (2021) report a most frequent in-situ cohesion class of 3.95–5.95 kPa with frequency 0.6.

Evidence: observation; assessment: source-linked.
Applicability: unspecified; Reviewed summary of the cited publications; no validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Basilevsky et al. (2015) cite estimated measurement accuracies of 5–10% of the measured values.

### Limitations

- The sources use different parameter labels and report ranges, a modal value, or a frequency class.

### Evidence records

- supports: [data/sites/luna-17/evidence/l17-basilevsky-2015-geology.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-basilevsky-2015-geology.json); json-pointer: /excerpts/6/quote.
  SHA-256: d2ddb355002a6a2a52590d8a28a51ba934d0d667e93cb014494f2c53bda24eb9
  Excerpt: The shear strength of the regolith material was found to be between 0.02 and 0.1 kg/cm2, with a modal value close to 0.05 kg/cm2 (Leonovich et al., 1978).
  Citation: Basilevsky, A. T., Abdrakhimov, A. M., Head, J. W., Pieters, C. M., Wu, Y., Xiao, L. (2015). Geologic characteristics of the Luna 17/Lunokhod 1 and Chang'E-3/Yutu landing sites, Northwest Mare Imbrium of the Moon. Planetary and Space Science 117, 385-400.; excerpt locator: Section 2.3
  Source l17-basilevsky-2015-geology: [Geologic characteristics of the Luna 17/Lunokhod 1 and Chang'E-3/Yutu landing sites](https://doi.org/10.1016/j.pss.2015.08.006)
- supports: [data/sites/luna-17/evidence/l17-slyuta-2014-soil.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-slyuta-2014-soil.json); json-pointer: /excerpts/2/quote.
  SHA-256: cf2a4721226023069e687b53e5cbeb0b9024232bc00218fe406b76e9349f21ec
  Excerpt: Сопротивление вращательному срезу в местах измерений по трассе Лунохода 1 изменялось в пределах от 2 до 9 кПа.
  Citation: Слюта Е. Н. (2014). Физико-механические свойства лунного грунта (обзор). Астрономический вестник 48(5), 358-382.; excerpt locator: Text on rotational shear
  Source l17-slyuta-2014-soil: [Физико-механические свойства лунного грунта (обзор)](https://doi.org/10.7868/S0320930X14050053)
- supports: [data/sites/luna-17/evidence/l17-basilevsky-2021-track-strength.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-basilevsky-2021-track-strength.json); json-pointer: /excerpts/4/quote.
  SHA-256: 61afd0ddb08122677f5779c55988c3892e8181d7151bacbf11c85ec1738e2a49
  Excerpt: Как видно из графика рис. 12б, наибольшей частоте 0.6 соответствовал диапазон измерений 0.0395–0.0595 кГ/см2 (3.95–5.95 кПа).
  Citation: Базилевский А. Т., Маленков М. И., Волов В. А., Абдрахимов А. М., Козлова Н. А., Зубарев А. Э., Надеждина И. Е. (2021). Оценка прочности лунного грунта по глубине колеи колес луноходов. Астрономический вестник 55(4), 291-315.; excerpt locator: Text at Figure 12b
  Source l17-basilevsky-2021-track-strength: [Оценка прочности лунного грунта по глубине колеи колес луноходов](https://sciencejournals.ru/view-article/?j=astvest&y=2021&v=55&n=4&a=AstVest2104001Bazilevskii)
- qualifies: [data/sites/luna-17/evidence/l17-basilevsky-2015-geology.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-basilevsky-2015-geology.json); json-pointer: /excerpts/7/quote.
  SHA-256: d2ddb355002a6a2a52590d8a28a51ba934d0d667e93cb014494f2c53bda24eb9
  Excerpt: Accuracies of these measurements are estimated to be 5–10% of the measured values (Malenkov, personal communication). Values of these two parameters were found to decrease by a factor of 3–4 with an increase of the surface slope from ∼2 to 12°.
  Citation: Basilevsky, A. T., Abdrakhimov, A. M., Head, J. W., Pieters, C. M., Wu, Y., Xiao, L. (2015). Geologic characteristics of the Luna 17/Lunokhod 1 and Chang'E-3/Yutu landing sites, Northwest Mare Imbrium of the Moon. Planetary and Space Science 117, 385-400.; excerpt locator: Section 2.3
  Source l17-basilevsky-2015-geology: [Geologic characteristics of the Luna 17/Lunokhod 1 and Chang'E-3/Yutu landing sites](https://doi.org/10.1016/j.pss.2015.08.006)
- supports: [data/sites/luna-17/evidence/l17-basilevsky-2021-track-strength.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-basilevsky-2021-track-strength.json); json-pointer: /excerpts/8/quote.
  SHA-256: 61afd0ddb08122677f5779c55988c3892e8181d7151bacbf11c85ec1738e2a49
  Excerpt: доказали близкое соответствие величины сцепления (когезии) грунта в Море Дождей и в Море Изобилия. В Море Дождей этот параметр лунного грунта измеряли в естественном залегании с помощью ПрОП
  Citation: Базилевский А. Т., Маленков М. И., Волов В. А., Абдрахимов А. М., Козлова Н. А., Зубарев А. Э., Надеждина И. Е. (2021). Оценка прочности лунного грунта по глубине колеи колес луноходов. Астрономический вестник 55(4), 291-315.; excerpt locator: discussion of cohesion, text before figure 12б
  Source l17-basilevsky-2021-track-strength: [Оценка прочности лунного грунта по глубине колеи колес луноходов](https://sciencejournals.ru/view-article/?j=astvest&y=2021&v=55&n=4&a=AstVest2104001Bazilevskii)

Related claim IDs: l17-bearing-capacity, l17-strength-on-slopes, l17-exposed-soil

## Lower bearing capacity and shear strength on slopes

Claim ID: l17-strength-on-slopes

Basilevsky et al. (2015) report that regolith bearing capacity and shear strength decreased by a factor of 3–4 as surface slope increased from ∼2 to 12°.

Evidence: observation; assessment: source-linked.
Applicability: unspecified; Reviewed summary of the cited publications; no validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Measurement accuracies are estimated at 5–10% of the measured values, with no separate uncertainty given for the factor of decrease.

### Limitations

- The excerpt does not specify whether this relationship holds outside the reported slope interval.

### Evidence records

- supports: [data/sites/luna-17/evidence/l17-basilevsky-2015-geology.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-basilevsky-2015-geology.json); json-pointer: /excerpts/7/quote.
  SHA-256: d2ddb355002a6a2a52590d8a28a51ba934d0d667e93cb014494f2c53bda24eb9
  Excerpt: Accuracies of these measurements are estimated to be 5–10% of the measured values (Malenkov, personal communication). Values of these two parameters were found to decrease by a factor of 3–4 with an increase of the surface slope from ∼2 to 12°.
  Citation: Basilevsky, A. T., Abdrakhimov, A. M., Head, J. W., Pieters, C. M., Wu, Y., Xiao, L. (2015). Geologic characteristics of the Luna 17/Lunokhod 1 and Chang'E-3/Yutu landing sites, Northwest Mare Imbrium of the Moon. Planetary and Space Science 117, 385-400.; excerpt locator: Section 2.3
  Source l17-basilevsky-2015-geology: [Geologic characteristics of the Luna 17/Lunokhod 1 and Chang'E-3/Yutu landing sites](https://doi.org/10.1016/j.pss.2015.08.006)
- supports: [data/sites/luna-17/evidence/l17-basilevsky-2015-geology.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-basilevsky-2015-geology.json); json-pointer: /excerpts/5/quote.
  SHA-256: d2ddb355002a6a2a52590d8a28a51ba934d0d667e93cb014494f2c53bda24eb9
  Excerpt: Measurements by the PROP instrument, which was part of the Lunokhod 1 payload, showed that the bearing capacity of the regolith along the traverse varied from 0.04 to 1.44 kg/cm2, with a modal value close to 0.45 kg/cm2.
  Citation: Basilevsky, A. T., Abdrakhimov, A. M., Head, J. W., Pieters, C. M., Wu, Y., Xiao, L. (2015). Geologic characteristics of the Luna 17/Lunokhod 1 and Chang'E-3/Yutu landing sites, Northwest Mare Imbrium of the Moon. Planetary and Space Science 117, 385-400.; excerpt locator: Section 2.3
  Source l17-basilevsky-2015-geology: [Geologic characteristics of the Luna 17/Lunokhod 1 and Chang'E-3/Yutu landing sites](https://doi.org/10.1016/j.pss.2015.08.006)
- supports: [data/sites/luna-17/evidence/l17-basilevsky-2015-geology.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-basilevsky-2015-geology.json); json-pointer: /excerpts/6/quote.
  SHA-256: d2ddb355002a6a2a52590d8a28a51ba934d0d667e93cb014494f2c53bda24eb9
  Excerpt: The shear strength of the regolith material was found to be between 0.02 and 0.1 kg/cm2, with a modal value close to 0.05 kg/cm2 (Leonovich et al., 1978).
  Citation: Basilevsky, A. T., Abdrakhimov, A. M., Head, J. W., Pieters, C. M., Wu, Y., Xiao, L. (2015). Geologic characteristics of the Luna 17/Lunokhod 1 and Chang'E-3/Yutu landing sites, Northwest Mare Imbrium of the Moon. Planetary and Space Science 117, 385-400.; excerpt locator: Section 2.3
  Source l17-basilevsky-2015-geology: [Geologic characteristics of the Luna 17/Lunokhod 1 and Chang'E-3/Yutu landing sites](https://doi.org/10.1016/j.pss.2015.08.006)

Related claim IDs: l17-bearing-capacity, l17-shear-resistance, l17-traverse-relief
