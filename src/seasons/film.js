import {encodeFrames,videoSettings} from '../christmas/encoding.js';
import {drawCard,composeFor} from './printing.js';
import {sceneOf,backdrop} from './scenes.js';
import {develop,pigmentsReady} from './atmosphere.js';
import {imageAt} from './photos.js';
import {limit} from './pigment.js';

const ease=n=>.5-.5*Math.cos(Math.PI*limit(n));
const width=1080,height=1920;
const type='video/webm;codecs=vp8';
const captureSupported=()=>globalThis.MediaRecorder?.isTypeSupported?.(type)&&HTMLCanvasElement.prototype.captureStream;
// A long letter pans gently down the full print rather than shrinking the handwriting.
export function framing(layout){
  const w=962,h=w*layout.height/layout.width,travel=Math.max(0,h-height+150);
  const duration=Math.min(32,Math.round(8+travel/145));
  return {w,h,duration,y:t=>travel?75-travel*ease((t-2)/(duration-4)):(height-h)/2};
}

function recorder(canvas,draw,ms,signal,progress){
  return new Promise((resolve,reject)=>{
    const stream=canvas.captureStream(25);
    let rec,frame,finished=false;
    const pieces=[];
    function release(){
      cancelAnimationFrame(frame);
      stream.getTracks().forEach(t=>t.stop());
      signal.removeEventListener('abort',abort);
    }
    function abort(){
      if(rec?.state==='recording')rec.stop();
      release();reject(new DOMException('取消','AbortError'));
    }
    try{
      rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:7500000});
      rec.ondataavailable=e=>{if(e.data?.size)pieces.push(e.data);};
      rec.onerror=()=>{release();reject(Error('录制中断'));};
      rec.onstop=()=>{
        release();
        if(!pieces.length||!finished)return reject(Error('录制没能完成'));
        resolve({blob:new Blob(pieces,{type:'video/webm'}),extension:'webm'});
      };
      signal.addEventListener('abort',abort,{once:true});
      rec.start();
      const start=performance.now();
      function tick(now){
        if(signal.aborted)return;
        const time=Math.max(0,now-start);
        try{
          draw(0,time/1000);progress(limit(time/ms));
          if(time<ms)frame=requestAnimationFrame(tick);
          else {finished=true;rec.stop();}
        }catch(e){release();reject(e);}
      }
      tick(start);
    }catch(e){release();reject(e);}
  });
}

async function expose(card,photos,painting,stock,signal,onProgress){
  const layout=composeFor(card,true,photos.length);
  const [background]=await Promise.all([imageAt(backdrop(sceneOf(card.id).view)),pigmentsReady()]);
  signal.throwIfAborted();
  const canvas=document.createElement('canvas'),plate=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d',{alpha:false});
  const {w,h,duration,y}=framing(layout);
  const scale=w/layout.width;
  const base=height*background.width/background.height;
  const left=(width-w)/2;
  drawCard(plate,layout,card,photos,painting,stock,Math.min(1200,Math.floor(9000*layout.width/layout.height)),true);
  function draw(_,t){
    ctx.drawImage(background,(width-base)/2,0,base,height);
    develop(ctx,{w:width,h:height},card,t,t,[],true);
    ctx.save();
    const top=y(t)+38*(1-ease(t/1.2));
    ctx.translate(left,top);
    ctx.globalAlpha=.76+.24*ease(t/.62);
    ctx.drawImage(plate,0,0,w,h);
    ctx.scale(scale,scale);
    develop(ctx,layout.art,card,t,t);
    ctx.restore();
  }
  try{
    if(globalThis.VideoEncoder&&globalThis.VideoFrame){
      const config=videoSettings(width,height);
      try{
        if((await VideoEncoder.isConfigSupported(config)).supported)
          return await encodeFrames({canvas,draw,signal,onProgress},duration*1000,config);
      }catch(error){if(signal.aborted||!captureSupported())throw error;}
    }
    if(!captureSupported())throw Error();
    signal.throwIfAborted();
    return await recorder(canvas,draw,duration*1000,signal,onProgress);
  }finally{canvas.width=plate.width=1;}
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
    supported:!!(globalThis.VideoEncoder&&globalThis.VideoFrame||captureSupported()),
    async start(card,photos,painting,stock){
      clear();dialog.showModal();
      const controller=task=new AbortController();
      const signal=controller.signal;
      note.textContent='正在把画里的光留在短片里，先别切走这一页。';
      bar.value=0;bar.hidden=false;
      $('cancel-film').textContent='取消';
      try{
        const result=await expose(card,photos,painting,stock,signal,f=>{bar.value=f*100;});
        if(signal.aborted)return;
        url=URL.createObjectURL(result.blob);
        link.href=player.src=url;link.download='四季来信·'+card.title.slice(0,16).replace(/[^\u3400-\u9fffA-Za-z0-9]/g,'')+'.'+result.extension;
        player.hidden=link.hidden=false;
        note.textContent='短片做好了，可以先看一遍。';
      }catch{
        if(!signal.aborted)note.textContent='这次没能录好。也可以把链接发给对方，画里的光一样会动。';
      }finally{
        if(task===controller){
          task=null;bar.hidden=true;$('cancel-film').textContent='合上';
        }
      }
    },
  };
}
