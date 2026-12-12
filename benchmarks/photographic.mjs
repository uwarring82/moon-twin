// Image-plane diagnostics only. A free homography removes projective camera
// pose and scale; it cannot establish a surveyed pose, absolute dimensions,
// an optical calibration or independent photographic validation.
const EPS=1e-12;
const RANK_TOLERANCE=1e-10;
const PANEL_CORNERS=[[0,0],[1,0],[1,1],[0,1]];
const dot=(a,b)=>a.reduce((sum,value,i)=>sum+value*b[i],0);
const length=a=>Math.hypot(...a);

function finitePoint(point,label) {
  if(!Array.isArray(point)||point.length!==2||point.some(value=>!Number.isFinite(value))) {
    throw new TypeError(label+' must be a finite two-coordinate array');
  }
  return point;
}
function finiteMatrix(matrix) {
  if(!Array.isArray(matrix)||matrix.length!==3||matrix.some(row=>!Array.isArray(row)||row.length!==3||row.some(value=>!Number.isFinite(value)))) {
    throw new TypeError('Homography must be a finite 3 by 3 matrix');
  }
  const scale=Math.max(...matrix.flat().map(Math.abs));
  if(scale===0) throw new RangeError('Homography cannot be zero');
  const m=matrix.map(row=>row.map(value=>value/scale));
  const terms=[m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1]),
    m[0][1]*(m[1][2]*m[2][0]-m[1][0]*m[2][2]),
    m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0])];
  const determinant=terms.reduce((sum,value)=>sum+value,0),magnitude=terms.reduce((sum,value)=>sum+Math.abs(value),0);
  if(Math.abs(determinant)<=EPS*magnitude) throw new RangeError('Homography is singular or numerically degenerate');
  return m;
}
function multiply(a,b) {
  return a.map(row=>b[0].map((_,column)=>row.reduce((sum,value,i)=>sum+value*b[i][column],0)));
}
function normalizePoints(points,label) {
  const count=points.length;
  const center=[0,1].map(axis=>points.reduce((sum,point)=>sum+point[axis],0)/count);
  const radius=Math.sqrt(points.reduce((sum,point)=>sum+(point[0]-center[0])**2+(point[1]-center[1])**2,0)/count);
  if(!Number.isFinite(radius)||radius===0) throw new RangeError(label+' controls have no usable extent');
  const scale=Math.SQRT2/radius;
  const normalized=points.map(point=>[(point[0]-center[0])*scale,(point[1]-center[1])*scale]);
  let xx=0,xy=0,yy=0;
  for(let i=0;i<count;i++) {
    const [x,y]=normalized[i]; xx+=x*x;xy+=x*y;yy+=y*y;
    for(let j=0;j<i;j++) if(Math.hypot(x-normalized[j][0],y-normalized[j][1])<=RANK_TOLERANCE) {
      throw new RangeError(label+' controls contain coincident points');
    }
  }
  if(xx*yy-xy*xy<=RANK_TOLERANCE*(xx+yy)**2) throw new RangeError(label+' controls are collinear or numerically degenerate');
  return {points:normalized,center,rms_radius:radius,
    transform:[[scale,0,-scale*center[0]],[0,scale,-scale*center[1]],[0,0,1]],
    inverse:[[1/scale,0,center[0]],[0,1/scale,center[1]],[0,0,1]]};
}

