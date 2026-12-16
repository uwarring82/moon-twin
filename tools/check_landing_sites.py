"""Offline synthetic integration and numerical tests: python3 -B tools/check_landing_sites.py."""
import io
import json
import math
from pathlib import Path
import struct
import subprocess
import sys
import tempfile
import unittest

import build_landing_site as b


def tiff(s, values, overrides=None):
    w,h = s['width'],s['height']
    tags = {256:(4,[w]),257:(4,[h]),258:(3,[32]),259:(3,[1]),
            273:(4,[0]*h),277:(3,[1]),278:(4,[1]),279:(4,[w*4]*h),
            339:(3,[3]),33550:(12,[s['pixel_size_m'],s['pixel_size_m'],0]),
            33922:(12,[0,0,0,s['x0'],s['y0'],0]),34735:(3,[1,1,0,1,1025,0,1,1])}
    tags.update(overrides or {})
    start = 8+2+len(tags)*12+4
    extra_size = sum(len(v)*{3:2,4:4,12:8}[t] for t,v in tags.values() if len(v)*{3:2,4:4,12:8}[t]>4)
    tags[273] = (4,[start+extra_size+i*w*4 for i in range(h)])
    entries,extra = bytearray(),bytearray()
    for tag,(typ,vals) in sorted(tags.items()):
        raw = struct.pack('<'+str(len(vals))+{3:'H',4:'I',12:'d'}[typ],*vals)
        field = raw.ljust(4,b'\0') if len(raw)<=4 else struct.pack('<I',start+len(extra))
        entries.extend(struct.pack('<HHI',tag,typ,len(vals))+field)
        if len(raw)>4:
            extra.extend(raw)
    return b'II*\0'+struct.pack('<IH',8,len(tags))+entries+b'\0'*4+extra+struct.pack('<'+str(len(values))+'f',*values)


def fixture(kind):
    s = json.loads((b.ROOT/'data/sites'/kind/'source.json').read_text())
    s.update(close_half_width_m=None,close_spacing_m=None,regional_half_width_m=10,regional_spacing_m=10,metres_per_dn=0.1)
    if kind=='luna-17':
        s.update(ppd=100,north_lat=0.07,west_lon=359.97,first_row=4,rows=7,line_samples=7,latitude_deg=-0.005,longitude_east_deg=0.005)
        values = [(10+2*c+3*r)/1000 for r in range(7) for c in range(7)]
        data = struct.pack('<49f',*values)
    else:
        s.update(width=7,height=7,pixel_size_m=100,close_half_width_m=10,close_spacing_m=5)
        x,y = b.project(s,s['latitude_deg'],s['longitude_east_deg'])
        s.update(x0=x-350,y0=y+350)
        data = tiff(s,[10+2*c+3*r for r in range(7) for c in range(7)])
    s.update(bytes=len(data),sha256=b.digest(data))
    return s,data


