import {loadApollo11Site,explorerFeatureURL} from './site-data.mjs';

const $=selector=>document.querySelector(selector);
const NS='http://www.w3.org/2000/svg';
const svg=$('#site-plan');
function node(tag,attrs={},text) {
  const result=document.createElementNS(NS,tag);
  for(const [key,value] of Object.entries(attrs)) result.setAttribute(key,value);
  if(text!==undefined) result.textContent=text;
  return result;
}
const metres=value=>(Math.abs(value)<.05?0:value).toFixed(1)+' m';

try {
  const site=await loadApollo11Site();
  const points=[...site.equipment,...site.photo_stations];
  const extent=[...points.map(p=>[p.east_m,p.north_m]),...site.traverses.flatMap(route=>route.segments.flatMap(s=>s.east_north_m))];
  const minE=Math.min(...extent.map(p=>p[0]))-10, maxE=Math.max(...extent.map(p=>p[0]))+10;
  const minN=Math.min(...extent.map(p=>p[1]))-10, maxN=Math.max(...extent.map(p=>p[1]))+10;
  const span=Math.ceil(Math.max(maxE-minE,maxN-minN)/20)*20;
  const left=(minE+maxE-span)/2, top=-(minN+maxN+span)/2;
  svg.setAttribute('viewBox',[left,top,span,span].join(' '));
  const background=node('image',{href:'../explorer/assets/tranquility.webp',x:-256,y:-256,width:512,height:512,opacity:.6,hidden:'hidden'});
  background.style.display='none'; svg.append(background);
  const grid=node('g',{'aria-hidden':'true'});
  for(let east=Math.ceil(left/20)*20;east<left+span;east+=20) {
    grid.append(node('path',{d:`M${east} ${top}v${span}`,stroke:'#7a9194','stroke-width':.18,'stroke-dasharray':'1 1'}));
    grid.append(node('text',{x:east+1,y:top+span-3,'font-size':2.8},east+' E'));
  }
  for(let north=Math.ceil(-(top+span)/20)*20;north<-top;north+=20) {
    grid.append(node('path',{d:`M${left} ${-north}h${span}`,stroke:'#7a9194','stroke-width':.18,'stroke-dasharray':'1 1'}));
    if(-north-1>top+3) grid.append(node('text',{x:left+2,y:-north-1,'font-size':2.8},north+' N'));
  }
  grid.append(node('text',{x:left+span-7,y:top+6,'font-size':3.5},'N'));
  grid.append(node('path',{d:`M${left+span-6} ${top+16}v-7m-1.6 2 1.6-2 1.6 2`,stroke:'#263e46','stroke-width':.45,fill:'none'}));
  svg.append(grid);
  for(const route of site.traverses) {
    const group=node('g',{'data-route':route.astronaut,'aria-hidden':'true',fill:'none',stroke:route.astronaut==='CDR'?'#236182':'#c35c2e','stroke-width':.32,opacity:.8});
    for(const segment of route.segments) group.append(node('polyline',{points:segment.east_north_m.map(([e,n])=>`${e},${-n}`).join(' ')}));
    svg.append(group);
    $('#route-'+route.astronaut.toLowerCase()).onchange=event=>{group.style.display=event.target.checked?'':'none';};
  }
  const photos=node('g',{'data-layer':'photos'}); photos.style.display='none';
  const equipment=node('g',{'data-layer':'equipment'});
  const markerById=new Map(), rowById=new Map();
  const selection=node('circle',{r:3,class:'selection-ring','aria-hidden':'true'});
  function choose(point) {
    $('#feature-name').textContent=point.name;
    $('#feature-kind').textContent=point.camera?'Mapped '+point.camera+' station':'Mapped equipment reference';
    $('#feature-east').textContent=metres(point.east_m);
    $('#feature-north').textContent=metres(point.north_m);
    $('#feature-context').textContent=point.camera?'Reported mission elapsed time: '+(point.get || 'unavailable')+'. This station can cover a group of photographs; camera orientation is not imported.':
      'Original LROC record '+point.source_record_number+'. Placement is reconstructed from the source mapping; positional covariance is unavailable.';
    $('#feature-explore').href=explorerFeatureURL(point);
    selection.setAttribute('cx',point.east_m); selection.setAttribute('cy',-point.north_m);
    for(const [id,marker] of markerById) marker.setAttribute('aria-current',String(id===point.id));
    for(const [id,row] of rowById) row.setAttribute('aria-selected',String(id===point.id));
    if(point.camera) { $('#photo-stations').checked=true; photos.style.display=''; }
    svg.dataset.selectedFeature=point.id;
  }
  for(const point of points) {
    const marker=node('a',{href:'#equipment','aria-label':'Inspect '+point.name,'data-feature':point.id});
    marker.append(node('title',{},point.name+'; '+metres(point.east_m)+' east, '+metres(point.north_m)+' north'));
    if(point.camera) {
      marker.setAttribute('href','#photography');
      marker.append(node('circle',{cx:point.east_m,cy:-point.north_m,r:.7,fill:'#fff',stroke:'#465c66','stroke-width':.25}));
      photos.append(marker);
    } else {
      marker.append(node('circle',{cx:point.east_m,cy:-point.north_m,r:1.2,class:'map-equipment'}));
      const offset={flag:[-12,-4],'swc':[2,-3],'tv-camera':[2,-3],lrrr:[-16,-1],'lrrr-cover':[4,1],psep:[3,6],'lm-descent-stage':[3,-1],mesa:[-18,5]}[point.id] || [2,-2];
      const label={'lm-descent-stage':'Eagle','lrrr-cover':'Cover','tv-camera':'TV'}[point.id] || point.name;
      marker.append(node('text',{x:point.east_m+offset[0],y:-point.north_m+offset[1],'font-size':2.7,class:'equipment-label'},label));
      equipment.append(marker);
    }
    marker.onclick=event=>{event.preventDefault();choose(point);};
    markerById.set(point.id,marker);
  }
  svg.append(photos,equipment,selection);
  $('#photo-stations').onchange=event=>{photos.style.display=event.target.checked?'':'none';};
  $('#reference-image').onchange=event=>{background.style.display=event.target.checked?'':'none';background.removeAttribute('hidden');};
  for(const point of site.equipment) {
    const row=document.createElement('tr'); row.dataset.feature=point.id;
    const label=document.createElement('th');label.scope='row';
    const button=document.createElement('button');button.textContent=point.name;button.onclick=()=>choose(point);label.append(button);row.append(label);
    for(const value of [point.east_m,point.north_m]) {const cell=document.createElement('td');cell.textContent=value.toFixed(1);row.append(cell);}
    const cell=document.createElement('td'),link=document.createElement('a');link.href=explorerFeatureURL(point);link.textContent='Explore';link.setAttribute('aria-label','Explore mapped '+point.name+' location');cell.append(link);row.append(cell);
    $('#equipment-rows').append(row); rowById.set(point.id,row);
  }
  for(const point of site.photo_stations) {
    const row=document.createElement('tr');
    const name=document.createElement('th');name.scope='row';name.textContent=point.name;
    const time=document.createElement('td');time.textContent=point.get || 'Unresolved';
    const cell=document.createElement('td'),button=document.createElement('button');button.textContent='Show on plan';button.onclick=()=>{choose(point);$('.plan-workspace').scrollIntoView({block:'start'});$('#feature-explore').focus({preventScroll:true});};
    cell.append(button);row.append(name,time,cell);$('#photo-rows').append(row);
  }
  $('#photo-summary').textContent='Inspect '+site.photo_stations.length+' photograph station records';
  $('#plan-status').textContent=site.equipment.length+' equipment locations · '+site.traverses.reduce((n,r)=>n+r.segments.length,0)+' mapped route segments · '+site.photo_stations.length+' photograph stations';
  $('.plan-workspace').hidden=false;
  choose(site.equipment.find(p=>p.id==='lm-descent-stage'));
} catch(error) {
  $('#plan-status').textContent='The mapped data could not be loaded. The source mapping and downloadable records remain linked below.';
  console.error(error);
}
