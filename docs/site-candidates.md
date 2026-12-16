# Three further landing sites: sources, terrain and rights

Checked on 2026-12-16 by session moon-sites-lead-1216 (Claude Sonnet) for the [site playbook](site-playbook.md). **Status: the owner confirmed these three sites on 2026-12-16 (card 20261216-074057-d89e). T1 is built; see the [site page](sites.html).**

Two levels of checking are used. **Checked**: the lead fetched the page or the file header directly. **Reported**: a research subagent read the page through a summarising fetch; recheck before a value enters the [assumptions register](assumptions.html).

## Proposed sites

| Id (draft) | Site | Country, year | Lander, latitude and east longitude (°) | Terrain for T1 |
| --- | --- | --- | --- | --- |
| `luna-17` | Luna 17 / Lunokhod 1, Mare Imbrium | USSR, 1970 | 38.23764 N, −35.00163 (LROC, Mean Earth/polar axis; reported) | SLDEM2015, 512 pixels per degree, about 59 m. No LROC NAC DTM found |
| `change-4` | Chang'e 4 / Yutu-2, Von Kármán | China, 2019 | −45.4561, 177.5885 (LROC; checked) | [NAC_DTM_CHANGE4](https://data.lroc.im-ldi.com/lroc/view_rdr/NAC_DTM_CHANGE4), 5 m, 48,057,695 bytes (size checked) |
| `chandrayaan-3` | Chandrayaan-3 / Vikram | India, 2023 | −69.3741, 32.32 (LROC, frame not stated; checked) | [NAC_DTM_VIKRAMSITE1](https://data.lroc.im-ldi.com/lroc/view_rdr/NAC_DTM_VIKRAMSITE1), 3 m, 487,659,274 bytes (size checked), made from images taken before the landing |

Position sources: [LROC image 938](https://lroc.im-ldi.com/images/938), [LROC image 1100](https://lroc.im-ldi.com/images/1100), [LROC image 1314](https://lroc.im-ldi.com/images/1314). The same values are already in the repository's [surface events](../data/missions/surface-events.csv), taken from NSSDC.

These ids are a draft for review. They are not yet the stable ids the owner asked to have drafted for reflectors, landing sites and events.

## Limits of each site

- **Luna 17:** there is no close terrain. The height grid cannot show the rover or its track. A research stereo DTM is described in [EPSC 2012-477](https://meetingorganizer.copernicus.org/EPSC2012/EPSC2012-477.pdf); no public download was found (reported).
- **Chang'e 4:** a Chinese team gives 45.4446 S, 177.5991 E ([Liu et al. 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6760200/), reported). This differs from the LROC position by several hundred metres. The site plan uses the LROC value and records the difference.
- **Chandrayaan-3:** the DTM predates the landing and has no-data gaps from about 680 m from the lander, so the regional grid stops at 660 m. At the lander it reads 531.9 m; the LROC page prints 532 m.
- **Source files:** not kept in the repository. The window used for Luna 17 is bytes of rows 11035 to 11254 of the SLDEM2015 tile.

## Traverses

No LROC shapefile with a rover route, comparable to the Apollo 11 one, was found for any of the three (not an exhaustive catalogue search). T1 therefore carries **empty traverse lists**. Published routes (Karachevtseva et al. 2013 for Lunokhod 1; Ding et al. 2022 for Yutu-2; post-flight analyses for Pragyan) have no confirmed reuse licence and are not copied.

## Rights

| Component | Terms | Account needed |
| --- | --- | --- |
| LROC PDS products (DTMs, orthoimages) | public domain ([LROC terms](https://lroc.im-ldi.com/about/terms)); website images and Featured Sites are copyrighted | no |
| SLDEM2015, LOLA (PDS Geosciences) | NASA PDS archive; cite the product | no |
| Roscosmos / IKI archives | no terms found | unknown |
| CNSA / GRAS | terms page not readable; registration appears required (reported, not confirmed) | probably |
| ISRO PRADAN | registration for data access ([ISRO](https://www.isro.gov.in/ISRO_EN/Release_of_Chandrayaan-3_science_data_to_the_Scientific_Community.html), reported); copyright held by ISRO (not confirmed) | yes |

T1 uses only the first two rows. No account is needed and none is created.

## For later tiers and the environment work (reported)

- Lunokhod 1's reflector was located from LRO images in March 2010 and then ranged ([arXiv:1009.5720](https://arxiv.org/abs/1009.5720)).
- The Chang'e 4 lander's LND dosimeter was built at Kiel University ([DLR](https://www.dlr.de/en/latest/news/2020/03/20200925_how-intense-and-dangerous-is-cosmic-radiation-on-the-moon)).
- ChaSTE measured the top ~100 mm with 10 sensors ([Commun. Earth Environ. 2025](https://www.nature.com/articles/s43247-025-02114-6); licence CC BY-NC-ND 4.0, so its figures are not adapted).
