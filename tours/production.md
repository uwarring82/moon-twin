# Producing the Moon Twin guided tours

The three films follow the camera through the same terrain, sky, Eagle geometry and deformable soil used by the interactive surface explorer. The transcripts provide a written version of the English narration. Each shot has a visitor class, a time range in the film, an observing interval in UTC, an intended view and references for its claims. [Scene and narration data](cues.json) · [Scripts](scripts.md) · [Sources and reuse](../docs/reuse.html)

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
