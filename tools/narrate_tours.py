"""Voice the reviewed scene cues with Piper, then multiplex the local GPU captures."""
import argparse
import json
from pathlib import Path
import re
import subprocess
import textwrap
import wave

import numpy as np
import onnxruntime
from piper import PiperVoice, SynthesisConfig

ROOT = Path(__file__).resolve().parents[1]
CREDITS = (
    'Moon Twin contributors. Sources and reuse conditions: https://uwarring82.github.io/moon-twin/docs/reuse.html . '
    'LROC: NASA/GSFC/Arizona State University; NASA/GSFC/Intuitive Machines. '
    'SLDEM2015: NASA LRO LOLA and JAXA SELENE/Kaguya, Barker et al. (2016). '
    'Eagle: NASA/Michael D. Carbajal, descent-stage adaptation by Classic Space. '
    'Earth land/cloud maps: Solar System Scope / INOVE, resized and relit, CC BY 4.0 '
    '(https://creativecommons.org/licenses/by/4.0/). Diffuse sky: NASA/Goddard Space Flight Center '
    'Scientific Visualization Studio, Ernie Wright, Deep Star Maps 2020; ESA/Gaia/DPAC. '
    'Reoriented, smoothed, colour-adjusted and compressed. Gaia input: CC BY-NC 3.0 IGO, '
    'noncommercial (https://creativecommons.org/licenses/by-nc/3.0/igo/). '
    'Point stars: XHIP, Anderson & Francis (2012), via Olaf Frohn/D3-Celestial. '
    'Speech: Piper, public-domain LJ Speech training recordings.'
)



def timestamp(seconds):
    ms = round(1000 * seconds)
    minutes, s = divmod(ms, 60000)
    hours, m = divmod(minutes, 60)
    return f'{hours:02}:{m:02}:{s // 1000:02}.{s % 1000:03}'


def synthesize(voice, text, sample_rate):
    """Trim excess silence between individual sentences; keep the voice's internal pauses."""
    chunks = [c.audio_int16_array for c in voice.synthesize(text, SynthesisConfig(length_scale=1.03, volume=.84))]
    audio = np.concatenate(chunks)
    voiced = np.flatnonzero(np.abs(audio.astype(np.int32)) > 80)
    if not len(voiced):
        raise ValueError(f'No speech for {text}')
    return audio[max(0, voiced[0]-sample_rate//25):voiced[-1]+sample_rate//15]


def fit_tempo(samples, rate, tempo):
    result = subprocess.run(['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', str(rate), '-ac', '1',
                             '-i', 'pipe:0', '-af', f'atempo={tempo}', '-f', 's16le', 'pipe:1'],
                            input=samples.tobytes(), stdout=subprocess.PIPE, check=True)
    return np.frombuffer(result.stdout, dtype='<i2')


def narration(tour, voice, work):
    rate = voice.config.sample_rate
    delivery = np.zeros(tour['duration']*rate, dtype='<i2')
    captions = ['WEBVTT', '']
    for cue in tour['cues']:
        sentences = re.split(r'(?<=[.!?])\s+', cue['voice'])
        clips = [synthesize(voice, sentence, rate) for sentence in sentences]
        # Preserve sentence pauses even when matching a busy scene to its published cut.
        pause = round(.22*rate)
        speech_seconds = sum(map(len, clips))/rate
        window = cue['end']-cue['start']-.85-(len(clips)-1)*pause/rate
        tempo = max(.92, speech_seconds/window)
        if tempo > 1.36:
            raise ValueError(f"Review timing at {tour['id']} {cue['start']}s, requiring {tempo:.2f}× pace")
        offset = round((cue['start']+.38)*rate)
        for sentence, clip in zip(sentences, clips):
            adjusted = fit_tempo(clip, rate, tempo)
            end = offset+len(adjusted)
            if end > cue['end']*rate:
                raise ValueError(f"Narration overruns cut at {cue['end']}")
            delivery[offset:end] = adjusted
            # Each sentence boundary comes directly from its audio waveform. Longer sentences
            # get two short captions divided proportionally between the measured boundaries.
            groups = textwrap.wrap(sentence, width=82, break_on_hyphens=False)
            total = sum(len(group) for group in groups)
            position = offset
            for group in groups:
                boundary = position+(len(adjusted)*len(group)/total)
                lines = textwrap.wrap(group, width=43, break_on_hyphens=False)
                captions.extend([f'{timestamp(position/rate)} --> {timestamp(boundary/rate)}', *lines, ''])
                position = boundary
            offset = end+pause
        print(f"{tour['id']} {cue['start']:3}s   {tempo:.2f}×   voice ends {end/rate:.2f}s", flush=True)
    with wave.open(str(work/(tour['id']+'.wav')), 'wb') as sound:
        sound.setparams((1, 2, rate, len(delivery), 'NONE', 'not compressed'))
        sound.writeframes(delivery.tobytes())
    (ROOT/'tours'/(tour['id']+'.vtt')).write_text('\n'.join(captions)+'\n')


def mux(tour, work):
    id = tour['id']
    output = ROOT/'tours'/(id+'.mp4')
    staging = output.with_suffix('.partial.mp4')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-fflags', '+genpts', '-r', '24', '-f', 'h264', '-i',
                    str(work/(id+'.h264')), '-i', str(work/(id+'.wav')), '-i', str(ROOT/'tours'/(id+'.vtt')),
                    '-map', '0:v', '-map', '1:a', '-map', '2:s', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '96k',
                    '-af', 'loudnorm=I=-18:LRA=7:TP=-1.5', '-ar', '48000', '-c:s', 'mov_text',
                    '-metadata:s:a:0', 'language=eng', '-metadata:s:s:0', 'language=eng',
                    '-metadata', 'title='+tour['title'], '-metadata', 'comment='+CREDITS,
                    '-movflags', '+faststart', str(staging)], check=True)
    staging.replace(output)
    print(f'{output.name} {output.stat().st_size/1e6:.1f} MB', flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('work', type=Path)
    parser.add_argument('--model', type=Path)
    parser.add_argument('--tour', choices=['first-steps', 'eclipse', 'fieldwork'])
    parser.add_argument('--mux', action='store_true', help='Mux previously generated WAV, VTT and H.264')
    args = parser.parse_args()
    if not args.mux and not args.model:
        parser.error('Supply --model to synthesize narration')
    onnxruntime.set_seed(1969)
    voice = None if args.mux else PiperVoice.load(args.model)
    manifest = json.loads((ROOT/'tours/cues.json').read_text())
    for tour in manifest['tours']:
        if not args.tour or tour['id'] == args.tour:
            if args.mux:
                mux(tour, args.work)
            else:
                narration(tour, voice, args.work)
