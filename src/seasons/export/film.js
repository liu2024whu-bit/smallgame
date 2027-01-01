import {filmBearing} from '../sky/turn.js';
import {letterFilm} from './sky-letter.js';
import {record,recordable} from './record.js';
import {videoSettings} from '../../christmas/encoding.js';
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

// Keep the same composition and timings without allocating a 4K preview.
export function previewFormat(format,compact){
  return {...format,edge:Math.min(format.edge,compact?960:1280)};
}

// Skip late frames on busy phones and never redraw the same frame on a
// high-refresh display. Use the encoder's clock without requesting an encoder.
export function previewClock({film,draw,duration}){
  const {framerate:fps}=videoSettings(film.width,film.height);
  const count=Math.max(1,Math.round(duration*fps));
  let last=-1;
  return elapsed=>{
    const time=Math.max(0,elapsed)*fps/1000;
    const index=Math.min(count-1,Math.floor(time));
    if(index!==last){
      draw(index?1/fps:0,index/fps);
      last=index;
    }
    return Math.min(1,time/count);
  };
}

async function prepare(card,photos,painting,stock,signal,format){
  const output=format.preview?previewFormat(format,matchMedia('(pointer:coarse)').matches):format;
  const {edge,wide,intro=false,style}=output;
  if(style&&style!=='paper'&&hasStage(card.id))return letterFilm(card,photos,output,signal);
  const baseLayout=composeFor(card,true,photos.length);
  const layout=wide?spread(baseLayout):baseLayout;
  const {width,height}=sizes(edge,wide);
  const starlight=intro&&hasStage(card.id);
  const [background,atlas,art,location,haze]=await Promise.all([imageAt(backdrop(viewOf(card))),
    pigmentsReady(),starlight?pigments(card.id):null,
    starlight&&!defaults(card).view?skyImage(card):null,starlight?vapour():null]);
  const lead=starlight?5.8:0;
  if(signal.aborted)throw signal.reason;
  const canvas=document.createElement('canvas'),plate=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d',{alpha:false});
  let sky;
  if(starlight){
    sky=document.createElement('canvas');sky.width=width;sky.height=height;
    ground(sky.getContext('2d'),width,height,card,defaults(card).view?background:location||painting,frameFor(width,height,false,true),haze);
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
      const bearing=filmBearing(card,time,1.54,lead-2.04);
      renderSky(ctx,width,height,card,time,{bearing,photos,atlas,art,painted:!!location,print:true,beat:time-2.16});
      if(t>-.44){
        ctx.save();ctx.fillStyle='#091631';ctx.globalAlpha=ease(1+t/.44);ctx.fillRect(0,0,width,height);ctx.restore();
      }
      return;
    }
    ctx.drawImage(background,(width-bw)/2,(height-bh)/2,bw,bh);
    develop(ctx,{w:width,h:height},card,t,t,[],true);
    ctx.save();
    const top=y(t)+38*(edge/format.edge)*(1-ease(t/1.2));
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
  return {film:canvas,draw,duration:duration+lead,dispose(){
    canvas.width=plate.width=1;
    if(sky)sky.width=1;
  }};
}

export function createFilm($,{listen,stop}={}){
  const dialog=$('film'),player=$('preview-film'),link=$('take-film');
  const note=$('film-note'),bar=$('progress');
  const screen=$('film-screen'),replay=$('replay-film'),exit=$('cancel-film');
  let task,url;
  function clear(){
    task?.abort();task=null;
    if(url){
      player.removeAttribute('src');player.load();
      URL.revokeObjectURL(url);url=null;
      link.removeAttribute('href');link.removeAttribute('download');
    }
    link.hidden=player.hidden=true;
  }
  function leave(){
    clear();
    if(dialog.open)dialog.close();
  }
  dialog.addEventListener('close',()=>{if(!dialog.open)clear();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&task)leave();});
  window.addEventListener('pagehide',leave);

  // Present the drawing canvas itself. No stream, encoded file or object URL
  // is needed. Keep the last frame only while this dialog is open.
  async function watch(scene,signal,tune){
    const {film}=scene;
    let frame;
    film.setAttribute('aria-label','短片画面');
    screen.replaceChildren(film);
    replay.hidden=false;
    note.textContent='';
    try{
      await new Promise((resolve,reject)=>{
        signal.addEventListener('abort',resolve,{once:true});
        function play(){
          cancelAnimationFrame(frame);
          if(tune){stop?.();listen?.();}
          const advance=previewClock(scene),start=performance.now();
          function tick(now){
            if(signal.aborted||!dialog.open)return resolve();
            try{
              const progress=advance(now-start);
              bar.value=100*progress;
              if(progress<1)frame=requestAnimationFrame(tick);
              else if(tune)stop?.();
            }catch(error){reject(error);}
          }
          tick(start);
        }
        replay.onclick=play;
        play();
      });
    }finally{
      cancelAnimationFrame(frame);
      replay.onclick=null;replay.hidden=true;
      screen.replaceChildren();
      if(tune)stop?.();
    }
  }
  return {
    supported:recordable(),
    async start(card,photos,painting,stock,format){
      clear();dialog.showModal();
      const controller=task=new AbortController();
      const signal=controller.signal;
      const preview=!!format.preview;
      dialog.toggleAttribute('data-preview',preview);
      dialog.toggleAttribute('data-portrait',preview&&!format.wide);
      $('movie-title').textContent=preview?'短片试看':'贺卡短片';
      note.textContent=preview?'正在准备画面…':'正在生成短片。留在这一页就好。';
      bar.setAttribute('aria-label',preview?'短片播放进度':'短片导出进度');
      bar.value=0;bar.hidden=false;
      exit.textContent=preview?'返回编辑':'取消';
      let scene;
      try{
        scene=await prepare(card,photos,painting,stock,signal,format);
        if(signal.aborted||!dialog.open)return;
        if(preview)return await watch(scene,signal,card.tune);
        const result=await record(scene.film,scene.draw,scene.duration*1000,signal,f=>{bar.value=f*100;},card.tune);
        if(signal.aborted||!dialog.open)return;
        url=URL.createObjectURL(result.blob);
        link.href=player.src=url;link.download='四季来信·'+card.title.slice(0,16).replace(/[^\u3400-\u9fffA-Za-z0-9]/g,'')+'.'+result.extension;
        player.hidden=link.hidden=false;
        player.muted=!result.sound;
        note.textContent=(format.wide?'横版':'竖版')+' · '+format.edge+' · '+result.extension.toUpperCase()+
          (result.sound?' · 有铃声':card.tune?' · 这个浏览器只录到了画面。':' · 无声');
      }catch{
        if(!signal.aborted)note.textContent=preview?'暂时没能播放短片，请返回编辑后再试。':
          format.edge>1920?'这台设备没能录下这个尺寸，可以换成 1920 再试。':'短片没能录好。用链接分享也能看到动效。';
      }finally{
        scene?.dispose();
        if(task===controller){
          task=null;bar.hidden=true;exit.textContent='关闭';
        }
      }
    },
  };
}
