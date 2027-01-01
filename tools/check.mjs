import {readFile,readdir,access} from 'node:fs/promises';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {ASSETS,SCENE_ART} from '../src/data/assets.js';
import {SCENES as winterScenes} from '../src/christmas/looks.js';
import {PUZZLES} from '../src/data/puzzles.js';
import {RULES} from '../src/puzzles/index.js';
const root=fileURLToPath(new URL('../',import.meta.url));
async function walk(path){const out=[];for(const entry of await readdir(path,{withFileTypes:true})){const p=join(path,entry.name);if(entry.isDirectory())out.push(...await walk(p));else if(p.endsWith('.js'))out.push(p);}return out;}
for(const file of await walk(join(root,'src'))){
 const code=await readFile(file,'utf8'),checked=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});
 if(checked.status)throw Error(checked.stderr);
 for(const [,path]of code.matchAll(/(?:from\s+|import\s*\(?\s*)['"](\.[^'"]+)['"]/g))await access(resolve(dirname(file),path));
}
const winterArt=['invitation','mist','lanterns','bells','envelope','trimmings'].map(name=>'assets/illustrations/winter-'+name+'.webp');
for(const path of [...Object.values({...ASSETS,...SCENE_ART}),...winterScenes,...winterArt,'assets/illustrations/festival-lights.webp','assets/illustrations/three-lambs.webp','assets/illustrations/spring-letter.webp','assets/illustrations/fir-boughs.webp','assets/illustrations/fir-trunk.webp','assets/illustrations/christmas-locket.webp','assets/illustrations/snow-lettering.webp']){const bytes=await readFile(join(root,path));if(bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,12)!=='WEBP'||bytes.readUInt32LE(4)+8!==bytes.length)throw Error('Invalid illustration');}
for(const p of PUZZLES)if(!RULES[p.id].valid(RULES[p.id].create()))throw Error('Invalid rule: '+p.id);
for(const page of ['index.html','christmas.html','letter.html','guide.html','seasons.html']){
 const html=(await readFile(join(root,page),'utf8')).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,match=>match.slice(0,match.indexOf('>')+1));
 for(const [,path]of html.matchAll(/(?:href|src)="([^"#]+)(?:#[^"]*)?"/g)){
  if(!path.includes('://'))await access(join(root,path.split("?")[0]));
 }
}
const packed=spawnSync(process.execPath,['tools/pack.mjs','--check'],{cwd:root,encoding:'utf8'});
if(packed.status)throw Error(packed.stderr);
const winter=(await Promise.all(['christmas','bells','paper','letter','card','seasons','seasons-folio','seasons-studio','seasons-mail','seasons-photos','seasons-opening','seasons-chooser','seasons-prelude','seasons-daylight','seasons-inscription','seasons-film','season-invitation','season-sound','seasons-night','season-reel'].map(file=>readFile(join(root,'styles',file+'.css'),'utf8')))).join('\n');
for(const [,path] of winter.matchAll(/url\('([^']+)'\)/g))await access(resolve(root,'styles',path.split('?')[0]));
for(const [file,name] of [['ma-shan-zheng-winter','ma-shan-zheng'],['great-vibes-winter','great-vibes'],['seasons-script','great-vibes'],['room-title','ma-shan-zheng'],['winter-pen','wenkai'],['seasons-title','ma-shan-zheng'],['seasons-note','wenkai']]){
 const bytes=await readFile(join(root,'assets/fonts',file+'.woff2'));
 if(bytes.toString('ascii',0,4)!=='wOF2'||bytes.readUInt32BE(8)!==bytes.length)throw Error('Invalid font: '+name);
 await access(join(root,'assets/fonts',name+'-OFL.txt'));
}
console.log('Checked source imports, illustrations, 27 puzzle definitions, Christmas and guide assets.');
