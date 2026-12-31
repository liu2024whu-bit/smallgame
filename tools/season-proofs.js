// Run makeProofs in the browser at seasons.html, through the local server.
// Pass a sink (relative file name, WebP data URL). Only public paint, no DOM
// captures or saved arrangements, is used to print these contact sheets.
import {proofSheets} from '../src/seasons/proofs.js';
import {materials,vignette} from '../src/seasons/sky/print.js';
import {pigmentsReady} from '../src/seasons/gallery/atmosphere.js';
import {createPrinter} from '../src/christmas/look-album.js';
import {LOOKS,clockLook,springLook,landscapeFor} from '../src/christmas/looks.js';
import {winterArt} from '../src/christmas/sky-paper.js';
import {festivalArt,isFestival} from '../src/christmas/festival.js';
import {loadOrnaments} from '../src/christmas/ornaments.js';

export async function makeProofs(save){
  const layer=()=>document.createElement('canvas');
  const covers={christmas:LOOKS[0],spring:springLook,'year-end':clockLook};
  const atlas=await pigmentsReady(),winter=createPrinter(1620,1080);
  const single=layer(),tile=layer(),sheet=layer(),ctx=sheet.getContext('2d');
  tile.width=708;tile.height=472;
  for(const {sheet:path,ids,columns,rows} of proofSheets){
    sheet.width=columns*354;sheet.height=rows*236;
    ctx.imageSmoothingQuality='high';
    for(const [at,id] of ids.entries()){
      const look=covers[id],card={id,motion:'live'};
      if(look){
        const img=new Image();
        img.src=landscapeFor(look);
        const [,air]=await Promise.all([img.decode(),winterArt(look.sky),
          isFestival(look.shape)?festivalArt(look.shape):loadOrnaments()]);
        winter(single,look,img,air);
        await save('assets/seasons/proofs/scene-'+id+'.webp',single.toDataURL('image/webp',.93));
      }else{
        const stock=await materials(card);
        if(!stock.art||!stock.painted||!atlas)throw Error('Missing paint: '+id);
        vignette(tile,card,stock,atlas);
      }
      ctx.drawImage(look?single:tile,at%columns*354,Math.floor(at/columns)*236,354,236);
    }
    await save(path.split('?')[0],sheet.toDataURL('image/webp',.92));
  }
}
