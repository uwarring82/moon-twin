// LROC's mapped positions are a spatial reference. They do not establish
// simultaneous presence, precise deployment times or present-day condition.
export const apollo11SiteURL=new URL('../data/sites/apollo11/site.json',import.meta.url);

export async function loadApollo11Site() {
  const response=await fetch(apollo11SiteURL);
  if(!response.ok) throw new Error('Apollo 11 mapping unavailable ('+response.status+')');
  const site=await response.json();
  if(site.schema_version!=='1.0.0' || !Array.isArray(site.equipment) || !Array.isArray(site.traverses) || !Array.isArray(site.photo_stations)) {
    throw new Error('Unsupported Apollo 11 mapping');
  }
  const ids=new Set();
  for(const point of [...site.equipment,...site.photo_stations]) {
    if(typeof point.id!=='string' || ids.has(point.id) || !Number.isFinite(point.east_m) || !Number.isFinite(point.north_m)) {
      throw new Error('Invalid Apollo 11 mapped position');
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
  const artifactId={psep:'apollo11-psep',lrrr:'apollo11-lrrr','lm-descent-stage':'apollo11-eagle-descent'}[point.id];
  const artifact=registry?.artifacts.find(row=>row.id===artifactId);
  const state=artifact?.states.find(row=>(row.valid_from===null || ms>=Date.parse(row.valid_from)) &&
    (row.valid_until===null || ms<Date.parse(row.valid_until)));
  if(state?.surface_present===null) return 'Deployment time unresolved at the selected UTC.';
  if(state?.surface_present===false) return 'Not deployed here at the selected UTC; this is a reference location.';
  if(state?.surface_present===true) return 'Historical presence recorded; condition and operation at this UTC are unresolved.';
  return point.camera ? 'Mapped photograph station; no astronaut or camera pose is reconstructed at the selected UTC.' :
    'Mapped equipment location; its state at the selected UTC is not resolved in this layer.';
}