// Column-pivoted, twice-orthogonalized modified Gram-Schmidt. With only eight
// unknowns, this keeps the implementation local and avoids forming A^T A.
// The reported diagonal ratio is a rank diagnostic, not a condition number
// or an estimate of measurement uncertainty.
function solveLeastSquares(matrix,b) {
  const count=matrix[0].length;
  const columns=Array.from({length:count},(_,column)=>matrix.map(row=>row[column]));
  const permutation=Array.from({length:count},(_,i)=>i),r=Array.from({length:count},()=>Array(count).fill(0));
  const projected=[],diagonals=[],firstNorm=Math.max(...columns.map(length));
  for(let k=0;k<count;k++) {
    let pivot=k;
    for(let j=k+1;j<count;j++) if(length(columns[j])>length(columns[pivot])) pivot=j;
    [columns[k],columns[pivot]]=[columns[pivot],columns[k]];
    [permutation[k],permutation[pivot]]=[permutation[pivot],permutation[k]];
    for(let i=0;i<k;i++) [r[i][k],r[i][pivot]]=[r[i][pivot],r[i][k]];
    const norm=length(columns[k]);
    if(!Number.isFinite(norm)||norm<=RANK_TOLERANCE*firstNorm) throw new RangeError('Homography controls do not determine eight independent parameters');
    r[k][k]=norm;diagonals.push(norm);
    const q=columns[k].map(value=>value/norm); projected.push(dot(q,b));
    for(let j=k+1;j<count;j++) {
      const projection=dot(q,columns[j]);
      columns[j]=columns[j].map((value,i)=>value-projection*q[i]);
      const correction=dot(q,columns[j]);
      columns[j]=columns[j].map((value,i)=>value-correction*q[i]);
      r[k][j]=projection+correction;
    }
  }
  const pivoted=Array(count).fill(0),solution=Array(count).fill(0);
  for(let i=count-1;i>=0;i--) {
    pivoted[i]=(projected[i]-r[i].slice(i+1).reduce((sum,value,j)=>sum+value*pivoted[i+j+1],0))/r[i][i];
  }
  for(let i=0;i<count;i++) solution[permutation[i]]=pivoted[i];
  if(solution.some(value=>!Number.isFinite(value))) throw new RangeError('Homography solution is not finite');
  return {solution,rank:count,qr_diagonal_ratio:Math.min(...diagonals)/Math.max(...diagonals)};
}

export function projectPlanarPoint(matrix,point) {
  const m=finiteMatrix(matrix),[x,y]=finitePoint(point,'Model point');
  const terms=[m[2][0]*x,m[2][1]*y,m[2][2]],w=terms.reduce((sum,value)=>sum+value,0);
  const scale=terms.reduce((sum,value)=>sum+Math.abs(value),0);
  if(!Number.isFinite(w)||Math.abs(w)<=EPS*scale) throw new RangeError('Point lies on or too close to the projective horizon');
  const projected=[(m[0][0]*x+m[0][1]*y+m[0][2])/w,(m[1][0]*x+m[1][1]*y+m[1][2])/w];
  if(projected.some(value=>!Number.isFinite(value))) throw new RangeError('Projected image point is not finite');
  return projected;
}

function panelNormalization(matrix) {
  const m=finiteMatrix(matrix);
  const denominators=PANEL_CORNERS.map(([u,v])=>m[2][0]*u+m[2][1]*v+m[2][2]);
  if(Math.min(...denominators)*Math.max(...denominators)<=0) throw new RangeError('Projective horizon crosses the panel');
  const corners=PANEL_CORNERS.map(point=>projectPlanarPoint(matrix,point));
  const diagonal=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const normalizationLength=(diagonal(corners[0],corners[2])+diagonal(corners[1],corners[3]))/2;
  if(!Number.isFinite(normalizationLength)||normalizationLength<=0) throw new RangeError('Projected panel has no usable diagonal');
  return normalizationLength;
}

