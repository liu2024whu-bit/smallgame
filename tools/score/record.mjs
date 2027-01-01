import {execFileSync} from 'node:child_process';
import {rename,unlink} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {sketches} from './sketches.js';

// Regenerate only the requested local tracks. Only a finished encode is
// written to the library. No audio or score is sent to a remote origin.
export async function record(browser,origin,ids){
  const url=new URL('/tools/score/sketches.js',origin);
  if(!['localhost','127.0.0.1','[::1]'].includes(url.hostname)||url.protocol!=='http:')
    throw Error('Use the project’s local HTTP server.');
  const rows=new Map(sketches.map(row=>[row[0],row]));
  if(!Array.isArray(ids)||!ids.length||ids.some(id=>!rows.has(id)||!/^[a-z0-9-]+$/.test(id)))
    throw Error('Select one or more entries from sketches.js.');
  const page=await browser.newPage();
  try{
    await page.goto(url.href);
    for(const id of new Set(ids)){
      const sample=await page.evaluate(async row=>{
        const {render}=await import('/tools/score/render.js');
        return render(row);
      },rows.get(id));
      // A seekable MP3 output keeps gapless delay and padding information.
      const asset=new URL('../../assets/audio/seasons/'+id+'.mp3',import.meta.url);
      const draft=new URL('.'+id+'-'+process.pid+'-'+Date.now()+'.part',asset);
      try{
        execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-n','-f','s16le','-ar','32000',
          '-ac','2','-i','pipe:0','-map_metadata','-1','-id3v2_version','0','-codec:a','libmp3lame',
          '-b:a','96k','-f','mp3',fileURLToPath(draft)],{input:Buffer.from(sample,'base64'),windowsHide:true});
        await rename(draft,asset);
      }finally{await unlink(draft).catch(()=>{});}
    }
  }finally{await page.close();}
}
