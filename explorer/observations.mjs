// Operational observations are context at the spacecraft, never surface measurements.
// Keep this normalization equivalent to tools/fetch_observations.py (fixture checked).
export const adapterVersion='1.0.0';
const fields={
  mag:[['magnetic_field_magnitude','nT',null,['bt'],true],
    ['magnetic_field_gse','nT','GSE',['bx_gse','by_gse','bz_gse'],false]],
  wind:[['proton_speed','km/s',null,['proton_speed'],true],
    ['proton_density','cm^-3',null,['proton_density'],true],
    ['proton_temperature','K',null,['proton_temperature'],true]],
};
const good=sample=>sample.value!==null && !['flagged','missing'].includes(sample.quality.status);
const canonical=value=>JSON.stringify(value, Object.keys(value).sort());

export function utcMilliseconds(value,{allowNaive=false}={}) {
  if(typeof value!=='string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)?$/.test(value))
    throw new TypeError('Invalid observation timestamp');
  if(!/(?:Z|[+-]\d\d:\d\d)$/.test(value)) {
    if(!allowNaive) throw new TypeError('Observation time needs a timezone');
    value+='Z';
  }
  const calendar=Date.parse(value.slice(0,19)+'Z');
  if(!Number.isFinite(calendar)||new Date(calendar).toISOString().slice(0,19)!==value.slice(0,19))
    throw new TypeError('Invalid calendar date');
  const ms=Date.parse(value);
  if(!Number.isFinite(ms)) throw new TypeError('Invalid observation timestamp');
  return ms;
}

function finite(value,nonnegative) {
  if(value===null) return null;
  if(typeof value!=='number' || !Number.isFinite(value)) throw new TypeError('Measurement must be finite or null');
  return nonnegative && value<0 ? null : value;
}
function quality(row,value) {
  const flags=Object.fromEntries(Object.entries(row).filter(([key])=>key==='overall_quality'||key.endsWith('_flag')));
  const values=Object.values(flags);
  if(values.some(v=>v!==null && (typeof v!=='number' || !Number.isFinite(v)))) throw new TypeError('Invalid quality flag');
  return {status:value===null?'missing':values.some(v=>v!==null&&v!==0)?'flagged':
    values.length&&values.every(v=>v===0)?'provisional':'unassessed',flags};
}

export function normalizeNoaa(payload,product) {
  if(!fields[product] || !Array.isArray(payload) || !payload.length) throw new TypeError('Unknown or empty NOAA product');
  const specifications=fields[product], selected=new Map();
  const required=['time_tag','active','source',...specifications.flatMap(spec=>spec[3])];
  let duplicates=0,inactive=0;
  for(const row of payload) {
    if(!row || Array.isArray(row) || required.some(key=>!Object.hasOwn(row,key))) throw new TypeError('NOAA product schema changed');
    if(typeof row.active!=='boolean'||typeof row.source!=='string'||!row.source.trim()) throw new TypeError('Invalid active/source metadata');
    const time=new Date(utcMilliseconds(row.time_tag,{allowNaive:true})).toISOString();
    if(!row.active) {inactive++;continue;}
    if(selected.has(time)) {
      if(canonical(selected.get(time))!==canonical(row)) throw new TypeError('Conflicting active sources or duplicate at '+time);
      duplicates++;
    } else selected.set(time,row);
  }
  if(!selected.size) throw new TypeError('No active spacecraft samples');
  const rows=[...selected.entries()].sort(([a],[b])=>a.localeCompare(b));
  const series=specifications.map(([id,unit,frame,names,nonnegative])=>{
    const samples=rows.map(([time,row])=>{
      const values=names.map(name=>finite(row[name],nonnegative));
      const value=values.includes(null)?null:values.length===1?values[0]:values;
      return {time,value,source:row.source,active:true,quality:quality(row,value),uncertainty:null};
    });
    if(!samples.some(good)) throw new TypeError('No usable samples for '+id);
    return {id,quantity:id,unit,frame,input_id:product,cadence_seconds:60,max_gap_seconds:900,
      uncertainty:null,uncertainty_reason:'Not supplied in the operational product; no uncertainty inferred from active or sample count.',samples};
  });
  return {series,counts:{raw_rows:payload.length,active_rows:selected.size,inactive_rows:inactive,identical_duplicates_removed:duplicates}};
}

export function coverageOf(series) {
  const times=series.flatMap(item=>item.samples.map(sample=>sample.time)).sort();
  if(!times.length) throw new TypeError('Empty observation coverage');
  return {start:times[0],end:times.at(-1),end_exclusive:false};
}

export function validateObservation(manifest) {
  if(manifest?.schema_version!==adapterVersion || !['now','replay'].includes(manifest.mode) ||
    !Array.isArray(manifest.series) || !manifest.series.length || !Array.isArray(manifest.inputs))
    throw new TypeError('Invalid observation manifest');
  const start=utcMilliseconds(manifest.coverage?.start),end=utcMilliseconds(manifest.coverage?.end);
  if(end<start || typeof manifest.coverage.end_exclusive!=='boolean') throw new TypeError('Invalid observation coverage');
  const ids=new Set(), inputs=new Set(manifest.inputs.map(input=>input.id));
  for(const item of manifest.series) {
    if(ids.has(item.id)||!inputs.has(item.input_id)||!Array.isArray(item.samples)||!item.samples.length||
      typeof item.unit!=='string'||!(item.max_gap_seconds>0)) throw new TypeError('Invalid observation series');
    ids.add(item.id);
    let previous=-Infinity;
    for(const sample of item.samples) {
      const ms=utcMilliseconds(sample.time);
      if(ms<=previous || ms<start || ms>end || (manifest.coverage.end_exclusive&&ms===end)) throw new TypeError('Unsorted samples or invalid coverage');
      previous=ms;
      if(typeof sample.source!=='string'||!sample.source||
        !['good','provisional','unassessed','flagged','missing'].includes(sample.quality?.status)) throw new TypeError('Invalid sample metadata');
      if(sample.value!==null) {
        const values=Array.isArray(sample.value)?sample.value:[sample.value];
        if(!values.length || values.some(v=>typeof v!=='number'||!Number.isFinite(v))) throw new TypeError('Invalid sample value');
      }
    }
  }
  return manifest;
}

// Select an actual acquisition; never interpolate, propagate or relabel its time.
export function selectObservation(manifest,seriesId,sceneTime,mode,now=Date.now()) {
  if(mode==='sandbox'||manifest.mode!==mode) return {status:'unavailable',reason:'No matching observation mode'};
  const ms=typeof sceneTime==='number'?sceneTime:utcMilliseconds(sceneTime);
  if(!Number.isFinite(ms)||!Number.isFinite(now)) throw new TypeError('Selection needs finite UTC times');
  if(mode==='now'&&Math.abs(ms-now)>60000) return {status:'unavailable',reason:'Now mode requires the current UTC'};
  const start=utcMilliseconds(manifest.coverage.start),end=utcMilliseconds(manifest.coverage.end);
  if(mode==='replay'&&(ms<start||ms>end||(manifest.coverage.end_exclusive&&ms===end)))
    return {status:'unavailable',reason:'Selected UTC is outside archive coverage'};
  const item=manifest.series.find(series=>series.id===seriesId);
  if(!item) return {status:'unavailable',reason:'Quantity not included in this product'};
  const sample=item.samples.findLast(sample=>utcMilliseconds(sample.time)<=ms);
  if(!sample) return {status:'unavailable',reason:'No preceding sample'};
  const offsetSeconds=(ms-utcMilliseconds(sample.time))/1000;
  const ageSeconds=(now-utcMilliseconds(sample.time))/1000;
  if(mode==='now'&&ageSeconds<0) return {status:'unavailable',reason:'Observation is in the future'};
  const status=!good(sample)?sample.quality.status:
    mode==='now' && ageSeconds>manifest.stale_after_seconds?'stale':
    offsetSeconds>item.max_gap_seconds?'gap':'available';
  return {status,reason:status==='gap'?'Gap exceeds sample selection window':null,sample,series:item,offsetSeconds,ageSeconds};
}

export function promoteObservation(previous,candidate,wallClock=Date.now()) {
  validateObservation(candidate);
  if(candidate.mode!=='now') throw new TypeError('Only a current observation manifest can be promoted');
  for(const item of candidate.series) {
    const usable=item.samples.findLast(good);
    if(!usable) throw new TypeError('No usable observations in '+item.id);
    const age=(wallClock-utcMilliseconds(usable.time))/1000;
    if(age< -60) throw new TypeError('Provider returned a future observation');
    if(age>candidate.stale_after_seconds) throw new TypeError('Provider observations exceed the freshness window');
    const older=previous?.series.find(series=>series.id===item.id);
    if(older&&utcMilliseconds(item.samples.at(-1).time)<utcMilliseconds(older.samples.at(-1).time))
      throw new TypeError('Provider returned an older observation window');
  }
  return candidate;
}

export async function sha256(bytes) {
  const result=await crypto.subtle.digest('SHA-256',bytes);
  return [...new Uint8Array(result)].map(value=>value.toString(16).padStart(2,'0')).join('');
}

export async function fetchBytes(url,{timeoutSeconds=15,maxBytes=12582912,fetcher=fetch}={}) {
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeoutSeconds*1000);
  try {
    const response=await fetcher(url,{signal:controller.signal,cache:'no-store',credentials:'omit'});
    if(!response.ok) throw new Error('HTTP '+response.status);
    if(Number(response.headers.get('content-length'))>maxBytes) throw new Error('Observation response exceeds size limit');
    const reader=response.body.getReader(),chunks=[];let size=0;
    try {
      while(true) {
        const {done,value}=await reader.read();if(done) break;
        size+=value.byteLength;
        if(size>maxBytes) {await reader.cancel();throw new Error('Observation response exceeds size limit');}
        chunks.push(value);
      }
    } finally {reader.releaseLock();}
    const bytes=new Uint8Array(size);let offset=0;
    for(const chunk of chunks) {bytes.set(chunk,offset);offset+=chunk.length;}
    return {bytes,response};
  } finally {clearTimeout(timer);}
}

