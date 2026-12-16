"""Offline stdlib builder. Flat source schema is documented in README-result.md."""
import argparse
import hashlib
import json
import math
from pathlib import Path
import re
import struct

R = 1737400.0
ROOT = Path(__file__).resolve().parents[1]


def digest(data):
    return hashlib.sha256(data).hexdigest()


def encode(value):
    return (json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False) + '\n').encode()


def project(s, lat, lon):
    phi, delta = math.radians(lat), math.radians(lon-s['central_meridian_deg'])
    if s['format'] == 'geotiff-equirectangular':
        return R*math.cos(math.radians(s['standard_parallel_deg']))*delta, R*phi
    if lat > 0:
        raise ValueError('South polar projection requires southern latitude')
    k = (1+math.sin(abs(math.radians(s['true_scale_latitude_deg']))))/2
    rho = 2*R*k*math.tan(math.pi/4-abs(phi)/2)
    return rho*math.sin(delta), rho*math.cos(delta)


def unproject(s, x, y):
    if s['format'] == 'geotiff-equirectangular':
        return math.degrees(y/R), s['central_meridian_deg']+math.degrees(x/(R*math.cos(math.radians(s['standard_parallel_deg']))))
    k = (1+math.sin(abs(math.radians(s['true_scale_latitude_deg']))))/2
    return -math.degrees(math.pi/2-2*math.atan(math.hypot(x,y)/(2*R*k))), s['central_meridian_deg']+math.degrees(math.atan2(x,y))


class Raster:
    def __init__(self, stream, source):
        self.f, self.s, self.cache = stream, source, {}
        stream.seek(0, 2)
        self.size = stream.tell()
        if self.size != source['bytes']:
            raise ValueError('Input byte count differs from source.json')
        stream.seek(0)
        h = hashlib.sha256()
        for chunk in iter(lambda: stream.read(1024*1024), b''):
            h.update(chunk)
        if h.hexdigest() != source['sha256']:
            raise ValueError('Input SHA-256 differs from source.json')
        if source['format'] == 'pds-float-window':
            self.width, self.height = source['line_samples'], source['rows']
            if self.size != self.width*self.height*4 or source['first_row'] < 0 or source['ppd'] <= 0:
                raise ValueError('PDS window layout mismatch')
            self.offsets = [i*self.width*4 for i in range(self.height)]
        elif source['format'] in ('geotiff-equirectangular', 'geotiff-polar-stereographic'):
            self.tiff()
        else:
            raise ValueError('Unsupported source format')
        if self.width < 2 or self.height < 2:
            raise ValueError('Raster needs two rows and columns')

    def read(self, offset, size):
        if offset < 0 or size < 0 or offset+size > self.size:
            raise ValueError('TIFF offset or length outside file')
        self.f.seek(offset)
        data = self.f.read(size)
        if len(data) != size:
            raise ValueError('Truncated input')
        return data

    def tiff(self):
        header = self.read(0,8)
        if header[:4] != b'II*\x00':
            raise ValueError('Requires little-endian classic TIFF')
        offset = struct.unpack_from('<I', header, 4)[0]
        count = struct.unpack('<H', self.read(offset,2))[0]
        table = self.read(offset+2, count*12+4)
        if struct.unpack_from('<I', table, count*12)[0]:
            raise ValueError('Multiple TIFF images unsupported')
        tags = {}
        for i in range(count):
            tag, typ, n, val = struct.unpack_from('<HHII', table, i*12)
            if tag in tags:
                raise ValueError('Duplicate TIFF tag')
            tags[tag] = typ, n, table[i*12+8:i*12+12], val
        def get(tag):
            if tag not in tags:
                raise ValueError(f'Missing TIFF tag {tag}')
            typ, n, inline, ptr = tags[tag]
            if typ not in (3,4,12) or n > self.size//2:
                raise ValueError(f'Unsupported TIFF field {tag}')
            code, size = {3:('H',2),4:('I',4),12:('d',8)}[typ]
            raw = inline[:n*size] if n*size <= 4 else self.read(ptr,n*size)
            return struct.unpack('<'+str(n)+code, raw)
        self.width, self.height = self.s['width'], self.s['height']
        for tag, expected in {256:self.width,257:self.height,258:32,259:1,277:1,278:1,339:3}.items():
            if get(tag) != (expected,):
                raise ValueError(f'TIFF layout mismatch at tag {tag}')
        for tag in (274,284,317):
            if tag in tags and get(tag) != (1,):
                raise ValueError(f'Unsupported TIFF layout tag {tag}')
        if any(tag in tags for tag in (322,323,324,325,34264)):
            raise ValueError('Tiled/transformed TIFF unsupported')
        s = self.s
        if get(33550) != (s['pixel_size_m'],s['pixel_size_m'],0.0) or get(33922) != (0.0,0.0,0.0,s['x0'],s['y0'],0.0):
            raise ValueError('TIFF scale/tiepoint differs from declaration')
        if 34735 in tags:
            keys = get(34735)
            # LROC pads the directory with zeros beyond the declared key count.
            end = 4+4*keys[3] if len(keys) >= 4 else 0
            if not end or len(keys) < end or any(keys[end:]):
                raise ValueError('Malformed GeoKey directory')
            for i in range(4,end,4):
                if keys[i] == 1025 and keys[i+1:i+4] != (0,1,1):
                    raise ValueError('TIFF must be pixel-is-area')
        self.offsets = get(273)
        if len(self.offsets) != self.height or get(279) != (self.width*4,)*self.height:
            raise ValueError('Requires one complete row per TIFF strip')
        end = 0
        for start in sorted(self.offsets):
            if start < end or start+self.width*4 > self.size:
                raise ValueError('Overlapping or out-of-range strips')
            end = start+self.width*4

    def pair(self, col, row):
        key = col,row
        if key not in self.cache:
            if len(self.cache) >= 4096:
                self.cache.clear()
            self.cache[key] = struct.unpack('<ff', self.read(self.offsets[row]+col*4,8))
        values = self.cache[key]
        if any(not math.isfinite(v) or v < -1e30 for v in values):
            raise ValueError('Needed sample is nodata or non-finite')
        return values

    def sample_pixel(self, col, row):
        c,r = math.floor(col),math.floor(row)
        if c < 0 or r < 0 or c+1 >= self.width or r+1 >= self.height:
            raise ValueError('Needed bilinear neighbours outside raster/window')
        a,b = self.pair(c,r)
        d,e = self.pair(c,r+1)
        u,v = col-c,row-r
        value = (a*(1-u)+b*u)*(1-v)+(d*(1-u)+e*u)*v
        return value*(1000 if self.s['format']=='pds-float-window' else 1)

    def sample(self, lat, lon):
        s = self.s
        if s['format'] == 'pds-float-window':
            lon = s['west_lon']+(lon-s['west_lon'])%360
            col = (lon-s['west_lon'])*s['ppd']-0.5
            row = (s['north_lat']-lat)*s['ppd']-0.5-s['first_row']
        else:
            x,y = project(s,lat,lon)
            col,row = (x-s['x0'])/s['pixel_size_m']-0.5,(s['y0']-y)/s['pixel_size_m']-0.5
        return self.sample_pixel(col,row)


