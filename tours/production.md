# Producing the Moon Twin guided tours

The three edition 1.0 films, dated 11 December 2026, follow the camera through an **earlier model snapshot** of the surface explorer. They are preserved at [publication revision 0b936b3](https://github.com/uwarring82/moon-twin/tree/0b936b37e4d4e24644807c0960e7271e587e02b4). This identifies the first published archive containing the originals, not a verified rendering checkout. The exact recording time and source revision are unknown. [Recording provenance and original file checksums](recordings.json).

The current explorer additionally includes the complete landed vehicle, mapped equipment and time-dependent flag geometry, with unresolved poses and approximate registration. Visitor bootprints now belong to Sandbox. The lower stage shown after ascent is appropriate for the films’ simulated dates. Current scientific calculations and their limitations are described in the [scientific guide](../docs/model-guide.html); the dated [original review](review.md) remains a record of the earlier edition.

The transcripts provide the original English narration. Each shot has a visitor class, elapsed film time, simulated UTC endpoints, an intended view and references for its claims. Simulated UTC is separate from the edition date and recording time. [Scene and narration data](cues.json) · [Scripts](scripts.md) · [Sources and reuse](../docs/reuse.html)

## Maintaining snapshot identity

Run `python3 tours/build_transcripts.py` to regenerate the three transcript pages, the annotated script and the notices beside the homepage players. `--check` verifies these published texts and caption alignment. The notices use `recordings.json`; the original cue sheet, captions, MP4s and dated review records are preserved. `tools/check_publication.py` checks their retained hashes as well as player notices, links and film streams.

For a new recording, retain the exact source commit, any working-tree changes, capture time, simulated UTC, production commands and output hashes. Put the film edition and model-snapshot identifier visibly in a title card or in-frame label so downloaded/shared copies retain that context. Give revised or annotated media a distinct filename and provenance record linking to the original; retain the originals and their reviews. A new overlay or title card is a derivative, not an update to the identity of edition 1.0. This documentation correction does not alter the original films or add an in-frame notice to them.

| Film | Frame count at 24 fps | Audio duration | Integrated loudness of distributed AAC |
| --- | ---: | ---: | ---: |
| A place to put your foot | 720 | 30 s | −18.6 LUFS |
| When Earth hides the Sun | 2,400 | 100 s | −18.2 LUFS |
| Reading Tranquility Base | 7,200 | 300 s | −18.3 LUFS |

## What the camera records

Each 1280 × 720 frame samples the scene at `frame / 24` seconds of film time. The observing clock varies linearly between the UTC endpoints of its shot. Camera paths ease into and out of their moves. The UTC, eclipse coverage, sampled surface temperature, absorbed sunlight, equivalent argon pressure and imprint depth, where shown, are taken from the simulation. The three surface gauges sample the patch under the camera once per second of film time. A sixfold magnified sky view makes apparent disk contacts visible. The eclipse illumination and display adaptation are illustrative. [Film camera](../tools/tour-frame.js) · [Physical assumptions and comparisons](../docs/assumptions.html)

The 20 s and 40 s shots in *Reading Tranquility Base* share a camera path at the landing coordinates. The first is on 19 July 1969. The second is after the ascent stage departed on 21 July. The same renderer applies the descent-stage touchdown date to both. The crater shot looks toward a point 72 m east and 9 m north of Eagle, within the close stereo grid. Two boot scuffs about half a metre apart exercise the explorer's regolith and ballistic grain code. These are virtual visitor marks. The camera height, trajectories, magnification and cutting times are editorial choices. At cuts between different scenes, the camera starts with its exposure adapted to the new scene. [Scene geometry](../explorer/scene.js) · [UTC and sky](../explorer/ephemeris.mjs) · [Soil and dust](../explorer/tracks.js)

Posters use the same camera at 15 s in *A place to put your foot*, 28 s in *When Earth hides the Sun* and 7 s in *Reading Tranquility Base*. The eclipse poster crops the central 800 × 450 pixels of a 1920 × 1080 render. The homepage image is a full 1920 × 1080 view at 6 s in the eclipse tour, or 04:38:48 UTC on 14 March 2025.

## Rebuild locally

The environment and recipe below describe edition 1.0. Consult the [archived production files](https://github.com/uwarring82/moon-twin/tree/0b936b37e4d4e24644807c0960e7271e587e02b4/tours) when investigating that edition. Running the recipe on the current checkout creates a new model recording; the archive alone does not establish a byte-identical rebuild of the original capture.

The distributed files were made using Chrome 158.0.8127.108 with a Metal WebGL renderer, Node 25.9.0, FFmpeg 8.0, Python 3.13, Piper 1.4.2 and ONNX Runtime 1.32.0. The video recorder needs a Chromium browser with WebGL 2 and a WebCodecs H.264 encoder. On Linux, the default executable name is `chromium`. Set `CHROME_BIN` for another installation. The visitor site requires none of the production tools.

From the repository root, serve the unmodified checkout in a terminal.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

In another terminal, prepare a scratch directory with sufficient room for the H.264 and WAV intermediates. Download the matching model and configuration from the Piper voice archive. The reference weight file has SHA-256 `6f52a751e2349abe7a76735eb09dc1875298c77ea2342ffd2fef79ff81b87f22`. Its configuration has SHA-256 `141d612cc0a95ed7efc1ca936b845c2364967f2e9217c5dbfcf69fc4d6c65860`. The LJ Speech recordings are public domain. [Piper model card](https://huggingface.co/rhasspy/piper-voices/blob/v1.0.0/en/en_US/ljspeech/medium/MODEL_CARD) · [LJ Speech corpus](https://keithito.com/LJ-Speech-Dataset/)

```sh
work=$(mktemp -d)
python3 -m venv "$work/venv"
"$work/venv/bin/pip" install piper-tts==1.4.2 onnxruntime==1.32.0
model=en_US-ljspeech-medium.onnx
voice=https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/en/en_US/ljspeech/medium
curl -fL "$voice/$model" -o "$work/$model"
curl -fL "$voice/$model.json" -o "$work/$model.json"
for tour in first-steps eclipse fieldwork; do
  node tools/record_tour.mjs "$tour" "$work"
  node tools/record_tour.mjs "$tour" "$work" --stills
done
"$work/venv/bin/python" tools/narrate_tours.py "$work" --model "$work/$model"
"$work/venv/bin/python" tools/narrate_tours.py "$work" --mux
```

Piper synthesizes the recorded script one sentence at a time. The mixer keeps each sentence inside its shot and constructs WebVTT timings from the measured speech durations. For long sentences it divides captions in proportion to text length. The same VTT supplies both the webpage captions and the English timed text embedded in each downloadable MP4. FFmpeg encodes mono AAC at 48 kHz. A new GPU, speech library or encoder may change the output bytes. The film timestamps, cut boundaries and narration remain specified by the cue sheet. [Capture driver](../tools/record_tour.mjs) · [Narration and export](../tools/narrate_tours.py)

The MP4 comment carries the credited providers, component license links and the permanent project credits address. The full-frame stills and the review sheets share the reuse conditions for their visible source material. [Asset ledger](../data/asset-provenance.tsv) · [Provider credits and component terms](../docs/reuse.html)
