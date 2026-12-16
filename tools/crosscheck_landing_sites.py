"""Cross-check two landing-site DTM readings against separate LOLA-based products (not independent: the DTMs may be controlled to LOLA).

Not part of CI: it needs the source files. Run with a directory DL holding
  change-4/NAC_DTM_CHANGE4.TIF
  chandrayaan-3/NAC_DTM_VIKRAMSITE1.TIF
  xcheck/sldem_c4.img  rows 7813-8012 of sldem2015_512_60s_30s_135_180_float.img
                       (bytes 720046080-738478079)
  xcheck/lola_v.img    rows 6533-6692 of ldem_60s_60m_float.img
                       (bytes 811137280-831002879)
both from https://pds-geosciences.wustl.edu/lro/lro-l-lola-3-rdr-v1/lrolol_1xxx/data/
(sldem2015/tiles/float_img/ and lola_gdr/polar/float_img/).

    python3 tools/crosscheck_landing_sites.py DL

Mirrored and transposed readings are negative controls, printed for the reader to compare; nothing is asserted.
"""
import sys,json,math,array,statistics as st
from pathlib import Path
dl=sys.argv[1]; repo=str(Path(__file__).resolve().parents[1])
sys.path.insert(0,repo+'/tools'); import build_landing_site as b
R=b.R
def load(p):
    a=array.array('f'); a.frombytes(open(p,'rb').read()); return a
def bil(a,w,c,r):
    i,j=int(c),int(r); u,v=c-i,r-j
    return 1000*((a[j*w+i]*(1-u)+a[j*w+i+1]*u)*(1-v)+(a[(j+1)*w+i]*(1-u)+a[(j+1)*w+i+1]*u)*v)
sl=load(dl+'/xcheck/sldem_c4.img'); lo=load(dl+'/xcheck/lola_v.img')
def ref_c4(lat,lon): return bil(sl,23040,(lon-135)*512-.5,(-30-lat)*512-.5-7813)
def ref_v(lat,lon):
    rho=2*R*math.tan((math.pi/2-math.radians(abs(lat)))/2); l=math.radians(lon)
    return bil(lo,31040,15519.5+rho*math.sin(l)/60,15519.5-rho*math.cos(l)/60-6533)
for sid,f,ref,half,step in (('change-4','change-4/NAC_DTM_CHANGE4.TIF',ref_c4,2500,60),('chandrayaan-3','chandrayaan-3/NAC_DTM_VIKRAMSITE1.TIF',ref_v,2000,60)):
    s=json.load(open(f'{repo}/data/sites/{sid}/source.json')); r=b.Raster(open(dl+'/'+f,'rb'),s)
    lat0,lon0=s['latitude_deg'],s['longitude_east_deg']
    def ll(e,n): return lat0+math.degrees(n/R), lon0+math.degrees(e/(R*math.cos(math.radians(lat0))))
    pts=[(i*step,j*step) for i in range(-int(half/step),int(half/step)+1) for j in range(-int(half/step),int(half/step)+1)]
    for name,t in (('as built',lambda e,n:(e,n)),('east mirrored',lambda e,n:(-e,n)),('north mirrored',lambda e,n:(e,-n)),('transposed',lambda e,n:(n,e))):
        x,y=[],[]
        for e,n in pts:
            try: h=r.sample(*ll(*t(e,n)))
            except ValueError: continue
            x.append(h); y.append(ref(*ll(e,n)))
        d=[p-q for p,q in zip(x,y)]
        print(sid,name,'n=%d corr=%.3f offset=%.1f m diff_sd=%.1f m relief_sd=%.1f m'%(len(x),st.correlation(x,y),st.mean(d),st.pstdev(d),st.pstdev(y)))
