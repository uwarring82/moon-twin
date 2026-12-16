"""Stream fixed-width Diviner RDR ZIPs. Box size is the full width in degrees."""
import argparse
import csv
import datetime as dt
import hashlib
import json
import math
from pathlib import Path
import sys
import zipfile

NAMES = 'date utc jdate orbit sundist sunlat sunlon sclk sclat sclon scrad scalt el_cmd az_cmd af vert_lat vert_lon c det vlookx vlooky vlookz radiance tb clat clon cemis csunzen csunazi cloctime qca qge qmi'.split()
# CSV token widths, including quotes on the two character fields; separators are ', '.
WIDTHS = [13,14,17,5,7,8,9,16,9,9,11,11,7,7,4,9,9,1,3,9,9,9,10,8,9,9,9,9,9,8,3,3,3]
OUTPUT = 'product jdate utc channel det clat clon cemis csunzen csunazi cloctime tb qca qge qmi'.split()
LIMIT = 600_000_000


def sha256(path):
    h = hashlib.sha256()
    with path.open('rb') as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b''):
            h.update(chunk)
    return h.hexdigest()


def number(value):
    n = float(value)
    if not math.isfinite(n):
        raise ValueError('nonfinite number')
    return None if n in (-9999, -9998) else n


def record_time(row):
    time = dt.datetime.strptime(row['date'] + ' ' + row['utc'], '%d-%b-%Y %H:%M:%S.%f').replace(tzinfo=dt.timezone.utc)
    if row['jdate'] is None or abs(time.timestamp() - (row['jdate'] - 2440587.5) * 86400) > 1:
        raise ValueError('date+utc and jdate disagree by more than 1 s')
    return time.isoformat(timespec='milliseconds').replace('+00:00', 'Z')


def count(bins, key):
    key = 'missing' if key is None else str(key)
    bins[key] = bins.get(key, 0) + 1


def process(path, writer, latitude, longitude, size):
    report = dict(name=path.name, zip_sha256=sha256(path), records_read=0, records_in_box=0,
                  valid_tb=0, by_channel={}, by_local_time_hour={}, by_emission_angle_10deg={}, by_quality={})
    line_number = 0
    try:
        with zipfile.ZipFile(path) as archive:
            members = [m for m in archive.infolist() if m.filename.upper().endswith('.TAB') and not m.is_dir()]
            if len(members) != 1:
                raise ValueError('expected exactly one .TAB member')
            if sum(m.file_size for m in archive.infolist()) > LIMIT:
                raise ValueError('uncompressed size exceeds 600 MB')
            seen_header = False
            total = 0
            with archive.open(members[0]) as stream:
                while True:
                    raw = stream.readline(4097)
                    if not raw:
                        break
                    line_number += 1
                    total += len(raw)
                    if total > LIMIT or len(raw) > 4096:
                        raise ValueError('size limit exceeded')
                    line = raw.removesuffix(b'\n').removesuffix(b'\r').decode('ascii')
                    if line.startswith('#'):
                        if ',' in line:
                            if seen_header or [s.strip() for s in line[1:].split(',')] != NAMES:
                                raise ValueError('wrong column-name header')
                            seen_header = True
                        continue
                    if not seen_header:
                        raise ValueError('missing column-name header')
                    if len(line) != 340 or not raw.endswith(b'\n'):
                        raise ValueError('wrong record length (expected 340 bytes plus CRLF or LF)')
                    fields = next(csv.reader([line], skipinitialspace=True, strict=True))
                    if len(fields) != 33:
                        raise ValueError('wrong field count')
                    offset = 0
                    for width in WIDTHS[:-1]:
                        offset += width
                        if line[offset:offset+2] != ', ':
                            raise ValueError('wrong fixed-width layout')
                        offset += 2
                    row = dict(zip(NAMES, [fields[0], fields[1], *map(number, fields[2:])]))
                    utc = record_time(row)
                    report['records_read'] += 1
                    lat, lon = row['clat'], row['clon']
                    if lat is None or lon is None or abs(lat-latitude) > size/2 or abs((lon-longitude+180)%360-180) > size/2:
                        continue
                    report['records_in_box'] += 1
                    report['valid_tb'] += row['tb'] is not None
                    count(report['by_channel'], None if row['c'] is None else int(row['c']))
                    count(report['by_local_time_hour'], None if row['cloctime'] is None else math.floor(row['cloctime'] % 24))
                    count(report['by_emission_angle_10deg'], None if row['cemis'] is None else 10*math.floor(row['cemis']/10))
                    count(report['by_quality'], ','.join('missing' if row[k] is None else str(int(row[k])) for k in ('qca','qge','qmi')))
                    writer.writerow(dict(product=path.name, utc=utc, channel=row['c'], **{k: row[k] for k in OUTPUT if k not in ('product','utc','channel')}))
            if not seen_header:
                raise ValueError('missing column-name header')
    except (ValueError, UnicodeError, csv.Error, zipfile.BadZipFile, RuntimeError) as error:
        # Never include raw records or parsing exception text (which may contain a field).
        reason = str(error) if type(error) is ValueError and str(error).startswith(('expected ', 'uncompressed ', 'size ', 'wrong ', 'missing column', 'date+utc')) else 'invalid record or archive'
        raise ValueError(f'{path.name}: line {line_number}: {reason}') from None
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('paths', nargs='+', type=Path)
    parser.add_argument('--latitude', type=float, default=0.67416)
    parser.add_argument('--longitude', type=float, default=23.47314)
    parser.add_argument('--box-size', type=float, default=1.0)
    parser.add_argument('--out', required=True, type=Path)
    args = parser.parse_args()
    if not all(map(math.isfinite, (args.latitude, args.longitude, args.box_size))) or not -90 <= args.latitude <= 90 or not 0 < args.box_size <= 360:
        parser.error('invalid box')
    args.out.mkdir(parents=True, exist_ok=True)
    with (args.out / 'footprints.csv').open('w', newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=OUTPUT, lineterminator='\n')
        writer.writeheader()
        products = [process(p, writer, args.latitude, args.longitude, args.box_size) for p in args.paths]
    coverage = dict(time_basis='date+utc (SCET UTC); every record checked against jdate within 1 s',
                    counts_scope='in-box footprint centers; valid_tb excludes -9999/-9998; bins labelled by lower edge',
                    box=dict(latitude=args.latitude, longitude=args.longitude, size_deg=args.box_size), products=products)
    (args.out / 'coverage.json').write_text(json.dumps(coverage, indent=2, sort_keys=True, allow_nan=False) + '\n')


if __name__ == '__main__':
    try:
        main()
    except (ValueError, OSError) as error:
        sys.exit(str(error))
