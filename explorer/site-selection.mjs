// Display choices, not reconstructed cameras or environmental calibration.
export const siteViews={
  apollo11:{utc:'1969-07-21T18:00:00Z'},
  'change-4':{utc:'2019-01-03T12:00:00Z',distance:180,height:100,walk:true,
    summary:'Far side · 5 m local / 20 m regional posts · Survey after landing',
    terrainNote:'DTM: NAC_DTM_CHANGE4, images 2019-02-01 (after landing). No gaps in the bundled grids.'},
  'chandrayaan-3':{utc:'2023-08-24T12:00:00Z',distance:180,height:100,walk:true,
    summary:'3 m local / 5 m regional posts · Survey before landing · Grid ends at ±660 m',
    terrainNote:'DTM: NAC_DTM_VIKRAMSITE1, images 2023-07-03, before landing. Source no-data gaps begin about 680 m away; the displayed grid stops at ±660 m. Gaps are not filled.'},
  'luna-17':{utc:'1970-11-18T12:00:00Z',distance:900,height:620,walk:false,
    summary:'Regional flight only · ~59 m source sampling · Rover unresolved',
    terrainNote:'Regional terrain only, ~59 m source sampling. SLDEM2015 (2015 product; individual acquisition dates unresolved). No close grid; rover and tracks are unresolved. No gaps in the bundled grid.'},
};
export function selectSite(search='') {
  const id=new URLSearchParams(search).get('site');
  return Object.hasOwn(siteViews,id) ? id : 'apollo11';
}
export function sitePosition(site) {
  return {latitude_deg:site.registration.latitude_deg,longitude_east_deg:site.registration.longitude_east_deg};
}
export function siteLimits(id,site) {
  return `${siteViews[id].terrainNote} Absolute registration unvalidated. ${site.registration.note} ${site.uncertainty.limitations.join(' ')} No accuracy claimed. No site-specific environment accuracy; thermal models are unchanged and are not displayed here.`;
}
