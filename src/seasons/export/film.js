import {letterFilm} from './sky-letter.js';
import {record,recordable} from './record.js';
import {sizes,spread} from './still.js';
import {background as viewOf,defaults} from '../studio/design.js';
import {drawCard,composeFor} from '../printing.js';
import {backdrop} from '../scenes.js';
import {develop,pigmentsReady} from '../gallery/atmosphere.js';
import {imageAt} from '../photos.js';
import {limit} from '../gallery/pigment.js';
import {frameFor,ground,hasStage,vapour,skyImage} from '../sky/view.js';
import {pigments} from '../sky/plates.js';
import {renderSky} from '../sky/draw.js';

const ease=n=>.5-.5*Math.cos(Math.PI*limit(n));
// A long letter pans gently down the full print rather than shrinking the handwriting.
export function framing(layout,edge=1920,wide=false,audio=false){
  const {width,height}=sizes(edge,wide);
  const unit=edge/1920,margin=75*unit;
  const w=(wide?1700:962)*unit,h=w*layout.height/layout.width,travel=Math.max(0,h-height+2*margin);
  const duration=Math.min(32,Math.round((audio?10:8)+travel/(145*unit)));
  return {w,h,duration,y:t=>travel?margin-travel*ease((t-2)/(duration-4)):(height-h)/2};
}

async function expose(card,photos,painting,stock,signal,onProgress,format){
  const {edge,wide,intro=false,style}=format;
  if(style&&style!=='paper'&&hasStage(card.id)){
    const {film,draw,duration,dispose}=await letterFilm(card,photos,format);
    try{
      signal.throwIfAborted();
      return await record(film,draw,duration*1000,signal,onProgress,card.tune);
    }finally{dispose();}
  }
  const baseLayout=composeFor(card,true,photos.length);
  const layout=wide?spread(baseLayout):baseLayout;
  const {width,height}=sizes(edge,wide);
  const starlight=intro&&hasStage(card.id);
  const [background,atlas,art,location]=await Promise.all([imageAt(backdrop(viewOf(card))),
    pigmentsReady(),starlight?pigments(card.id):null,
    starlight&&!defaults(card).view?skyImage(card):null]);
  const lead=starlight?5.8:0;
  signal.throwIfAborted();
  const canvas=document.createElement('canvas'),plate=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d',{alpha:false});
  let sky;
  if(starlight){
    sky=document.createElement('canvas');sky.width=width;sky.height=height;
    ground(sky.getContext('2d'),width,height,card,defaults(card).view?background:location||painting,frameFor(width,height,false,true),await vapour());
  }
  const {w,h,duration,y}=framing(layout,edge,wide,!!card.tune);
  const scale=w/layout.width;
  const resize=Math.max(height/background.height,width/background.width);
  const bw=background.width*resize,bh=background.height*resize;
  const left=(width-w)/2;
  drawCard(plate,layout,card,photos,painting,stock,Math.min(w*1.1,Math.floor(9000*layout.width/layout.height),Math.floor(Math.sqrt(13000000*layout.width/layout.height))),true);
  function draw(_,time){
    const t=time-lead;
    if(t<0){
      ctx.drawImage(sky,0,0);
      renderSky(ctx,width,height,card,time,{photos,atlas,art,painted:!!location,print:true,beat:time-2.16});
      if(t>-.44){
        ctx.save();ctx.fillStyle='#091631';ctx.globalAlpha=ease(1+t/.44);ctx.fillRect(0,0,width,height);ctx.restore();
      }
      return;
    }
    ctx.drawImage(background,(width-bw)/2,(height-bh)/2,bw,bh);
    develop(ctx,{w:width,h:height},card,t,t,[],true);
    ctx.save();
    const top=y(t)+38*(1-ease(t/1.2));
    ctx.translate(left,top);
    ctx.globalAlpha=.76+.24*ease(t/.62);
    ctx.drawImage(plate,0,0,w,h);
    ctx.scale(scale,scale);
    develop(ctx,layout.art,card,t,t,[],false,photos,false,painting);
    ctx.restore();
    if(lead&&t<.44){
      ctx.save();ctx.fillStyle='#091631';ctx.globalAlpha=1-ease(t/.44);
      ctx.fillRect(0,0,width,height);ctx.restore();
    }
  }
  try{
    return await record(canvas,draw,(duration+lead)*1000,signal,onProgress,card.tune);
  }finally{
    canvas.width=plate.width=1;
    if(sky)sky.width=1;
  }
}

export function createFilm($){
  const dialog=$('film'),player=$('preview-film'),link=$('take-film');
  const note=$('film-note'),bar=$('progress');
  let task,url;
  function clear(){
    task?.abort();task=null;
    if(url)URL.revokeObjectURL(url);
    player.removeAttribute('src');player.load();
    link.removeAttribute('href');url=null;
    link.hidden=player.hidden=true;
  }
  dialog.addEventListener('close',clear);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&task)dialog.close();});
  return {
    supported:recordable(),
    async start(card,photos,painting,stock,format){
      clear();dialog.showModal();
      const controller=task=new AbortController();
      const signal=controller.signal;
      note.textContent='正在生成短片。留在这一页就好。';
      bar.value=0;bar.hidden=false;
      $('cancel-film').textContent='取消';
      try{
        const result=await expose(card,photos,painting,stock,signal,f=>{bar.value=f*100;},format);
        if(signal.aborted)return;
        url=URL.createObjectURL(result.blob);
        link.href=player.src=url;link.download='四季来信·'+card.title.slice(0,16).replace(/[^\u3400-\u9fffA-Za-z0-9]/g,'')+'.'+result.extension;
        player.hidden=link.hidden=false;
        player.muted=!result.sound;
        note.textContent=(format.wide?'横版':'竖版')+' · '+format.edge+' · '+result.extension.toUpperCase()+
          (result.sound?' · 有铃声':card.tune?' · 这个浏览器只录到了画面。':' · 无声');
      }catch{
        if(!signal.aborted)note.textContent=format.edge>1920?'这台设备没能录下这个尺寸，可以换成 1920 再试。':'短片没能录好。用链接分享也能看到动效。';
      }finally{
        if(task===controller){
          task=null;bar.hidden=true;$('cancel-film').textContent='关闭';
        }
      }
    },
  };
}
