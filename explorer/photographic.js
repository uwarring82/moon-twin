import {projectPlanarPoint} from '../benchmarks/photographic.mjs';

const $=id=>document.getElementById(id);
const svgNS='http://www.w3.org/2000/svg';
const workbench=document.querySelector('[data-photo-status]');
const format=n=>Number.isFinite(n)?n.toFixed(2):'unavailable';
const pair=p=>Array.isArray(p)?p.map(format).join(', '):'unavailable';
const element=(name,attrs={})=>{const el=document.createElementNS(svgNS,name);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));return el;};
function circle(parent,point,r,attributes={}){parent.append(element('circle',{cx:point[0],cy:point[1],r,...attributes}));}
function cross(parent,[x,y],r=4){parent.append(element('path',{d:`M${x-r},${y-r} L${x+r},${y+r} M${x-r},${y+r} L${x+r},${y-r}`}));}
function metric(value,label){const block=document.createElement('div');block.className='photo-metric';const strong=document.createElement('strong');strong.textContent=value;const span=document.createElement('span');span.textContent=label;block.append(strong,span);$('photo-metrics').append(block);}

async function main(){
  const response=await fetch('../benchmarks/results/2026-12-12-apollo11-photo.json',{cache:'no-cache'});
  if(!response.ok)throw new Error(`Result unavailable (HTTP ${response.status})`);
  const suite=await response.json(),result=suite.cases?.find(c=>c.case_id==='B008');
  if(!result||!result.checks||!Array.isArray(result.annotations?.points))throw new Error('Result does not contain the declared photographic comparison.');
  const checks=result.checks,points=new Map(result.annotations.points.map(p=>[p.id,p]));
  const projection=result.homography;
  metric(`${checks.measured_count} / ${checks.expected_count}`,'measured / selected checks');
  metric(`${format(checks.rms_px)} px`,'radial RMS of measured checks');
  metric(`${format(checks.max_px)} px`,'largest measured check residual');
  metric(Number.isFinite(checks.rms_panel_fraction)?`${(100*checks.rms_panel_fraction).toFixed(2)} %`:'unavailable','RMS / projected panel diagonal');
  if(projection){
    for(const point of result.layout.features)circle($('photo-grid-points'),projectPlanarPoint(projection,point.model_uv),2);
    for(const control of result.calibration.rows){const p=points.get(control.id)?.image_px;if(!p)continue;$('photo-control-points').append(element('rect',{x:p[0]-5,y:p[1]-5,width:10,height:10}));const label=element('text',{x:p[0]+8,y:p[1]-7});label.textContent=control.id==='r4-c2'?'fit: r4-c2':'fit corner';$('photo-control-points').append(label);}
  }
  for(const row of checks.rows){
    const observation=points.get(row.id),observed=observation?.image_px,predicted=row.predicted_image_px;
    if(observed)circle($('photo-observed-points'),observed,4);
    if(predicted)cross($('photo-model-points'),predicted);
    if(observed&&predicted)$('photo-residual-lines').append(element('line',{x1:observed[0],y1:observed[1],x2:predicted[0],y2:predicted[1]}));
    const option=document.createElement('option');option.value=row.id;option.textContent=`${row.id}${observed?'':' — not measurable'}`;$('photo-feature').append(option);
    const tr=document.createElement('tr');
    for(const [i,[text,label]] of [[row.id,'Feature'],[observed?pair(observed):'Missing: '+(observation?.missing_reason||row.missing_reason),'Observed x, y / px'],[pair(row.residual_px),'Δx, Δy / px'],[format(row.error_px),'Distance / px']].entries()){
      const td=document.createElement(i===0?'th':'td');if(i===0)td.scope='row';else td.dataset.label=label;td.textContent=text;if(!observed)td.className='missing';tr.append(td);
    }
    $('photo-residual-table').append(tr);
  }
  $('photo-feature').addEventListener('change',()=>{
    $('photo-selected').replaceChildren();const id=$('photo-feature').value,row=checks.rows.find(p=>p.id===id),observation=points.get(id);
    if(!row){$('photo-feature-detail').textContent='Select a feature to inspect its recorded coordinates and visibility.';return;}
    const point=observation?.image_px||row.predicted_image_px;if(point)circle($('photo-selected'),point,12);
    $('photo-feature-detail').textContent=observation?.image_px?`${id}: observed (${pair(observation.image_px)}) px; predicted (${pair(row.predicted_image_px)}) px; Δ = (${pair(row.residual_px)}) px; distance ${format(row.error_px)} px. ${observation.note||''}`:`${id}: missing observation. ${observation?.missing_reason||row.missing_reason||''} A model projection, if shown, is not a measurement.`;
  });
  for(const [control,group] of [['photo-observed','photo-observed-points'],['photo-predicted','photo-model-points'],['photo-residuals','photo-residual-lines'],['photo-grid','photo-grid-points']]){
    $(control).addEventListener('change',()=>$(group).toggleAttribute('hidden',!$(control).checked));
  }
  $('photo-contrast').addEventListener('change',()=>{if($('photo-contrast').checked)$('photo-scan').setAttribute('filter','url(#photo-inspection-contrast)');else $('photo-scan').removeAttribute('filter');});
  $('photo-full').addEventListener('click',()=>{const full=$('photo-full').getAttribute('aria-pressed')!=='true';$('photo-full').setAttribute('aria-pressed',String(full));$('photo-full').textContent=full?'Show reflector detail':'Show full photograph';$('photo-overlay').setAttribute('viewBox',full?'-.5 -.5 4400 4600':'1550 1500 870 600');});
  $('photo-coverage-note').textContent=`${checks.measured_count} of ${checks.expected_count} predeclared check features are measured. Missing: ${checks.missing_ids?.join(', ')||'none'}. Signed mean Δx, Δy: (${pair(checks.mean_residual_px)}) px. Alignment controls are excluded from these summaries.`;
  $('photo-provenance').textContent=`Executed source revision: ${suite.commit||'unavailable'}; working tree ${suite.dirty?'had recorded changes':'clean'}. Production baseline: ${result.production_model.baseline_commit}. Exact input and executable hashes are in the report.`;
  $('photo-load-state').textContent=projection?'Retained baseline loaded. Overlay positions use the full-resolution scan coordinate system.':'No finite alignment is available; missing calibration is retained in the report.';
  workbench.dataset.photoStatus=projection?'ready':'indeterminate';
  window.__photoBenchmark={caseId:result.case_id,measured:checks.measured_count,expected:checks.expected_count,missing:checks.missing_ids,rms:checks.rms_px,physicalStatus:result.status,sourceHash:result.source_image?.sha256};
}
main().catch(error=>{workbench.dataset.photoStatus='error';$('photo-load-state').textContent=`The comparison could not be loaded: ${error.message}. Use the direct evidence links below.`;$('photo-load-state').classList.add('photo-error');});
