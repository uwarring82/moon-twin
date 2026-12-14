# Moonwalk television in the originals panel (2026-12-14)

## What changed

- The originals panel plays NASA Kennedy's partially restored television of the
  moonwalk from the selected time and can move the scene with it. Between scenes
  it offers the next one. It loads from NASA only when play is pressed.
- Radio and television share one player; starting one pauses the other.
- Scene times: `data/originals/apollo11-television.json`, explained in
  [the assumptions register](../assumptions.html#television-timing).

## How the scenes were timed

The sound of the 640 x 360 file was matched against radio files 174-AAA and
175-AAA by correlating loudness envelopes (20 per second, 40 s windows). The
file has a black gap between scenes; the title cards give the scene numbers.

## Open

- Nobody has compared picture and clock frame by frame.
- The two radio fits disagree by 4.2 s in scene 1; file 174-AAA is the suspect.
- The 16 mm film from the lunar module window is not yet included.
