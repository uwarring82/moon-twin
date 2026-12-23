import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {Script} from 'node:vm';

const root=new URL('../',import.meta.url);
const run=(command,...args)=>execFileSync(command,args,{cwd:root,encoding:'utf8',stdio:'pipe'}).trim();
const build=(...args)=>run('python3','-B','tools/build_mission_gallery.py',...args);

test('standalone mission gallery records its source, credits and offline destinations',t=>{
  const folder=mkdtempSync(join(tmpdir(),'moon-gallery-'));
  t.after(()=>rmSync(folder,{recursive:true,force:true}));
  const output=join(folder,'Moon-Twin-Mission-Gallery.html');
  assert.throws(()=>build('--output','.'),/outside the repository/);
  const commit=run('git','rev-parse','HEAD');
  for(const paired of [false,true]) {
    build('--output',output,...(paired?['--paired']:[]));
    const page=readFileSync(output,'utf8');
    const [body,inline]=page.split('<script>');
    const source=inline.split('</script>')[0];
    new Script(source); // The generated bundle must parse without module resolution.
    assert.ok(body.includes('commit/'+commit));
    assert.equal(body.includes('Uncommitted changes'),!!run('git','status','--porcelain'));
    assert.ok(source.includes('/blob/'+commit+'/knowledge/entities/'));
    assert.ok(source.includes((paired?'Earth-Twin-Point-Nemo.html':'https://uwarring82.github.io/earth-twin/')+'#place/point-nemo/'));
    assert.ok(!source.includes("import('./mission-model.js')"));
    const credits=body.split('id="credits"')[1].split('</ul>')[0];
    for(const site of ['change-4','chandrayaan-3','luna-17']) {
      const {artifacts}=JSON.parse(readFileSync(new URL('../data/originals/'+site+'-artifacts.json',import.meta.url)));
      for(const {media} of artifacts) {
        assert.ok(credits.includes(media.credit.replaceAll('&','&amp;')),media.path);
        assert.ok(source.includes(readFileSync(new URL('../'+media.path,import.meta.url)).toString('base64')),media.path);
      }
    }
  }
});
