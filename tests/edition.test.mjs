import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {credit,project,pages} from '../tools/edition.mjs';

const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
test('public pages and copyable scripts keep edition credits without per-visitor data',async()=>{
  const {version}=JSON.parse(await read('release.json'));
  const id=credit+' · SR20 · '+version;
  const edition=JSON.parse(await read('edition.json'));
  assert.equal(edition.project,project);
  assert.equal(edition.version,version);
  assert.match(edition.sha256,/^[a-f0-9]{64}$/);
  for(const path of pages){
    const html=await read(path);
    assert.ok(html.includes('content="'+id+'"'),path);
    assert.ok(html.includes('rel="license" href="guide.html#use"'),path);
  }
  const old=(await read('LICENSES/legacy-MIT.txt')).trim().replaceAll('\r','');
  assert.ok(old.includes('MIT License')&&old.includes('Small Room Contributors'));
  for(const name of ['rooms','guide','winter','letter','seasons']){
    const body=(await read('src/packed/'+name+'.js')).replaceAll('\r','');
    assert.ok(body.includes(old)&&body.includes(id),name);
    if(['seasons','winter'].includes(name))assert.ok(body.includes('Project Nayuki'));
  }
  const license=await read('LICENSE');
  assert.ok(license.includes('个人')&&license.includes('非商业')&&license.includes('书面授权'));
  assert.ok(license.includes('已有')||license.includes('此前'));
});
