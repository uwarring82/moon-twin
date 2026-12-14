"""Estimate which ground elapsed time (GET) an Apollo 11 audio file starts at.

The NASA Johnson recordings carry no time code. This compares where the audio is
loud with where the printed air-to-ground transcript says someone started to
speak, and reports the file start that agrees best, overall and per window.

Inputs are not stored in the repository (see data/originals/apollo11-radio.json):

    ffmpeg -i 175-AAA.mp3 -ac 1 -ar 8000 -f s16le env.raw
    pdftotext -layout AS11_TEC.pdf tec.txt
    python3 tools/align_apollo11_radio.py env.raw tec.txt --first-guess 109:21
"""

import argparse
import array
import math
import re
import statistics

RATE = 8000
STEP = 0.2  # seconds per frame
CLEAR = 1.25  # a window counts when its peak beats every other shift by this
# "04 13 23 11  CDR": days, hours, minutes, seconds, speaker. The scan garbles
# the leading "04", so any short token is accepted there. In the other fields it
# often reads 4 as h, k or U, 0 as O and 1 as l or I.
DIGIT = r"[0-9hkUOolI]"
LINE = re.compile(rf"^\s?\S{{1,3}}\s+({DIGIT}{{2}})\s+({DIGIT}{{2}})\s+({DIGIT}{{2}})\s+(CC|CDR|LMP)\b")
REPAIR = str.maketrans("hkUOolI", "4440011")


def get_seconds(text):
    hours, minutes, *seconds = (int(part) for part in text.split(":"))
    return hours * 3600 + minutes * 60 + (seconds[0] if seconds else 0)


def utterances(path, lines):
    """Transcript start times in GET seconds, from the moonwalk pages only.

    The day digits are too garbled to filter on, and other days reach the same
    clock hours, so the caller names the line range of the moonwalk day.
    """
    first, last = (int(part) for part in lines.split(":"))
    found = []
    with open(path, encoding="utf-8", errors="replace") as handle:
        for line in list(handle)[first - 1:last]:
            match = LINE.match(line)
            if not match:
                continue
            hours, minutes, seconds = (int(match.group(i).translate(REPAIR)) for i in (1, 2, 3))
            if hours < 24 and minutes < 60 and seconds < 60:
                found.append(4 * 86400 + hours * 3600 + minutes * 60 + seconds)
    return sorted(set(found))


def onsets(path):
    """One value per frame: how sharply the level rises after a quieter second."""
    samples = array.array("h")
    with open(path, "rb") as handle:
        samples.frombytes(handle.read())
    width = int(RATE * STEP)
    level = [
        math.log10(10 + math.sqrt(sum(v * v for v in samples[i:i + width:4]) / (width / 4)))
        for i in range(0, len(samples) - width, width)
    ]
    before = 5
    rise = [0.0] * len(level)
    for i in range(before, len(level) - before):
        rise[i] = max(0.0, statistics.fmean(level[i:i + before]) - statistics.fmean(level[i - before:i]))
    mean = statistics.fmean(rise)
    return [value - mean for value in rise]


def score(rise, times, start):
    total, count = 0.0, 0
    for time in times:
        i = int(round((time - start) / STEP))
        if 2 <= i < len(rise) - 2:
            # Transcript times are printed to the second.
            total += max(rise[i - 2:i + 3])
            count += 1
    return (total / count if count else -math.inf), count


def best(rise, times, centre, span):
    offsets = [centre + k * STEP for k in range(int(-span / STEP), int(span / STEP) + 1)]
    ranked = sorted(((score(rise, times, o)[0], o) for o in offsets), reverse=True)
    top, at = ranked[0]
    rival = next((value for value, o in ranked if abs(o - at) > 5), -math.inf)
    return at, top, rival, score(rise, times, at)[1]


def show(seconds):
    hours, rest = divmod(int(round(seconds)), 3600)
    return f"{hours:03d}:{rest // 60:02d}:{rest % 60:02d}"


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("audio", help="mono 8 kHz signed 16-bit raw audio")
    parser.add_argument("transcript", help="pdftotext -layout output of AS11_TEC.pdf")
    parser.add_argument("--lines", default="19879:24700",
                        help="transcript lines of GET 104-119 in the pdftotext output")
    parser.add_argument("--first-guess", required=True, help="GET HH:MM of the file start")
    parser.add_argument("--span", type=float, default=600, help="search half-width in seconds")
    parser.add_argument("--window", type=float, default=900, help="length of the per-window check")
    parser.add_argument("--min-count", type=int, default=15, help="transcript times a window needs")
    args = parser.parse_args()

    rise, times = onsets(args.audio), utterances(args.transcript, args.lines)
    start, top, rival, count = best(rise, times, get_seconds(args.first_guess), args.span)
    length = len(rise) * STEP
    print(f"file length {length:.0f} s; {count} transcript times inside")
    print(f"start GET {show(start)}  score {top:.3f}, best elsewhere {rival:.3f}")
    offset, anchors = 0.0, []
    while offset < length:
        inside = [t for t in times if offset <= t - start < offset + args.window]
        if len(inside) >= args.min_count:
            at, value, other, used = best(rise, inside, start, 60)
            print(f"  from {offset / 60:5.0f} min: shift {at - start:+6.1f} s  "
                  f"score {value:.3f} / {other:.3f}  n={used}")
            if value > 0 and value >= CLEAR * other:
                anchors.append((statistics.fmean(t - at for t in inside), at - start))
        offset += args.window
    if len(anchors) >= 3:
        # The recording runs at a slightly different speed from the clock that
        # stamped the transcript: fit GET = start + position * (1 + rate).
        rate, shift = statistics.linear_regression(*zip(*anchors))
        worst = max(abs(y - (shift + rate * x)) for x, y in anchors)
        print(f"fit over {len(anchors)} clear windows: file start GET {show(start + shift)} "
              f"({start + shift:.1f} s), rate {rate * 100:+.3f} %, largest residual {worst:.1f} s")


if __name__ == "__main__":
    main()
