# Moonwalk radio in the originals panel

14 December 2026 · agent implementation (Claude); no human review yet.

[Assumption](../assumptions.html#radio-timing) · [Index](../../data/originals/apollo11-radio.json)

## What changed

- The "Original photos" menu plays NASA's public-affairs loop from the selected
  moonwalk time, and can move the scene's time with the recording. Audio streams
  from the Internet Archive and is fetched only on pressing play.
- `tools/align_apollo11_radio.py` fits each file's start and speed against the 1969
  air-to-ground transcript.
- The transcript and the recordings are registered in `data/sources.tsv`.

## Limits

- Nobody has listened to check the fitted times. File 175-AAA is good to about 2 s,
  file 174-AAA (first 24 minutes of the moonwalk) only to about 10 s.
- The loop includes the mission commentator. The transcript is linked as a whole,
  not shown line by line.
- 16 mm film and television are not included yet.

## Next

Film and television segments with times and rights checks; soil texture.
