# Plan of the round · Earth Twin and Moon Twin · 22 December 2026

By twins-lead-1222, from [the state page](2026-12-22-earth-moon-state.md). A proposal until NumberOne confirms the order. One package, one pull request per repository it touches. Codex builds; this session checks, tests in a browser at desktop and phone width, and commits. Push and merge only by UW's go cards, bundled.

| Order | Package | Line | Content | Fails if |
| --- | --- | --- | --- | --- |
| 1 | **Point Nemo in Earth Twin** | Context, experience | A place a visitor can go to, by link and from the globe. Card: point and alternative, three nearest islands, depth, currents and water temperature, spacecraft re-entries, link to Moon Twin. Each value marked measured, modelled, computed or drawn, with source and date. | Stored outlines no longer give the stated distances; a value has no source; keyboard or 390 px use breaks |
| 2 | **Both globes recover and explain themselves** | Experience | A visible first hint, a fallback link that survives a script failure, Earth retry after a failed load, reduced motion | Browser tests with blocked files and reduced motion |
| 3 | **One way of writing cross-links** | Crosslinks | Small format in moon-commons (phenomenon id, UTC, place, target); first phenomenon day and night at the same instant, Moon → Earth added | A link from any of the three does not resolve against shared examples |
| 4 | **Places keep their sources** | Context | Earth's 93 labels carry their reference into a short card | A shown place lacks its reference |
| 5 | **Lighter Earth entrance** | Experience | Studies load on demand; offline package stays | Entrance transfer is not clearly below today's 2.9 MB compressed |

Package 1 is the target for UW's go by Wednesday 23 December, noon. Currents, temperature and re-entry counts are shown only once checked against their sources; otherwise the card says what is missing.

Not in this round: merging Moon Twin [PR #62](https://github.com/uwarring82/moon-twin/pull/62) (needs a person's review), tides and eclipses links (after package 3).
