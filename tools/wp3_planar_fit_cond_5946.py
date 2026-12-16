#!/usr/bin/env python3
"""Condition number of the column-scaled Jacobian of the B009 planar corner fit (protocol section 12 item 2). Corners only, no score point. Usage: python3 -P tools/wp3_planar_fit_cond_5946.py"""
import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Rot
W,H=4400,4600
X=np.array([[-.23,-.23,0],[.23,-.23,0],[.23,.23,0],[-.23,.23,0]])
x=np.array([[1536,2227],[1519.5,2273.7],[1661.25,2206],[1673,2145.25]])  # C1,C5,C4,C2 as F-xm_zm,F-xp_zm,F-xp_zp,F-xm_zp (UW card 2b62)
def proj(p,f):
    Xc=X@Rot.from_rotvec(p[:3]).as_matrix().T+p[3:]
    return np.column_stack([f*Xc[:,0]/Xc[:,2]+W/2,f*Xc[:,1]/Xc[:,2]+H/2])
rng=np.random.default_rng(0)
for f in (4320,4800,5280):
    seen=[]
    for _ in range(80):
        p0=np.concatenate([Rot.random(random_state=int(rng.integers(1<<31))).as_rotvec(),[0,0,rng.uniform(5,40)]])
        r=least_squares(lambda p:(proj(p,f)-x).ravel(),p0,xtol=1e-12,ftol=1e-12,gtol=1e-12,max_nfev=200)
        Xc=X@Rot.from_rotvec(r.x[:3]).as_matrix().T+r.x[3:]
        if (Xc[:,2]<=0).any(): continue
        if all(abs(2*r.cost-c)>0.05 for c,_ in seen): seen.append((2*r.cost,r))
    for c,r in sorted(seen,key=lambda s:s[0])[:2]:
        J=r.jac/np.linalg.norm(r.jac,axis=0)
        s=np.linalg.svd(J,compute_uv=False)
        print(f"f={f} rms={np.sqrt(c/4):.2f}px cond={s[0]/s[-1]:.3g}")
