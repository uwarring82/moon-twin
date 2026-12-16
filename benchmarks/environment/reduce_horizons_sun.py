"""Reduce supplied Horizons snapshots, preserving header provenance."""
import argparse
import csv
import datetime as dt
import hashlib
import json
from pathlib import Path
import re

SITES = {'apollo11': (0.67416, 23.47314), 'chandrayaan3': (-69.373, 32.319)}
LAYOUT = ['Date__(UT)__HR:MN', '', '', 'Azi_(a-app)', 'Elev_(a-app)', 'delta', 'deldot', '']


def reduce(path):
    raw = path.read_bytes()
    header, data = raw.decode('ascii').split('$$SOE', 1)
    data, _ = data.split('$$EOE', 1)
    def fact(key):
        match = re.search(r'^' + re.escape(key) + r'\s*:\s*(.+)$', header, re.M)
        if not match:
            raise ValueError(f'{path.name}: missing {key}')
        return match[1].strip()
    lon, lat, _ = map(float, fact('Center geodetic').split('{')[0].split(','))
    site = path.stem.removeprefix('horizons-').removeprefix('env-sun-')
    expected = SITES[site]
    if max(abs(lat - expected[0]), abs(lon - expected[1])) > 0.001:
        raise ValueError(f'{path.name}: site coordinates differ')
    layouts = [line for line in header.splitlines() if 'Date__' in line]
    if len(layouts) != 1 or [s.strip() for s in layouts[0].split(',')] != LAYOUT:
        raise ValueError(f'{path.name}: unexpected column layout')
    rows = []
    for fields in csv.reader(data.strip().splitlines()):
        fields = [s.strip() for s in fields]
        if len(fields) != 8 or fields[-1] != '':
            raise ValueError(f'{path.name}: unexpected row layout')
        time = dt.datetime.strptime(fields[0], '%Y-%b-%d %H:%M').isoformat() + 'Z'
        rows.append([time, *map(float, fields[3:6])])
    return site, dict(latitude=lat, longitude=lon, input=path.name,
                      sha256=hashlib.sha256(raw).hexdigest(),
                      query=dict(source=fact('API SOURCE'), target=fact('Target body name'),
                                 center=fact('Center body name'), frame=fact('Center pole/equ'),
                                 start=fact('Start time'), stop=fact('Stop  time'), step=fact('Step-size')),
                      rows=rows)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('paths', nargs=2, type=Path)
    args = parser.parse_args()
    sites = dict(reduce(p) for p in args.paths)
    if set(sites) != set(SITES):
        raise ValueError('Expected one snapshot for each site')
    Path(__file__).with_name('horizons-sun.json').write_text(
        json.dumps(sites, indent=2, sort_keys=True, allow_nan=False) + '\n')