def update_registry(raw, additions):
    """Splice only target values; preserve all other text and key order."""
    text = raw.decode()
    decoder = json.JSONDecoder()
    match = re.search(r'"grids"\s*:\s*\{',text)
    if not match:
        raise ValueError('Missing grids object')
    spaces = re.search(r'\n( +)"',text)
    indent = len(spaces[1]) if spaces else 2
    if indent not in (1,2):
        raise ValueError('Expected 1-space or 2-space registry indentation')
    pos,edits,pending = match.end(),[],dict(additions)
    def formatted(value):
        return json.dumps(value,ensure_ascii=False,indent=indent,allow_nan=False).replace('\n','\n'+' '*indent*2)
    while True:
        while text[pos].isspace() or text[pos]==',':
            pos += 1
        if text[pos]=='}':
            break
        key,end = decoder.raw_decode(text,pos)
        pos = end
        while text[pos].isspace() or text[pos]==':':
            pos += 1
        _,end = decoder.raw_decode(text,pos)
        if key in pending:
            edits.append((pos,end,formatted(pending.pop(key))))
        pos = end
    if pending:
        insertion = pos
        while text[insertion-1].isspace():
            insertion -= 1
        new = ',' if text[insertion-1]!='{' else ''
        new += ''.join(('\n' if i==0 else ',\n')+' '*indent*2+json.dumps(k)+': '+formatted(v) for i,(k,v) in enumerate(pending.items()))
        edits.append((insertion,insertion,new))
    for start,end,replacement in sorted(edits,reverse=True):
        text = text[:start]+replacement+text[end:]
    json.loads(text)
    return text.encode()


