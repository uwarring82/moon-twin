#!/usr/bin/env python3
"""Index the Apollo 11 magazine 40 (S) surface photographs for the originals panel.

Times and stations come from the imported LROC photo-station layer (ground elapsed
time of the station, not of each exposure). Titles, captions and thumbnails come
from the NASA Image and Video Library where it holds a record; every frame also
gets the JSC Gateway page. Run without arguments to refresh (network), or with
--check to verify the committed index and thumbnails offline.
"""
import argparse
import datetime
import hashlib
import json
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / 'data/sites/apollo11/site.json'
INDEX = ROOT / 'data/originals/apollo11-photos.json'
THUMBS = ROOT / 'explorer/assets/originals'
LAUNCH = datetime.datetime(1969, 7, 16, 13, 32, tzinfo=datetime.timezone.utc)
API = 'https://images-api.nasa.gov/search?nasa_id='
AGENT = {'User-Agent': 'research-client'}


def get_to_utc(get):
    hours, minutes, seconds = (int(part) for part in get.split(':'))
    moment = LAUNCH + datetime.timedelta(hours=hours, minutes=minutes, seconds=seconds)
    return moment.strftime('%Y-%m-%dT%H:%M:%SZ')


def station_frames(site):
    """Frame number -> the first station record listing it."""
    frames = {}
    for station in site['photo_stations']:
        record = station['source_record']
        if station['camera'] != 'Hasselblad' or record.get('Magazine') != 40:
            continue
        listed = f"{record.get('IDList', '')},{record.get('IDListCont', '')}"
        for part in listed.split(','):
            if part.strip():
                # A few layer records carry a letter suffix (5882A, 5966A).
                frames.setdefault(part.strip(), station)
    return dict(sorted(frames.items()))


def base_entry(number, station):
    record = station['source_record']
    frame = f'AS11-40-{number}'
    entry = {
        'frame': frame,
        'station_get': station['get'],
        'station_utc': get_to_utc(station['get']),
        'station_id': station['id'],
        'photographer_station_record': record.get('Astronaut'),
    }
    if number.isdigit():
        entry['jsc_url'] = f'https://eol.jsc.nasa.gov/SearchPhotos/photo.pl?mission=AS11&roll=40&frame={number}'
    return entry


def fetch(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=AGENT), timeout=60) as response:
        return response.read()


def refresh():
    site = json.loads(SITE.read_text())
    THUMBS.mkdir(parents=True, exist_ok=True)
    photos = []
    for number, station in station_frames(site).items():
        entry = base_entry(number, station)
        nasa_id = entry['frame'].lower()
        items = json.loads(fetch(API + urllib.parse.quote(nasa_id)))['collection']['items']
        if items:
            data = items[0]['data'][0]
            thumb = next(link['href'] for link in items[0]['links'] if link['href'].endswith('~thumb.jpg'))
            image = fetch(urllib.parse.quote(thumb, safe=':/~'))
            path = THUMBS / f'{nasa_id}.jpg'
            path.write_bytes(image)
            entry.update({
                'library_url': f'https://images.nasa.gov/details/{nasa_id}',
                'library_title': data.get('title', '').strip(),
                'library_caption': ' '.join(data.get('description', '').split()),
                'thumbnail': f'explorer/assets/originals/{nasa_id}.jpg',
                'thumbnail_source': thumb,
                'thumbnail_sha256': hashlib.sha256(image).hexdigest(),
            })
        photos.append(entry)
        time.sleep(0.2)
    INDEX.parent.mkdir(parents=True, exist_ok=True)
    INDEX.write_text(json.dumps({
        'schema_version': '1.0.0',
        'mission': 'Apollo 11',
        'magazine': '40 (S)',
        'retrieved': datetime.date.today().isoformat(),
        'time_basis': 'Station ground elapsed time from the LROC layer after launch at 1969-07-16T13:32:00Z; '
                      'it covers a group of frames and is not an exposure time.',
        'rights': 'NASA photographs; reuse under NASA media guidance, '
                  'https://www.nasa.gov/nasa-brand-center/images-and-media/',
        'photos': photos,
    }, indent=1, ensure_ascii=False) + '\n')
    print(f'{len(photos)} frames, {sum("thumbnail" in p for p in photos)} with library records')


def check():
    site = json.loads(SITE.read_text())
    photos = json.loads(INDEX.read_text())['photos']
    frames = station_frames(site)
    assert [p['frame'] for p in photos] == [f'AS11-40-{n}' for n in frames], 'frame list differs from site data'
    for entry, (number, station) in zip(photos, frames.items()):
        for key, value in base_entry(number, station).items():
            assert entry[key] == value, f'{entry["frame"]}: {key} differs from site data'
        if 'thumbnail' in entry:
            digest = hashlib.sha256((ROOT / entry['thumbnail']).read_bytes()).hexdigest()
            assert digest == entry['thumbnail_sha256'], f'{entry["frame"]}: thumbnail changed'
    listed = {p['thumbnail'] for p in photos if 'thumbnail' in p}
    present = {f'explorer/assets/originals/{p.name}' for p in THUMBS.glob('*.jpg')}
    assert listed == present, 'thumbnail files differ from the index'
    print(f'Apollo 11 photograph index verified: {len(photos)} frames')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    parser.add_argument('--check', action='store_true')
    check() if parser.parse_args().check else refresh()
