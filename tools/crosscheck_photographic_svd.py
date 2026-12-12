"""Independent numerical check; does not modify inputs, annotations or models."""
import argparse
import hashlib
import platform
import json
from pathlib import Path
import numpy as np

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('report', nargs='?', default=str(Path(__file__).resolve().parents[1] / 'benchmarks/results/2026-12-12-apollo11-photo.json'))
source = Path(parser.parse_args().report)
document = json.loads(source.read_text())
case = next(row for row in document['cases'] if row['case_id'] == 'B008')
controls = case['calibration']['rows']
model = np.array([row['model_uv'] for row in controls], dtype=np.float64)
observed = np.array([row['image_px'] for row in controls], dtype=np.float64)

def normalize(points):
    centroid = points.mean(axis=0)
    radius = np.sqrt(np.mean(np.sum((points-centroid)**2, axis=1)))
    scale = np.sqrt(2.0)/radius
    transform = np.array([[scale, 0, -scale*centroid[0]],
                          [0, scale, -scale*centroid[1]],
                          [0, 0, 1]], dtype=np.float64)
    return (points-centroid)*scale, transform

m, tm = normalize(model)
o, to = normalize(observed)
design = []
for (u, v), (x, y) in zip(m, o):
    design.extend(([-u, -v, -1, 0, 0, 0, x*u, x*v, x],
                   [0, 0, 0, -u, -v, -1, y*u, y*v, y]))
design = np.asarray(design, dtype=np.float64)
# A homogeneous 8x9 DLT nullspace from LAPACK SVD differs from the JavaScript
# h33-fixed, column-pivoted QR implementation. Four controls give one null
# vector; the extra full V row is therefore essential.
_, singular_values, vt = np.linalg.svd(design, full_matrices=True)
homography = np.linalg.inv(to) @ vt[-1].reshape(3, 3) @ tm
homography /= homography[2, 2]

def project(points):
    homogeneous = np.column_stack((points, np.ones(len(points))))
    mapped = (homography @ homogeneous.T).T
    return mapped[:, :2]/mapped[:, 2, None]

checks = [row for row in case['checks']['rows'] if row['status'] == 'measured']
xy = np.array([row['model_uv'] for row in checks], dtype=np.float64)
target = np.array([row['image_px'] for row in checks], dtype=np.float64)
predicted = project(xy)
residuals = predicted-target
errors = np.linalg.norm(residuals, axis=1)
corners = project(np.array([[0, 0], [1, 0], [1, 1], [0, 1]], dtype=np.float64))
diagonal = (np.linalg.norm(corners[0]-corners[2])+np.linalg.norm(corners[1]-corners[3]))/2
javascript_predictions = np.array([row['predicted_image_px'] for row in checks], dtype=np.float64)
javascript_residuals = np.array([row['residual_px'] for row in checks], dtype=np.float64)
result = {
    'purpose': 'Numerical solver cross-check only; no new observation or physical validation.',
    'input_report_sha256': hashlib.sha256(source.read_bytes()).hexdigest(),
    'script_sha256': hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
    'python_version': platform.python_version(),
    'numpy_version': np.__version__,
    'method': 'Hartley coordinate normalization; homogeneous 8x9 DLT; full LAPACK SVD nullspace; denormalization.',
    'controls': len(controls),
    'checks': len(checks),
    'matrix': homography.tolist(),
    'design_singular_values': singular_values.tolist(),
    'rms_px': float(np.sqrt(np.mean(errors**2))),
    'max_px': float(errors.max()),
    'mean_residual_px': residuals.mean(axis=0).tolist(),
    'normalization_length_px': float(diagonal),
    'rms_panel_fraction': float(np.sqrt(np.mean(errors**2))/diagonal),
    'max_control_reprojection_error_px': float(np.linalg.norm(project(model)-observed, axis=1).max()),
    'max_matrix_element_delta_from_javascript': float(np.max(np.abs(homography-np.asarray(case['homography'])))),
    'max_check_coordinate_delta_from_javascript_px': float(np.max(np.abs(predicted-javascript_predictions))),
    'max_residual_component_delta_from_javascript_px': float(np.max(np.abs(residuals-javascript_residuals))),
    'rms_delta_from_javascript_px': float(abs(np.sqrt(np.mean(errors**2))-case['checks']['rms_px'])),
    'max_delta_from_javascript_px': float(abs(errors.max()-case['checks']['max_px'])),
    'agreement_tolerance_px': 1e-8,
    'tolerance_scope': 'Numerical implementation agreement only, not a physical uncertainty or accuracy criterion.',
    'unchanged_inputs': 'No optimization, annotation changes, model changes, outlier removal or selection changes.'
}
assert result['max_check_coordinate_delta_from_javascript_px'] < 1e-8
assert result['rms_delta_from_javascript_px'] < 1e-8
assert result['max_delta_from_javascript_px'] < 1e-8
print(json.dumps(result, indent=2))
