# Phone-sized draw time and a cheaper boot-print pass, 14 December 2026

Claude Sonnet 5.5 session `moon-twin-lead-1214e`. Branch `feat/phone-frame-time` from `e0af357`; it depends on no other open branch.

## What was measured

`tools/measure_frame_time.mjs` builds the production scene at 390 × 844 with a touch pointer, pixel ratio 2 (780 × 1688 buffer) and a 4× CPU throttle, then times 90 frames of a short walk at four fixed cameras. Each frame ends with a one-pixel readback.

**This is a stand-in, not a phone measurement.** The GPU was an Apple M1 Pro. No phone, tablet or modest laptop was measured. The numbers compare trees and settings; they give no device frame rate. The CPU throttle slows the page's JavaScript only, not the GPU.

Median draw time in ms, range over the four views, median of 3 runs each:

| Tree | Median | Note |
|---|---|---|
| `2f8e279` (before #35) | 6.9–7.5 | |
| `30031cd` (#35 stones) | 7.2–7.7 | the middle-distance stones are off on touch devices |
| `94a46d4` (#36 exposure, soil relief) | 10.8–12.0 | the main step |
| `e0af357` (main, #39) | 11.0–12.7 | two sessions of 3 runs |
| this branch | 9.7–11.0 | same session as the main row 11.0–12.2 |

Single-part removals on main, same method, each roughly 1–2 ms: added soil relief, boot-print smoothing loop, small craters. A pixel ratio of 1.5 instead of 2 saves about 2.3 ms. Run-to-run scatter is about 1 ms. The 90th percentile is 3–5 ms above the median; the largest single frames are 30–40 ms in every tree, including the one before #35.

## What changed

The ground shader visited up to 48 boot prints for every pixel inside their reach. The prints are now ordered into six compact groups of eight, each with a box widened by the per-print rejection radius. A pixel outside a box skips its eight prints. The result is a maximum over the set, so the order does not matter.

Four rendered frames (AS11-40-5878 and 5927 cameras, `ground-close`, `sandbox-footprint`) are pixel-identical to main. No parameter or physical principle changed, so the assumptions register is unchanged.

## Budget and what is open

The budget set for tonight was a median of 8 ms on this stand-in, about the level before #36. **It is not met** (9.7–11.0 ms). The remaining cost is the soil relief and crater shading that make the ground look like the photographs, so it was not cut without a device measurement.

The next lever is a lower pixel ratio on touch devices (1.5: about 2.3 ms less, visibly softer ground). Whether that is needed depends on a trial on a real phone. A walk on the live site on one phone, noting whether it is smooth, would settle it.

## Limits of the timing (review, night of 14 December)

- The page's own explorer is loaded first and only its document is replaced, so its timers or animation callbacks may still compete with the timed frames.
- Some headless browsers left over from earlier work were running on the machine during the night. The timings may be skewed by them.
