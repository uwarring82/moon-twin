// Source/implementation correspondence only: no photograph fit or physical accuracy test.
import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';

const root=new URL('../',import.meta.url),read=path=>readFileSync(new URL(path,root));
const json=path=>JSON.parse(read(path));
const audit=json('data/engineering/apollo11/lrrr-parameter-audit.json');
const registry=json(audit.source_registry),manifest=json('data/models/apollo11-equipment/manifest.json');
const catalogue=new Set(read('data/sources.tsv').toString().trim().split(/\r?\n/).slice(1).map(row=>row.split('\t')[0]));
const text=value=>typeof value==='string'&&value.trim().length>0;
const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const pathValid=path=>text(path)&&!path.startsWith('/')&&!path.split('/').includes('..')&&existsSync(new URL(path,root));
const factors={in:.0254,cm:.01,ft:.3048};
function index(rows,key='id') {
  assert(Array.isArray(rows)&&rows.length,'nonempty record array required');
  const result=new Map();
  for(const row of rows) { assert(text(row[key])&&!result.has(row[key]),`missing/duplicate ${key}`);result.set(row[key],row); }
  return result;
}
function convert(original,converted,factor=1) {
  if(original===null) { assert.equal(converted,null,'unknown must remain null');return; }
  if(object(original)||Array.isArray(original)) {
    assert.equal(Array.isArray(converted),Array.isArray(original),'conversion shape');
    assert.deepEqual(Object.keys(converted??{}),Object.keys(original),'conversion keys');
    for(const key of Object.keys(original)) convert(original[key],converted[key],factor);
    return;
  }
  assert(Number.isFinite(original)&&Number.isFinite(converted),'finite numerical value required');
  assert(Math.abs(converted-original*factor)<=8*Number.EPSILON*Math.max(1,Math.abs(original*factor)),'exact conversion differs');
}

export function validateLrrrAudit(data) {
  assert.equal(data.schema_version,'1.0.0');assert.equal(data.geometry_changed,false);
  assert.equal(data.source_registry,'data/engineering/apollo11/registry.json');
  assert(/^[a-f0-9]{40}$/.test(data.baseline.commit));assert(/^[a-f0-9]{40}$/.test(data.baseline.retrieval_freeze));
  const files=index(data.baseline.files,'repository_path');
  for(const [path,file] of files) { assert(pathValid(path),'invalid implementation path');assert(/^[a-f0-9]{64}$/.test(file.sha256),'invalid baseline hash'); }
  const docs=index(registry.documents),constraints=index(registry.candidate_constraints);
  const reviews=index(data.source_reviews,'source_id'),production=index(manifest.sources);
  for(const [sourceId,review] of reviews) {
    assert(catalogue.has(sourceId),'unknown source alias');
    assert(text(review.edition)&&Object.hasOwn(review,'revision')&&text(review.applicability?.statement),'missing edition/applicability');
    if(review.document_id===null) {
      assert(production.has(sourceId),'unknown production source');assert.equal(review.locator,production.get(sourceId).locator);
      assert.equal(review.scan_sha256,null);assert.equal(review.scan_size_bytes,null);assert(text(review.hash_missing_reason));
      continue;
    }
    const doc=docs.get(review.document_id);assert(doc&&doc.source_id===sourceId,'document/source mismatch');
    assert.deepEqual(review.applicability,doc.applicability,'applicability mismatch');
    for(const [key,scanKey] of [['scan_sha256','sha256'],['scan_size_bytes','size_bytes'],['scan_pdf_pages','pdf_pages']]) {
      assert.equal(review[key],doc.scan[scanKey],`scan identity mismatch: ${key}`);
    }
    assert(review.visually_inspected_pdf_pages.length>0);
    assert.equal(new Set(review.visually_inspected_pdf_pages).size,review.visually_inspected_pdf_pages.length);
    for(const page of review.visually_inspected_pdf_pages) assert(Number.isInteger(page)&&page>=1&&page<=doc.scan.pdf_pages,'page outside scan');
    const locators=index(doc.inspection.locators);
    for(const [id,locator] of index(review.locators)) {
      assert.deepEqual(locator,locators.get(id),'locator differs from source registry');
      assert(review.visually_inspected_pdf_pages.includes(locator.pdf_page),'locator not visually reviewed');
    }
  }
  const quantities=index(data.quantities),statuses=new Set(Object.keys(data.conventions.status));
  for(const quantity of quantities.values()) {
    assert(text(quantity.measurement_boundary)&&text(quantity.b008_relationship),'missing measurement boundary/correspondence');
    assert(Array.isArray(quantity.unknowns)&&quantity.unknowns.length&&Array.isArray(quantity.conflicts));
    const {current,physical}=quantity;
    assert(text(current.expression)&&statuses.has(current.status)&&statuses.has(physical.status));
    assert(['m','count'].includes(current.unit)&&physical.unit===current.unit,'quantity units differ');
    assert(Object.hasOwn(physical,'uncertainty'),'uncertainty must be explicit');
    assert(physical.uncertainty===null||Number.isFinite(physical.uncertainty)&&physical.uncertainty>=0);
    convert(current.nominal_value,current.nominal_value);convert(physical.value,physical.value);
    if(current.status==='unsupported') assert.equal(current.nominal_value,null,'unsupported current value must remain null');
    if(physical.status==='unsupported') { assert.equal(physical.value,null,'unsupported physical value must remain null');assert.equal(physical.uncertainty,null); }
    assert(Array.isArray(current.implementation)&&current.implementation.length);
    for(const location of current.implementation) assert(files.has(location.path)&&text(location.selector),'unbound implementation selector');
    assert(Array.isArray(quantity.source_evidence)&&quantity.source_evidence.length);
    for(const evidence of quantity.source_evidence) {
      const review=reviews.get(evidence.source_id);assert(review&&text(evidence.relationship),'unreviewed source reference');
      if(review.document_id!==null) {
        assert.equal(evidence.document_id,review.document_id,'evidence document mismatch');
        assert(review.locators.some(row=>row.id===evidence.locator_id),'unknown reviewed locator');
      }
      if(evidence.constraint_id) {
        const constraint=constraints.get(evidence.constraint_id);assert(constraint,'unknown candidate constraint');
        assert(constraint.source_evidence.some(row=>row.document_id===evidence.document_id&&row.locator_id===evidence.locator_id),'constraint locator mismatch');
        assert.deepEqual(evidence.original,constraint.original,'constraint original differs');
        assert.deepEqual(evidence.converted_si,constraint.converted_si,'constraint conversion differs');
      }
      if(evidence.original) {
        const original=evidence.original,factor=factors[original.unit],converted=evidence.converted_si;
        if(factor) { assert.equal(converted?.unit,'m');assert.equal(converted.exact_conversion_factor,factor,'exact conversion factor differs');convert(original.value,converted.value,factor); }
        else { assert(['count','reflector_face_diameter'].includes(original.unit));assert.equal(converted,null);convert(original.value,original.value); }
      }
    }
    if(physical.status==='nominal') assert(quantity.source_evidence.some(e=>{
      const value=e.converted_si??e.original;return value?.unit===physical.unit&&JSON.stringify(value.value)===JSON.stringify(physical.value);
    }),'nominal physical value lacks matching source quantity');
  }
  const plan=index(json('data/validation/plan.json').layers);
  for(const id of data.b008.validation_plan_ids) assert(plan.has(id),'unknown validation plan entry');
  assert(text(data.later_hypothesis.statement)&&text(data.later_hypothesis.test_boundary)&&data.later_hypothesis.evidence_needed.length);
}

