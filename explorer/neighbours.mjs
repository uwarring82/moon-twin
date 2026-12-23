// Links to related projects. A layer that is missing, malformed or marked unavailable is left out;
// with no usable layer the slot stays hidden. Never throws.
export function usableLayers(config){
  const rows=config&&Array.isArray(config.layers)?config.layers:[];
  return rows.filter(row=>row&&row.available===true&&/^[0-9a-f]{8,40}$/.test(row.pinned_commit)&&typeof row.label==='string'&&row.label&&typeof row.url==='string'&&/^https:\/\//.test(row.url));
}
export function renderNeighbours(slot,config){
  const layers=usableLayers(config);
  slot.replaceChildren();
  slot.hidden=layers.length===0;
  for(const layer of layers){
    const link=slot.ownerDocument.createElement('a');
    link.href=layer.url;
    link.textContent=layer.label;
    link.rel='noopener';
    slot.append(link);
  }
  return layers.length;
}
export async function loadNeighbours(slot,url='data/neighbours.json'){
  try{
    const response=await fetch(url);
    if(!response.ok) throw new Error(String(response.status));
    return renderNeighbours(slot,await response.json());
  }catch{
    return renderNeighbours(slot,null);
  }
}
