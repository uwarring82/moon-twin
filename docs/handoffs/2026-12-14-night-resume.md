# Resume point: night of 14 December

Claude Sonnet 5.5 session `moon-twin-lead-1214e`. This follows [the earlier resume note](2026-12-14-resume.md).

### How to resume (moon-twin-lead-1214e, 2026-12-14)

**Start here.** PR #39 is merged and verified on the live site: 539 of 540 files identical (the one missing file is a hidden tool setting that is not served), and the browser smoke test passed. That checks deployment, not how the changes look.

Three local branches wait for the owner's approval to push. No code in one depends on another:

1. `docs/resume-1214d`: the two resume notes.
2. `feat/phone-frame-time` (`1d4331e`): cheaper boot-print shading (four rendered test frames are pixel-identical to main), and `tools/measure_frame_time.mjs`. Its handoff is `2026-12-14-phone-frame-time.md`.
3. `docs/before-after-1214` (`aa13980`): the three Apollo viewpoints before and after the surface passes. Its handoff is `2026-12-15-before-after.md`.

All three regenerate the metadata files and conflict there with each other. After the first is merged, merge main into the next, rerun `tools/build_knowledge.py` and `tools/build_metadata.py`, and run the checks before offering it.

**Not measured or judged**

- No phone or modest computer was measured. A phone-sized stand-in run on an Apple M1 Pro took 9.7-11.0 ms per frame, above the 8 ms budget set for it.
- The owner has not judged the look against the photographs.

**Next**

1. Soil clods beside boot prints. The [Apollo 11 Preliminary Science Report, NASA SP-214](https://ntrs.nasa.gov/citations/19700000726), reports that kicked soil tended to form clods about 5-10 mm in size (Soil Mechanics chapter, page 103), with most material landing radially away from the boots (page 102), and that natural clods crumbled under the boots (page 120). A drafted module exists but is not integrated or tested; its clods are 12-50 mm across, too large for that source.
2. Open equipment bay on the descent stage.
3. Original sources in the non-WebGL fallback.
4. A deeper, sharper boot print: by eye the largest difference left in the AS11-40-5878 pair.