def build(root, site_id, input_path):
    if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*',site_id):
        raise ValueError('Invalid site id')
    directory = Path('data/sites')/site_id
    s = json.loads((root/directory/'source.json').read_text())
    outputs,entries = {},{}
    with input_path.open('rb') as f:
        raster = Raster(f,s)
        lat,lon = s['latitude_deg'],s['longitude_east_deg']
        origin = raster.sample(lat,lon)
        scale = s['metres_per_dn']
        if not math.isfinite(scale) or scale <= 0:
            raise ValueError('Invalid metres_per_dn')
        for tier in ('close','regional'):
            half = s[tier+'_half_width_m']
            if half is None:
                continue
            spacing = s[tier+'_spacing_m']
            if half <= 0 or spacing <= 0 or not math.isclose(2*half/spacing,round(2*half/spacing),abs_tol=1e-9):
                raise ValueError('Grid edges must be inclusive at declared spacing')
            width = round(2*half/spacing)+1
            data = bytearray()
            for row in range(width):
                for col in range(width):
                    north,east = half-row*spacing,col*spacing-half
                    height = raster.sample(lat+math.degrees(north/R),lon+math.degrees(east/(R*math.cos(math.radians(lat)))))
                    value = round((height-origin)/scale)
                    if not -32768 <= value <= 32767:
                        raise ValueError('Height does not fit int16')
                    data.extend(struct.pack('<h',value))
            name = site_id+'-'+tier
            outputs[Path('data/terrain')/(name+'.i16')] = bytes(data)
            entries[name] = dict(file=name+'.i16',sha256=digest(data),width=width,height=width,metres_per_dn=scale,spacing_m=spacing,half_width_m=half,source=s['source_id'],url=s['url'],source_sha256=s['sha256'],height_at_lander_m=origin,reference_radius_m=R,frame=s['frame'],registration='grid posts, inclusive edges; row 0 north, column 0 west',datum='Height relative to bilinear source height at lander',nodata_count=0)
    site = dict(schema_version='1.0.0',title=s['title'],source={k:s[v] for k,v in [('id','source_id'),('url','url'),('citation','citation'),('credit','credit')]},coordinate_system=dict(type='lunar-local-offsets',radius_m=R,units='m',scene_axes='x east, y up, z south',local_method='Local spherical approximation: lat=lat0+north/R; lon=lon0+east/(R*cos(lat0)), in radians.',height_m=origin,height_note='Absolute bilinear source height at lander; grid heights are relative. Storage quantisation is not accuracy.'),registration=dict(method='Anchor at cited lander position',latitude_deg=lat,longitude_east_deg=lon,frame=s['frame'],absolute_registration_validated=False,note='Position source: '+s['position_url']+'; no independent terrain/frame tie validated.'),uncertainty=dict(position_covariance_m2=None,reason='No positional covariance supplied by cited source.',status='mapped-reconstruction',limitations=s['limitations']+['Local spherical approximation; no site-specific accuracy benchmark run.']),equipment=[dict(id='lander',name=s['title'],east_m=0,north_m=0,position_covariance_m2=None)],traverses=[],photo_stations=[])
    plan = directory/'site.json'
    outputs[plan] = encode(site)
    record = {k:s[k] for k in ('url','sha256','bytes','retrieved_at_utc','frame','rights_note','rights_url','citation','credit')}
    record['units'] = 'km relative to radius 1737400 m' if s['format']=='pds-float-window' else 'm'
    if s['format']=='pds-float-window':
        record.update(first_row=s['first_row'],rows=s['rows'],line_samples=s['line_samples'],note='Hash and bytes identify the contiguous row window, not the full URL product.')
    outputs[directory/'manifest.json'] = encode(dict(schema_version='1.0.0',title=s['title'],files=[record],normalized_product=dict(path=plan.as_posix(),sha256=digest(outputs[plan]),frame='lunar local offsets anchored to '+s['frame'],units='m',source_ids=[s['source_id']]),transform=dict(code='tools/build_landing_site.py',sha256=digest(Path(__file__).read_bytes()))))
    registry = Path('data/terrain/grids.json')
    outputs[registry] = update_registry((root/registry).read_bytes(),entries)
    return outputs


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('site_id')
    parser.add_argument('--input',required=True,type=Path)
    parser.add_argument('--root',type=Path,default=ROOT)
    parser.add_argument('--check',action='store_true')
    args = parser.parse_args()
    try:
        outputs = build(args.root,args.site_id,args.input)
        if args.check:
            for path,data in outputs.items():
                if not (args.root/path).exists() or (args.root/path).read_bytes()!=data:
                    raise ValueError(f'Committed output differs: {path}')
            print('Landing site reproduces byte-for-byte.')
        else:
            for path,data in outputs.items():
                (args.root/path).parent.mkdir(parents=True,exist_ok=True)
                (args.root/path).write_bytes(data)
            print(f'Wrote {len(outputs)} outputs for {args.site_id}.')
    except (ValueError,OSError,KeyError,TypeError,struct.error,OverflowError) as error:
        parser.exit(1,f'Landing site refused: {error}\n')


if __name__ == '__main__':
    main()
