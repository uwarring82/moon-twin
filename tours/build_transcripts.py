"""Build visitor transcripts, the cue sheet and film notices from retained recording records."""

import argparse
import json
from html import escape
from pathlib import Path

TOURS = Path(__file__).resolve().parent
HOME = TOURS.parent / 'index.html'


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


def archive_url(recordings):
    return recordings['publication_url']


def snapshot_notice(recordings, tour, homepage=False):
    name = escape(tour['id'])
    edition = escape(recordings['edition'])
    date = escape(recordings['edition_date'])
    archive = escape(archive_url(recordings))
    revision = escape(recordings['publication_revision'][:7])
    identity = (f'Film edition {edition}, <time datetime="{date}">{date}</time>. '
                f'<a href="{archive}">Original publication {revision}</a> preserves this edition; '
                'the exact recording time and model revision are unknown.')
    if homepage:
        return (f'<p id="{name}-snapshot" class="recording-note" data-recording="{name}">'
                f'<strong>Earlier model snapshot.</strong> {identity} '
                f'<a href="tours/{name}.html#recording-snapshot">Recording provenance and current model</a>.</p>')
    return f'''<aside id="recording-snapshot" class="recording-note" data-recording="{name}" aria-label="Recording provenance and current model">
<p><strong>Earlier model snapshot.</strong> {identity} The publication archive is not a verified rendering checkout.</p>
<p>Scene clocks and the intervals below show <strong>simulated UTC</strong>. The time-coded links count elapsed film time. Post-ascent shots correctly show Eagle’s remaining lower stage.</p>
<p>The <a href="../docs/apollo11.html#evidence">current reconstruction</a> additionally includes the complete landed NASA lunar-module model and mapped TV camera, reflector, seismometer and pre-ascent flag geometry. Vehicle registration and equipment poses remain approximate; exact deployment times and the flag’s later pose remain unresolved. Visitor bootprints now belong to <a href="../surface.html?mode=sandbox&amp;time=1969-07-21T18:00:00Z&amp;soil=1">Sandbox</a>. Film gauges and fine surface detail are illustrative; consult the <a href="../docs/model-guide.html">current scientific guide</a> for subsequent model changes and limitations.</p>
<p><a href="recordings.json">Recording provenance and original file checksums</a> · <a href="{name}.mp4">Download the original film</a> · <a href="{archive.replace('/tree/', '/blob/')}/tours/review.md">Original review record</a></p>
</aside>'''


def homepage_notices(data, recordings):
    content = HOME.read_text(encoding='utf-8')
    for tour in data['tours']:
        start = f"<!-- recording-note:{tour['id']}:start -->"
        end = f"<!-- recording-note:{tour['id']}:end -->"
        if content.count(start) != 1 or content.count(end) != 1:
            raise SystemExit(f'Missing or duplicate homepage recording markers for {tour["id"]}')
        before, _, remaining = content.partition(start)
        if end not in remaining:
            raise SystemExit(f'Reversed homepage recording markers for {tour["id"]}')
        _, _, after = remaining.partition(end)
        content = before + start + '\n          ' + snapshot_notice(recordings, tour, homepage=True) + '\n          ' + end + after
    return content


def markdown(data, recordings):
    text = ['# Moon Twin narration and shot list', '',
            f"Edition {data['version']}, {data['date']}. English narration by {data['creator']}. "
            'Playback intervals below are elapsed film time. Each shot also records its observing time in UTC. '
            '[Machine-readable cues](cues.json) · [Review record](review.md) · [Credits and reuse](../docs/reuse.html)']
    text.extend(['', '## Recording snapshot and current model', '',
                 f"**Earlier model snapshot.** Film edition {recordings['edition']}, {recordings['edition_date']}. "
                 f"[Original publication {recordings['publication_revision'][:7]}]({archive_url(recordings)}) "
                 'preserves these films and their review records; it is not a verified rendering checkout. '
                 'The exact recording time and model revision are unknown. Simulated UTC below is separate '
                 'from the edition date and elapsed film time. [Recording provenance and original file checksums](recordings.json).', '',
                 'The [current reconstruction](../docs/apollo11.html#evidence) includes the complete landed NASA vehicle '
                 'and mapped TV camera, reflector, seismometer and pre-ascent flag geometry. Registration and poses '
                 'remain approximate; deployment times and the flag’s later pose remain unresolved. '
                 'Post-ascent shots correctly show the lower stage. Visitor bootprints now belong to Sandbox. '
                 'Film gauges and fine surface detail remain illustrative; use the [current scientific guide](../docs/model-guide.html) '
                 'for subsequent model changes and limitations. The narration, shot times and simulated UTC below are the original edition.'])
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


def transcript(data, tour, recordings):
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
<video id="player" controls playsinline preload="metadata" poster="{name}.webp" aria-label="{title}" aria-describedby="recording-snapshot">
  <source src="{name}.mp4" type="video/mp4"><track default kind="captions" src="{name}.vtt" srclang="en" label="English">
  <a href="{name}.mp4">Download the film</a>.</video>
{snapshot_notice(recordings, tour)}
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
    recordings = json.loads((TOURS / 'recordings.json').read_text(encoding='utf-8'))
    output = {TOURS / 'scripts.md': markdown(data, recordings), HOME: homepage_notices(data, recordings)}
    for tour in data['tours']:
        if args.check:
            check_captions(tour)
        output[TOURS / f"{tour['id']}.html"] = transcript(data, tour, recordings)
    for target, content in output.items():
        if args.check:
            if not target.is_file() or target.read_text(encoding='utf-8') != content:
                raise SystemExit(f'Stale visitor text {target.relative_to(TOURS.parent)}. Run python3 tours/build_transcripts.py')
        else:
            target.write_text(content, encoding='utf-8')


if __name__ == '__main__':
    main()
