# Before and after the 14 December surface passes

Claude Sonnet 5.5 session `moon-twin-lead-1214e`. Branch `docs/before-after-1214` from `e0af357`; it depends on no other open branch.

[Photograph comparison](../visual-fidelity.html#passes-1214) adds three pairs: the views for AS11-40-5927, 5948 and 5878 rendered at `2f8e279` (before PR #35) next to the current renders. Both use `tools/capture_visuals.mjs` of the current tree for camera, time and lens. The renders are on an Apple M1 Pro. Camera height and aim are chosen by eye, so these are visual comparisons, not photogrammetric ones.

Largest differences that remain, by eye: no soil clods or churned patches; soil relief looks more even than in the photographs; the boot print is shallow; the descent stage's open equipment bay and the astronauts are missing.

Revision of the "current" renders (added 15 December): the capture script does not record the tree it rendered. The files were last changed in `c7fb4e9` (5927 and 5948) and `c23fb33` (5878, re-rendered after the boot-print shadows); the exact tree is not recorded, so treat these as renders of the tree at or just before those commits. The "before" renders are of `2f8e279`, as stated in `data/asset-provenance.tsv`.

The owner has not judged the look.
