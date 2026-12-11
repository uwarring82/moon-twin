"""Build the readable cue sheet and visitor transcripts from the recording script."""

import argparse
import json
from html import escape
from pathlib import Path

TOURS = Path(__file__).resolve().parent


def timecode(seconds):
    return f"{seconds // 60:02}:{seconds % 60:02}"


def interval(cue):
    return f"{timecode(cue['start'])}–{timecode(cue['end'])}"


def seconds(timestamp):
    hours, minutes, seconds_part = timestamp.split(':')
    return int(hours) * 3600 + int(minutes) * 60 + float(seconds_part)


def check_captions(tour):
    path = TOURS / (tour['id'] + '.vtt')
    header, *blocks = path.read_text(encoding='utf-8').strip().split('\n\n')
    if header != 'WEBVTT':
        raise SystemExit(f'Invalid WebVTT header in {path.name}')
    captions = []
    for block in blocks:
        timing, *lines = block.splitlines()
        start, end = map(seconds, timing.split(' --> '))
        if start < 0 or end <= start or end > tour['duration'] or (captions and start < captions[-1][1]):
            raise SystemExit(f'Invalid caption interval in {path.name} at {timing}')
        if not any(cue['start'] <= start < end <= cue['end'] for cue in tour['cues']):
            raise SystemExit(f'Caption crosses a scene cut in {path.name} at {timing}')
        captions.append((start, end, ' '.join(lines)))
    for cue in tour['cues']:
        contained = [text for start, end, text in captions if cue['start'] <= start < end <= cue['end']]
        if ' '.join(contained) != cue['voice']:
            raise SystemExit(f"Caption/voice mismatch in {path.name} at {cue['start']} seconds")


def observation(cue):
    start = cue['utcStart'].replace('T', ' ').removesuffix('Z')
    end = cue['utcEnd'].replace('T', ' ').removesuffix('Z')
    if start == end:
        return f'{start} UTC · held'
    if start[:10] == end[:10]:
        end = end[11:]
    return f'{start} → {end} UTC'


def markdown(data):
    text = ['# Moon Twin narration and shot list', '',
            f"Edition {data['version']}, {data['date']}. English narration by {data['creator']}. "
            'Playback intervals below are elapsed film time. Each shot also records its observing time in UTC. '
            '[Machine-readable cues](cues.json) · [Review record](review.md) · [Credits and reuse](../docs/reuse.html)']
    for tour in data['tours']:
        text.extend(['', f"## {tour['title']}", '', f"{tour['audience']} · {tour['duration']} seconds. "
                     f"[Watch or read the transcript]({tour['id']}.html)"])
        for cue in tour['cues']:
            refs = ' · '.join(f"[{ref}](#{ref})" for ref in cue['references'])
            text.extend(['', f"### {interval(cue)} · {cue['scene']}", '',
                         f"{cue['visual']} {observation(cue)}.", '', cue['voice'], '', refs])
    text.extend(['', '## Evidence and interpretation', ''])
    for key, ref in data['references'].items():
        text.extend([f'### {key}', '', f"{ref['scope']} [{ref['title']}]({ref['url']})", ''])
    return '\n'.join(text)


def transcript(data, tour):
    name = escape(tour['id'])
    title = escape(tour['title'])
    cue_rows = []
    used = []
    for cue in tour['cues']:
        for key in cue['references']:
            if key not in used:
                used.append(key)
        cue_rows.append(f'''<li id="cue-{cue['start']}"><a class="time" data-start="{cue['start']}" href="{name}.mp4#t={cue['start']}" aria-label="Play from {timecode(cue['start'])}">{interval(cue)}</a>
          <div><p>{escape(cue['voice'])}</p><small>{escape(observation(cue))}</small></div></li>''')
    refs = []
    for key in used:
        ref = data['references'][key]
        refs.append(f"<li>{escape(ref['scope'])} <a href=\"{escape(ref['url'])}\">{escape(ref['title'])}</a></li>")
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} · Moon Twin</title><link rel="icon" href="data:,"><link rel="stylesheet" href="transcript.css"></head><body><main>
<nav><a href="../index.html">Moon Twin</a> / Guided tours</nav>
<header><p>{escape(tour['audience'])} · {tour['duration']} seconds</p><h1>{title}</h1></header>
<video id="player" controls playsinline preload="metadata" poster="{name}.webp" aria-label="{title}">
  <source src="{name}.mp4" type="video/mp4"><track default kind="captions" src="{name}.vtt" srclang="en" label="English">
  <a href="{name}.mp4">Download the film</a>.</video>
<h2>Narration</h2><ol class="cues">{''.join(cue_rows)}</ol>
<h2>Evidence behind this tour</h2><ul class="sources">{''.join(refs)}</ul>
<footer><p>English narration by {escape(data['creator'])}. Edition {escape(data['version'])}, <time>{data['date']}</time>.</p>
<p><a href="../surface.html">Explore the landing site</a> · <a href="../docs/assumptions.html">Assumptions register</a> · <a href="cues.json">Cue data</a> · <a href="../docs/reuse.html">Credits and reuse</a></p></footer>
</main><script>
const player = document.getElementById('player');
for (const link of document.querySelectorAll('[data-start]')) {{
  link.addEventListener('click', event => {{
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    player.currentTime = Number(link.dataset.start);
    player.play().catch(() => player.focus());
  }});
}}
</script></body></html>
'''


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='fail if any published text differs')
    args = parser.parse_args()
    data = json.loads((TOURS / 'cues.json').read_text(encoding='utf-8'))
    output = {'scripts.md': markdown(data)}
    for tour in data['tours']:
        if args.check:
            check_captions(tour)
        output[f"{tour['id']}.html"] = transcript(data, tour)
    for name, content in output.items():
        target = TOURS / name
        if args.check:
            if not target.is_file() or target.read_text(encoding='utf-8') != content:
                raise SystemExit(f'Stale transcript {name}. Run python3 tours/build_transcripts.py')
        else:
            target.write_text(content, encoding='utf-8')


if __name__ == '__main__':
    main()
