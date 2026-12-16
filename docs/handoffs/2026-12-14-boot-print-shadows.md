# Boot prints that shade themselves (2026-12-14, night)

Local branch `feat/boot-print-depth`, from `main` e0af357. Not pushed.

## What changed
- `explorer/footprints.mjs`: each route print now follows a line toward the Sun through its own height field
  (16 steps), so the walls and tread ribs cast shadows. The tread has flat ridges and grooves over 40 % of the
  rib spacing, box-filtered when small on screen. Depth (17 mm) and rib height (6.5 mm) are unchanged: the
  cast shadow supplies the depth seen in the photograph, within the reported 3 to 30 mm.
- The fill light inside the shadow (0.012) is chosen by eye against AS11-40-5878; it is not a measurement.
- Comparison image for AS11-40-5878, register entry, range check.

## Not done or not checked
- The ribs read fainter than in the photograph: at this pose the Sun runs nearly along them.
- The broken, lumpy margin of the photographed print is missing. Small stones still lie inside prints.
- Frame time was not measured. The march runs only on prints large enough on screen, so near views on phones
  carry the added cost.
- With the Sun below a few degrees the 16 steps are up to a few centimetres apart and can step over a rib.
  Shadow edges may shimmer when moving; that was not checked (still frames only).
- Seen only in one local render (Chrome, macOS, Metal) and the browser smoke test.

## Review follow-ups (15 December)
A language-model review of the diff (gpt-sol, job 221ca9be) rated useful, verdict fix first. Handling:
- Ridge sampling at low Sun: kept as a stated limit, now also in the assumptions register.
- Close-up cost on a phone: unmeasured on a phone. A phone-sized run on an Apple M1 Pro stand-in showed no added cost, with run-to-run spread of about 2 ms.
- Horizon rule at exactly zero Sun elevation: no change; the march and the early return both exclude a Sun at or below the horizon.
- Constants-only test: `tools/check_footprints.mjs` checks constants. The render regression (wall shadow, cross- against along-tread light, distance fade) is `tools/footprint_render_checks.mjs`, run by the browser smoke test; added 15 December on a separate branch (Codex build moon-1215b-shadowtest, WebUI review 41e59347). It fails when the march or the fade is removed.
- "From every point": reworded in the assumptions register to a 16-step approximation.