class LandingTests(unittest.TestCase):
    def test_projection_hand_values_and_round_trips(self):
        a = dict(format='geotiff-equirectangular',standard_parallel_deg=60,central_meridian_deg=0)
        x,y = b.project(a,30,90)
        self.assertAlmostEqual(x,b.R*math.pi/4)
        self.assertAlmostEqual(y,b.R*math.pi/6)
        self.assertAlmostEqual(b.unproject(a,x,y)[0],30)
        self.assertAlmostEqual(b.unproject(a,x,y)[1],90)
        p = dict(format='geotiff-polar-stereographic',true_scale_latitude_deg=-90,central_meridian_deg=0)
        x,y = b.project(p,-30,90)
        self.assertAlmostEqual(x,2*b.R/math.sqrt(3))
        self.assertAlmostEqual(y,0)
        self.assertAlmostEqual(b.unproject(p,x,y)[0],-30)
        self.assertAlmostEqual(b.unproject(p,x,y)[1],90)
        for kind in ('change-4','chandrayaan-3'):
            s = json.loads((b.ROOT/'data/sites'/kind/'source.json').read_text())
            x,y = b.project(s,s['latitude_deg'],s['longitude_east_deg'])
            c,r = (x-s['x0'])/s['pixel_size_m']-.5,(s['y0']-y)/s['pixel_size_m']-.5
            self.assertTrue(0<=c<s['width']-1 and 0<=r<s['height']-1)
            lat,lon = b.unproject(s,x,y)
            self.assertAlmostEqual(lat,s['latitude_deg'])
            self.assertAlmostEqual(lon,s['longitude_east_deg'])

    def test_plane_and_orientation(self):
        for kind in ('change-4','chandrayaan-3','luna-17'):
            s,data = fixture(kind)
            raster = b.Raster(io.BytesIO(data),s)
            self.assertAlmostEqual(raster.sample_pixel(1.25,2.5),20,places=5)
            self.assertLess(raster.sample_pixel(1,1),raster.sample_pixel(2,1))
            self.assertLess(raster.sample_pixel(1,1),raster.sample_pixel(1,2))
        s,data = fixture('change-4')
        self.assertAlmostEqual(b.Raster(io.BytesIO(data),s).sample(s['latitude_deg'],s['longitude_east_deg']),25)

    def test_nodata_and_nonfinite_all_four_neighbours(self):
        for invalid in (-3.40282265508890445e38,float('nan'),float('inf')):
            s,_ = fixture('change-4')
            values = [1.0]*49
            values[8] = invalid
            data = tiff(s,values)
            s.update(bytes=len(data),sha256=b.digest(data))
            with self.assertRaisesRegex(ValueError,'nodata or non-finite'):
                b.Raster(io.BytesIO(data),s).sample_pixel(0,0)

    def test_hash_size_and_layout_refusal(self):
        s,data = fixture('change-4')
        with self.assertRaisesRegex(ValueError,'SHA-256'):
            b.Raster(io.BytesIO(data[:-1]+bytes([data[-1]^1])),s)
        with self.assertRaisesRegex(ValueError,'byte count'):
            b.Raster(io.BytesIO(data[:-1]),s)
        for tags in ({259:(3,[5])},{258:(3,[16])},{277:(3,[2])},{278:(4,[7])},{339:(3,[1])},{274:(3,[4])},{34735:(3,[1,1,0,1,1025,0,1,2])}):
            bad = tiff(s,[1]*49,tags)
            ss = s|dict(bytes=len(bad),sha256=b.digest(bad))
            with self.assertRaises(ValueError):
                b.Raster(io.BytesIO(bad),ss)
        bad = b'MM'+data[2:]
        with self.assertRaisesRegex(ValueError,'little-endian'):
            b.Raster(io.BytesIO(bad),s|dict(sha256=b.digest(bad)))

    def setup_root(self, root, kind):
        s,data = fixture(kind)
        directory = root/'data/sites'/kind
        directory.mkdir(parents=True)
        (directory/'source.json').write_bytes(b.encode(s))
        (root/'data/terrain').mkdir(parents=True)
        (root/'data/terrain/grids.json').write_text('{\n "grids": {\n  "existing": { "keep": [1, 2] }\n }\n}\n')
        path = root/'input'
        path.write_bytes(data)
        return s,path

    def test_end_to_end_determinism_and_check(self):
        for kind in ('change-4','chandrayaan-3','luna-17'):
            with self.subTest(kind=kind),tempfile.TemporaryDirectory() as tmp:
                root = Path(tmp)
                s,path = self.setup_root(root,kind)
                command = [sys.executable,'-B',str(Path(b.__file__)),kind,'--root',str(root),'--input',str(path)]
                result = subprocess.run(command,capture_output=True,text=True)
                self.assertEqual(result.returncode,0,result.stderr)
                first = b.build(root,kind,path)
                self.assertEqual(first,b.build(root,kind,path))
                for name,data in first.items():
                    self.assertEqual((root/name).read_bytes(),data)
                self.assertIn(b'"existing": { "keep": [1, 2] }',first[Path('data/terrain/grids.json')])
                grid = root/'data/terrain'/f'{kind}-regional.i16'
                values = struct.unpack('<9h',grid.read_bytes())
                self.assertEqual(values[4],0)
                self.assertLess(values[3],values[5])
                self.assertLess(values[1],values[7])
                registry = json.loads((root/'data/terrain/grids.json').read_text())['grids']
                for name,entry in registry.items():
                    if name=='existing':
                        continue
                    payload = (root/'data/terrain'/entry['file']).read_bytes()
                    self.assertEqual(len(payload),2*entry['width']*entry['height'])
                    self.assertEqual(b.digest(payload),entry['sha256'])
                self.assertEqual(kind+'-close' in registry,kind!='luna-17')
                manifest = json.loads((root/'data/sites'/kind/'manifest.json').read_text())
                self.assertEqual(manifest['transform']['sha256'],b.digest(Path(b.__file__).read_bytes()))
                self.assertEqual(manifest['files'][0]['retrieved_at_utc'],s['retrieved_at_utc'])
                self.assertEqual(subprocess.run(command+['--check'],capture_output=True).returncode,0)
                changed = bytearray(grid.read_bytes())
                changed[0] ^= 1
                grid.write_bytes(changed)
                result = subprocess.run(command+['--check'],capture_output=True,text=True)
                self.assertNotEqual(result.returncode,0)
                self.assertIn('Committed output differs',result.stderr)
                self.assertEqual(grid.read_bytes(),changed)

    def test_zero_padded_geokey_directory(self):
        s = fixture('change-4')[0]
        keys = [1,1,0,1,1025,0,1,1]
        values = [0.0]*(s['width']*s['height'])
        for pad, ok in (([0,0,0,0], True), ([0,0,0,7], False)):
            data = tiff(s, values, {34735:(3,keys+pad)})
            s.update(bytes=len(data), sha256=b.digest(data))
            if ok:
                b.Raster(io.BytesIO(data), s)
            else:
                with self.assertRaises(ValueError):
                    b.Raster(io.BytesIO(data), s)

    def test_overflow(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            s,path = self.setup_root(root,'change-4')
            s['metres_per_dn'] = 1e-8
            (root/'data/sites/change-4/source.json').write_bytes(b.encode(s))
            with self.assertRaisesRegex(ValueError,'int16'):
                b.build(root,'change-4',path)
            self.assertFalse((root/'data/sites/change-4/site.json').exists())

    def test_outside_window_and_tiepoint_refusal(self):
        s,data = fixture('luna-17')
        raster = b.Raster(io.BytesIO(data),s)
        for col,row in ((-0.1,2),(2,-0.1),(6,2),(2,6)):
            with self.assertRaisesRegex(ValueError,'outside'):
                raster.sample_pixel(col,row)
        s,data = fixture('change-4')
        s['x0'] += 1
        with self.assertRaisesRegex(ValueError,'tiepoint'):
            b.Raster(io.BytesIO(data),s)

    def test_registry_preserves_text_order_and_indentation(self):
        for indent in (1,2):
            raw = json.dumps({'encoding':'original','grids':{'a':{'odd':[1,2]},'target':{'old':1},'z':{'v':3}},'label':'keep'},indent=indent).encode()+b'\n'
            result = b.update_registry(raw,{'target':{'new':2},'added':{'width':3}})
            self.assertEqual(list(json.loads(result)['grids']),['a','target','z','added'])
            self.assertEqual(result,b.update_registry(result,{'target':{'new':2},'added':{'width':3}}))
            self.assertIn(('\n'+' '*indent*3+'"width"').encode(),result)
            self.assertEqual(raw[:raw.index(b'"target"')],result[:result.index(b'"target"')])


class CommittedSites(unittest.TestCase):
    """What can be checked without the large source files."""

    def test_committed_sites_are_consistent(self):
        grids = json.loads((b.ROOT/'data/terrain/grids.json').read_text())['grids']
        index = {r['id']: r for r in json.loads((b.ROOT/'data/sites/index.json').read_text())}
        for site_id in ('luna-17','change-4','chandrayaan-3'):
            directory = b.ROOT/'data/sites'/site_id
            source = json.loads((directory/'source.json').read_text())
            manifest = json.loads((directory/'manifest.json').read_text())
            plan = (directory/'site.json').read_bytes()
            self.assertEqual(manifest['normalized_product']['sha256'], b.digest(plan))
            self.assertEqual(manifest['transform']['sha256'], b.digest(Path(b.__file__).read_bytes()))
            self.assertEqual(manifest['files'][0]['sha256'], source['sha256'])
            row = index[site_id]
            self.assertEqual((row['latitude_deg'],row['longitude_east_deg']), (source['latitude_deg'],source['longitude_east_deg']))
            entry = grids[site_id+'-regional']
            data = (b.ROOT/'data/terrain'/entry['file']).read_bytes()
            self.assertEqual(b.digest(data), entry['sha256'])
            centre = (entry['width']*entry['width'])//2
            self.assertEqual(struct.unpack_from('<h', data, 2*centre)[0], 0)


if __name__ == '__main__':
    unittest.main()
