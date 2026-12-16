#!/usr/bin/env python3
"""B009 planar four-corner fit on AS11-40-5946 (protocol sections 12 and 14). PROPOSAL ONLY: nothing frozen.

Inputs: the five AI eligibility marks C1..C5 (protocol section 16, weak independence), the front corners of the
460 x 460 mm outline (data/models/apollo11-equipment/lrrr-b009-feature-list.json). UW's card 1021 answer y1 says the
marks are the four front corners but does not say WHICH four of the five or in which order, so every injective
assignment of 4 of 5 marks to the 4 corners (120) is fitted and reported; none is selected here.
Camera: pinhole, square pixels, principal point at scan centre, focal fixed (nominal 60 mm over an assumed 55 mm frame
width = 4400 px, i.e. 4800 px; the Reseau scale was NOT measured, so a +-10 % sweep is reported).
Unknowns: rotation vector + translation (6); equations: 8; unweighted least squares on pixel residuals.
Usage: python3 -P tools/wp3_planar_fit_5946.py marks.json feature_list.json out.json
"""
import json, sys, itertools, hashlib
import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Rot

W, H = 4400, 4600
CORNERS = ['F-xm_zm', 'F-xp_zm', 'F-xp_zp', 'F-xm_zp']

def project(p, X, f):
    R = Rot.from_rotvec(p[:3]).as_matrix()
    Xc = X @ R.T + p[3:]
    return np.column_stack([f * Xc[:, 0] / Xc[:, 2] + W / 2, f * Xc[:, 1] / Xc[:, 2] + H / 2]), Xc[:, 2]

def fit(X, x, f, seed=0):
    rng = np.random.default_rng(seed)
    sols = []
    for i in range(60):
        rv = Rot.random(random_state=rng.integers(1 << 31)).as_rotvec()
        z = float(rng.uniform(5, 40))
        p0 = np.concatenate([rv, [0, 0, z]])
        try:
            r = least_squares(lambda p: (project(p, X, f)[0] - x).ravel(), p0, xtol=1e-12, ftol=1e-12, gtol=1e-12, max_nfev=200)
        except Exception:
            continue
        pr, zc = project(r.x, X, f)
        if (zc <= 0).any():
            continue
        sols.append((2 * r.cost, r.x))
    sols.sort(key=lambda s: s[0])
    out = []
    for c, p in sols:
        R = Rot.from_rotvec(p[:3]).as_matrix()
        key = np.concatenate([R.ravel(), p[3:] / 10])
        if all(np.linalg.norm(key - k) > 0.05 for _, _, k in out):
            out.append((c, p, key))
    return out[:2]

def main(marks_path, feat_path, out_path):
    marks = json.load(open(marks_path))['marks']
    feats = {f['id']: f for f in json.load(open(feat_path))['features']}
    X = np.array([[feats[c]['panel_local_m'][0], feats[c]['panel_local_m'][2], 0.0] for c in CORNERS])  # plane coords
    pts = {m['point'].split()[0]: np.mean([m['pass_A'], m['pass_B']], axis=0) for m in marks}  # mean of the two passes
    res = []
    for f in (4800 * 0.9, 4800, 4800 * 1.1):
        for combo in itertools.permutations(sorted(pts), 4):
            x = np.array([pts[c] for c in combo])
            sols = fit(X, x, f)
            rec = {'f_px': f, 'assignment': dict(zip(CORNERS, combo)), 'poses': []}
            for c, p, _ in sols:
                pr, zc = project(p, X, f)
                R = Rot.from_rotvec(p[:3]).as_matrix()
                n = -R[:, 2]  # outward (+y panel) normal in camera frame: the fit axes (x, z) have x cross z = -y
                rec['poses'].append({'cost_px2': c, 'rms_px': float(np.sqrt(c / 4)), 'distance_m': float(p[5]),
                                     'normal_cam': n.round(4).tolist(), 'angle_normal_to_view_deg': float(np.degrees(np.arccos(abs(n[2])))),
                                     'facing_camera': bool(np.dot(n, p[3:]) < 0)})
            res.append(rec)
    json.dump({'kind': 'B009 planar fit PROPOSAL, nothing frozen, AI marks (weak independence)',
               'marks_sha256': hashlib.sha256(open(marks_path, 'rb').read()).hexdigest(),
               'feature_list_sha256': hashlib.sha256(open(feat_path, 'rb').read()).hexdigest(),
               'principal_point_px': [W / 2, H / 2], 'results': res}, open(out_path, 'w'), indent=1)

main(*sys.argv[1:4])