test('LRRR audit preserves source identity, exact units and explicit unknown boundaries',()=>validateLrrrAudit(audit));

test('LRRR audit quantities correspond to the actual constructor and B008 extractor',async t=>{
  // This is a historical audit, not a permanent freeze on future model revisions.
  const changed=audit.baseline.files.filter(f=>f.repository_path!==audit.source_registry&&digest(read(f.repository_path))!==f.sha256);
  if(changed.length) { t.skip('Historical audit inputs differ: '+changed.map(f=>f.repository_path).join(', ')+'; retain this audit and add a new revision.');return; }
  const [{createEquipmentModel},{extractLrrrLayoutFromModel},T]=await Promise.all([
    import('../explorer/equipment.mjs'),import('../benchmarks/photographic-layout.mjs'),import('../explorer/vendor/three.module.min.js')]);
  const spec=manifest.models.find(row=>row.id==='lrrr'),model=createEquipmentModel(spec),layout=extractLrrrLayoutFromModel(model,spec);
  const value=id=>audit.quantities.find(row=>row.id===id).current.nominal_value;
  const near=(a,b)=>assert(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-8,`${a} != ${b} (numerical tolerance only)`);
  const body=model.getObjectByName('lrrr-panel'),discs=model.getObjectByName('lrrr-corner-cubes'),holders=model.getObjectByName('lrrr-corner-cube-holders');
  const outline=value('panel-outline'),count=value('array-count'),pitch=value('aperture-pitch'),margins=value('edge-margins');
  const rim=value('holder-and-aperture-rim'),plane=value('entrance-plane'),frame=value('panel-perimeter-frame');
  try {
    assert.equal(body.geometry.type,'BoxGeometry');assert.equal(discs.geometry.type,'CircleGeometry');
    near(body.geometry.parameters.width,outline.width);near(body.geometry.parameters.depth,outline.depth);near(body.geometry.parameters.height,value('panel-thickness'));
    near(discs.geometry.parameters.radius*2,value('optical-face-diameter'));assert.equal(discs.geometry.parameters.segments,18);
    assert.equal(holders.geometry.type,'CylinderGeometry');assert.equal(holders.geometry.parameters.openEnded,false);
    near(holders.geometry.parameters.radiusTop*2,rim.outer_diameter);near(holders.geometry.parameters.radiusBottom*2,rim.outer_diameter);
    near(holders.geometry.parameters.height,rim.height);near(rim.outer_diameter/2-discs.geometry.parameters.radius,rim.radial_surround);
    assert.equal(value('physical-cavity'),null);assert.equal(layout.aperture_count,count.count);assert.equal(layout.features.length,count.count);
    assert.equal(holders.count,count.count);
    assert.equal(count.count,count.rows*count.columns);assert.equal(count.rows,spec.geometry.rows);assert.equal(count.columns,spec.geometry.columns);
    const bounds=body.geometry.boundingBox,matrix=new T.Matrix4(),holder=new T.Matrix4(),facet=new T.Matrix4();
    near(bounds.max.x-bounds.min.x,outline.width);near(bounds.max.z-bounds.min.z,outline.depth);
    for(let i=0;i<layout.features.length;i++) {
      const feature=layout.features[i],row=Math.floor(i/count.columns),column=i%count.columns;
      assert.equal(feature.id,`r${row}-c${column}`);discs.getMatrixAt(i,matrix);holders.getMatrixAt(i,holder);
      const [x,y,z]=feature.local_xyz_m;[x,y,z].forEach((v,k)=>near(v,matrix.elements[12+k]));near(x,holder.elements[12]);near(z,holder.elements[14]);
      near(y,plane.local_y);near(feature.aperture_plane_offset_m,plane.above_box_top);
      near(y-bounds.max.y,plane.above_box_top);near(y-holder.elements[13]-rim.height/2,plane.above_holder_cap);
      near(feature.model_uv[0],(x-bounds.min.x)/(bounds.max.x-bounds.min.x));near(feature.model_uv[1],(z-bounds.min.z)/(bounds.max.z-bounds.min.z));
      if(column) near(x-layout.features[i-1].local_xyz_m[0],pitch.x);
      if(row) near(z-layout.features[i-count.columns].local_xyz_m[2],pitch.z);
      for(const [coord,edge,index,size] of [[x,bounds.min.x,column,count.columns],[z,bounds.min.z,row,count.rows]]) if(index===0||index===size-1) {
        const margin=Math.abs(edge)-Math.abs(coord);near(margin,margins.centre);
        near(margin-discs.geometry.parameters.radius,margins.optical_edge);near(margin-rim.outer_diameter/2,margins.holder_edge);
      }
      for(let sector=0;sector<3;sector++) { model.getObjectByName('lrrr-schematic-facet-'+sector).getMatrixAt(i,facet);near(facet.elements[13]-y,plane.facet_above_disc); }
    }
    const trims=[];model.traverse(part=>{if(['lrrr-side-frame','lrrr-end-frame'].includes(part.name)) trims.push(part);});assert.equal(trims.length,4);
    for(const trim of trims) {
      near(trim.geometry.parameters.height,frame.width);near(trim.position.y,frame.centre_y);
      near(trim.geometry.parameters[trim.name==='lrrr-side-frame'?'width':'depth'],frame.width);
      near(trim.position.y-trim.geometry.parameters.height/2,frame.bottom_y);near(trim.position.y+trim.geometry.parameters.height/2,frame.top_y);
    }
    for(const corner of layout.panel_corners) near(corner.local_xyz_m[1],bounds.max.y);
    assert.deepEqual(json('benchmarks/cases/B008.json').calibration_controls.map(row=>row.id),audit.b008.calibration_controls);
  } finally { model.traverse(part=>{part.geometry?.dispose();if(part.material) for(const material of Array.isArray(part.material)?part.material:[part.material]) material.dispose();}); }
});

function rejects(mutate,pattern) { const changed=structuredClone(audit);mutate(changed);assert.throws(()=>validateLrrrAudit(changed),pattern); }
test('LRRR audit rejects broken source identities, locators and scan pages',()=>{
  rejects(a=>{a.source_reviews[0].scan_sha256='0'.repeat(64);},/scan identity/);
  rejects(a=>{a.source_reviews[0].visually_inspected_pdf_pages.push(999);},/page outside scan/);
  rejects(a=>{a.quantities[0].source_evidence[2].locator_id='missing';},/unknown reviewed locator/);
  rejects(a=>{a.quantities[0].source_evidence[0].source_id='missing';},/unreviewed source/);
});
test('LRRR audit rejects unit drift and numerical replacement of unknown quantities',()=>{
  rejects(a=>{a.quantities[0].source_evidence[0].converted_si.exact_conversion_factor=.025;},/exact conversion factor/);
  rejects(a=>{a.quantities[0].source_evidence[0].converted_si.value=.47;},/exact conversion differs/);
  rejects(a=>{a.quantities[0].physical.value=0;},/unsupported physical value/);
  rejects(a=>{delete a.quantities[0].physical.uncertainty;},/uncertainty must be explicit/);
});