export function evaluatePlanarLandmarks(matrix,points) {
  if(!Array.isArray(points)) throw new TypeError('Landmarks must be an array');
  const normalizationLength=panelNormalization(matrix),ids=new Set();
  const rows=points.map(point=>{
    if(typeof point.id!=='string'||!point.id||ids.has(point.id)) throw new TypeError('Landmark identifiers must be unique nonempty strings');
    ids.add(point.id);finitePoint(point.model_uv,'Model landmark');
    const predicted=projectPlanarPoint(matrix,point.model_uv);
    if(point.image_px===null) {
      if(typeof point.missing_reason!=='string'||!point.missing_reason.trim()) throw new TypeError('Missing image landmarks need an explicit reason');
      return {id:point.id,status:'missing',model_uv:[...point.model_uv],image_px:null,predicted_image_px:predicted,
        residual_px:null,error_px:null,error_panel_fraction:null,missing_reason:point.missing_reason};
    }
    finitePoint(point.image_px,'Image landmark');
    const residual=predicted.map((value,i)=>value-point.image_px[i]),error=length(residual);
    return {id:point.id,status:'measured',model_uv:[...point.model_uv],image_px:[...point.image_px],predicted_image_px:predicted,
      residual_px:residual,error_px:error,error_panel_fraction:error/normalizationLength};
  });
  const measured=rows.filter(row=>row.status==='measured'),count=measured.length;
  const rms=count?Math.sqrt(measured.reduce((sum,row)=>sum+row.error_px**2,0)/count):null;
  const maximum=count?Math.max(...measured.map(row=>row.error_px)):null;
  return {expected_count:rows.length,measured_count:count,missing_ids:rows.filter(row=>row.status==='missing').map(row=>row.id),rows,
    rms_px:rms,max_px:maximum,
    mean_residual_px:count?[0,1].map(axis=>measured.reduce((sum,row)=>sum+row.residual_px[axis],0)/count):null,
    rms_panel_fraction:rms===null?null:rms/normalizationLength,
    max_panel_fraction:maximum===null?null:maximum/normalizationLength,
    normalization_length_px:normalizationLength,
    normalization_definition:'Arithmetic mean of the two projected unit-panel diagonal lengths; an image-size normalization only.',
    residual_convention:'predicted minus observed',
    uncertainty_px:null,
    uncertainty_note:'No pick covariance, film/scanner or lens-distortion model is imported; residuals are descriptive and share image/control systematics.'};
}

export function fitPlanarHomography(controls) {
  if(!Array.isArray(controls)||controls.length<4) throw new RangeError('At least four calibration controls are required');
  const ids=new Set();
  for(const control of controls) {
    if(typeof control.id!=='string'||!control.id||ids.has(control.id)) throw new TypeError('Calibration identifiers must be unique nonempty strings');
    ids.add(control.id);finitePoint(control.model_uv,'Calibration model point');finitePoint(control.image_px,'Calibration image point');
  }
  const model=normalizePoints(controls.map(row=>row.model_uv),'Model'),image=normalizePoints(controls.map(row=>row.image_px),'Image');
  const a=[],b=[];
  for(let i=0;i<controls.length;i++) {
    const [x,y]=model.points[i],[u,v]=image.points[i];
    a.push([x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]);b.push(u,v);
  }
  const solved=solveLeastSquares(a,b),h=solved.solution;
  const normalized=[[h[0],h[1],h[2]],[h[3],h[4],h[5]],[h[6],h[7],1]];
  let matrix=multiply(image.inverse,multiply(normalized,model.transform));
  const norm=Math.max(...matrix.flat().map(Math.abs));
  const scale=Math.abs(matrix[2][2])>EPS*norm?matrix[2][2]:norm;
  matrix=matrix.map(row=>row.map(value=>value/scale));
  const calibration=evaluatePlanarLandmarks(matrix,controls);
  return {matrix,calibration,diagnostics:{
    solver:'Unweighted, coordinate-normalized linear least squares with column-pivoted, reorthogonalized QR; normalized h33 fixed to 1.',
    rank:solved.rank,qr_diagonal_ratio:solved.qr_diagonal_ratio,numerical_rank_tolerance:RANK_TOLERANCE,
    scalar_observations:controls.length*2,fitted_parameters:8,algebraic_degrees_of_freedom:controls.length*2-8,
    model_centroid:model.center,model_rms_radius:model.rms_radius,image_centroid:image.center,image_rms_radius:image.rms_radius,
    calibration_note:controls.length===4?'Four controls determine eight projective parameters; a near-zero calibration residual is expected by construction and is not validation.':
      'These controls estimate registration. Their residuals are calibration diagnostics, not held-out observations.',
    covariance:null,covariance_note:'No measurement covariance or statistically identified noise model is supplied.'}};
}
