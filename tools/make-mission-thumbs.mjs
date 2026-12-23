// Optional maintainer step. Run from repository root with ImageMagick 7,
// WebP support and Inkscape available. CI checks the shipped derivatives.
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';

const registry='data/asset-provenance.tsv', rows=readFileSync(registry,'utf8').trimEnd().split('\n');
const thumbs=new Map();
for(const site of ['change-4','chandrayaan-3','luna-17']) {
  const {artifacts}=JSON.parse(readFileSync('data/originals/'+site+'-artifacts.json','utf8'));
  for(const {media:m} of artifacts) {
    if(!/^explorer\/assets\/[a-z0-9-]+\.(jpg|webp|png|svg)$/.test(m.path))throw Error(m.path);
    if(createHash('sha256').update(readFileSync(m.path)).digest('hex')!==m.sha256)throw Error('Source changed: '+m.path);
    const path=m.path.replace(/\.[a-z]+$/,'-thumb.webp');
    const svg=m.path.endsWith('.svg');
    const input=svg?execFileSync('inkscape',[m.path,'--export-type=png','--export-filename=-']):undefined;
    execFileSync('magick',[svg?'png:-':m.path,'-auto-orient','-thumbnail','224x168>','-strip','-quality','74',path],{input});
    const digest=createHash('sha256').update(readFileSync(path)).digest('hex');
    const processing=(svg?'Rasterised with Inkscape. ':'')+'ImageMagick thumbnail, fit within 224 × 168 px, WebP quality 74';
    thumbs.set(path,[path,digest,m.credit,'Archive thumbnail · '+m.path.split('/').pop(),
      m.path,processing,m.rights,m.terms,m.sha256+' '+m.path].join('\t'));
  }
}
writeFileSync(registry,[...rows.filter(r=>!thumbs.has(r.split('\t',1)[0])),...thumbs.values()].join('\n')+'\n');
