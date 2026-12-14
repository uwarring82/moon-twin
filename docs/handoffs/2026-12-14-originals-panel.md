# Original photographs and documents in the explorer

14 December 2026 · agent implementation (Claude, with a drafted module from an external
language model); no human review yet.

## What changed

- An "Original photos" menu on the surface page, also when the 3D view is unavailable.
  A moonwalk time slider (GET 109:00–111:45) shows magazine 40 photographs from stations
  near that time; choosing an object shows photographs whose NASA caption names it.
  The explorer's selected time and object drive the menu, and the slider drives the scene.
- `data/originals/apollo11-photos.json`: 123 frames from the LROC station layer with JSC
  Gateway pages; 22 also have a NASA library record and an embedded thumbnail
  (`tools/import_apollo11_photos.py`, `--check` runs in the publish workflow).
- `data/originals/apollo11-documents.json`: links to registered sources only.

## Limits

- A time is the station's ground elapsed time, which covers several frames; it is not the
  exposure time of each photograph.
- Object links follow the wording of NASA captions, so a frame that shows an object without
  naming it is not listed. No frame is listed for the Hasselblad itself.
- Lettered station records (5882A, 5966A) have no archive page linked.
- Radio, film and television are not included yet.

## Next

Air-to-ground radio and 16 mm / television film with their times; equipment geometry and
materials; soil texture.