export async function fetchNoaa(config,{fetcher=fetch,now=()=>new Date().toISOString(),transformSource=null}={}) {
  const inputs=[],series=[],rawInputs=[];
  // Sequential requests keep provider traffic bounded. No automatic short retry.
  for(const product of config.products) {
    const {bytes,response}=await fetchBytes(product.url,{timeoutSeconds:config.timeout_seconds,maxBytes:config.max_response_bytes,fetcher});
    const text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes);
    const normalized=normalizeNoaa(JSON.parse(text.replace(/^\uFEFF/,'')),product.id),hash=await sha256(bytes);
    const path='raw/'+hash+'.json';
    inputs.push({id:product.id,source_id:config.source_id,url:product.url,media_type:'application/json',
      retrieved_at:now(),http_last_modified:response.headers.get('last-modified'),http_etag:response.headers.get('etag'),
      product_version:null,product_version_reason:'Mutable operational feed; SHA-256 identifies the exact response.',
      sha256:hash,raw_path:path,compression:null,byte_length:bytes.length,rights_reference:config.rights_reference,
      coverage:coverageOf(normalized.series),counts:normalized.counts});
    rawInputs.push({path,sha256:hash,encoding:'utf-8',text});
    series.push(...normalized.series);
  }
  // Bind the derived data to the exact browser adapter, also retained in exports.
  // The UI executes a module loaded from these same bytes. This keeps provenance
  // exact even if the site is redeployed while a page remains open.
  const code=transformSource?.bytes??(await fetchBytes(new URL('./observations.mjs',import.meta.url),{maxBytes:250000,fetcher})).bytes;
  const transform={id:'normalize-noaa-rtsw-browser',version:adapterVersion,code:'explorer/observations.mjs',sha256:await sha256(code)};
  const manifest={schema_version:adapterVersion,id:config.id,mode:'now',status:'available',kind:'observed-upstream',
    retrieved_at:now(),transform,source_id:config.source_id,documentation:config.documentation,
    location:config.location,stale_after_seconds:config.stale_after_seconds,selection:config.selection,
    quality_policy:config.quality_policy,lunar_surface_estimate:null,
    lunar_surface_estimate_reason:'No spacecraft-to-Moon propagation, wake, magnetotail or charging model is validated here.',
    inputs,series,coverage:coverageOf(series)};
  if(config.retained_span_seconds) {
    const cutoff=utcMilliseconds(manifest.coverage.end)-config.retained_span_seconds*1000;
    for(const item of series) item.samples=item.samples.filter(sample=>utcMilliseconds(sample.time)>=cutoff);
    manifest.coverage=coverageOf(series);
    manifest.retained_span_seconds=config.retained_span_seconds;
  }
  validateObservation(manifest);
  return {format:'moon-twin-observation-evidence',version:adapterVersion,manifest,raw_inputs:rawInputs,
    transform_source:{path:transform.code,sha256:transform.sha256,encoding:'utf-8',text:new TextDecoder('utf-8',{ignoreBOM:true}).decode(code)}};
}
