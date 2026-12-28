// Record the public edition, independently of the files delivered by a mirror.
// The browser never computes an identifier and never phones home.
import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';

const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const text=/\.(?:html|css|js|mjs|md|txt|svg|json)$|^LICENSE$/;
export const credit='第20圈以前 · 四季来信 · Small Room Contributors';
export const project='https://github.com/liu2024whu-bit/smallgame';
export const pages=['index','christmas','guide','seasons','letter'].map(id=>id+'.html');

async function list(dir){
  const files=[];
  for(const item of await readdir(dir,{withFileTypes:true})){
    if(!/^[\w.-]+$/.test(item.name)||item.name.startsWith('.'))continue;
    const next=dir+'/'+item.name;
    if(item.isDirectory())files.push(...await list(next));
    else if(item.isFile()&&/\.(js|css|webp|png|jpg|woff2|mp3|txt|svg)$/.test(next))files.push(next);
  }
  return files.sort();
}
export async function fingerprint(version){
  const groups={
    pages,
    code:await list('src'),
    styles:await list('styles'),
    artwork:await list('assets'),
    notices:['release.json','LICENSE','LICENSES/legacy-MIT.txt','tools/pack.mjs','tools/edition.mjs']
  };
  const records={};
  for(const [name,paths] of Object.entries(groups)){
    const hash=createHash('sha256');
    for(const path of paths){
      const data=await readFile(path);
      const bytes=text.test(path)?data.toString('utf8').replace(/\r\n/g,'\n'):data;
      hash.update(path+'\0'+digest(bytes)+'\n');
    }
    records[name]={count:paths.length,sha256:hash.digest('hex')};
  }
  const page={credit,version,project,license:'LICENSE',groups:records};
  return {...page,sha256:digest(JSON.stringify(page))};
}
