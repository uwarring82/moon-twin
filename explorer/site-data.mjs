// LROC's mapped positions are a spatial reference. They do not establish
// simultaneous presence, precise deployment times or present-day condition.
export const apollo11SiteURL=new URL('../data/sites/apollo11/site.json',import.meta.url);

export async function loadApollo11Site() {
  return loadSite('apollo11');
}

export async function loadSite(id) {
  if(!['apollo11','change-4','chandrayaan-3','luna-17'].includes(id)) id='apollo11';
  const response=await fetch(new URL('../data/sites/'+id+'/site.json',import.meta.url));
  if(!response.ok) throw new Error('Site mapping unavailable ('+response.status+')');
  const site=await response.json();
  if(site.schema_version!=='1.0.0' || !Array.isArray(site.equipment) || !Array.isArray(site.traverses) || !Array.isArray(site.photo_stations)) {
    throw new Error('Unsupported site mapping');
  }
  const ids=new Set();
  for(const point of [...site.equipment,...site.photo_stations]) {
    if(typeof point.id!=='string' || ids.has(point.id) || !Number.isFinite(point.east_m) || !Number.isFinite(point.north_m)) {
      throw new Error('Invalid site mapped position');
    }
    ids.add(point.id);
  }
  return site;
}

export function mappedFeature(site,id) {
  return site ? [...site.equipment,...site.photo_stations].find(point=>point.id===id) ?? null : null;
}

export function explorerFeatureURL(point,base=new URL('../surface.html',import.meta.url)) {
  const url=new URL(base);
  url.searchParams.set('mode','replay');
  url.searchParams.set('time','1969-07-21T18:00:00Z');
  url.searchParams.set('feature',point.id);
  return url.href;
}

export function mappedFeatureStatus(point,ms,registry) {
  if(!point) return '';
  const artifactId={psep:'apollo11-psep',lrrr:'apollo11-lrrr','tv-camera':'apollo11-tv-camera',flag:'apollo11-flag','lm-descent-stage':'apollo11-eagle-descent'}[point.id];
  const artifact=registry?.artifacts.find(row=>row.id===artifactId);
  const state=artifact?.states.find(row=>(row.valid_from===null || ms>=Date.parse(row.valid_from)) &&
    (row.valid_until===null || ms<Date.parse(row.valid_until)));
  if(state?.surface_present===null) return 'Deployment time unresolved at the selected UTC.';
  if(state?.surface_present===false) return 'Not deployed here at the selected UTC; this is a reference location.';
  if(point.id==='flag' && state?.surface_present===true) return state.state==='standing-before-ascent' ?
    'Flag standing before ascent; cloth shape and orientation are approximate.' :
    'Flag left on the Moon, probably toppled at liftoff. Later pose and condition are unresolved; only its mapped location is marked.';
  if(point.id==='psep' && state?.state==='deployed; ceased-responding') {
    return 'Seismometer ceased responding on 25 August 1969. Hardware was left in place; later physical condition is unresolved.';
  }
  if(state?.surface_present===true) return 'Historical presence recorded; condition and operation at this UTC are unresolved.';
  return point.camera ? 'Mapped photograph station; no astronaut or camera pose is reconstructed at the selected UTC.' :
    'Mapped equipment location; its state at the selected UTC is not resolved in this layer.';
}
