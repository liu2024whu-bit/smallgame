import {renderFrames} from '../../christmas/frames.js';
import {limit} from '../gallery/pigment.js';

const type='video/webm;codecs=vp8';
const captureSupported=()=>globalThis.MediaRecorder?.isTypeSupported?.(type)&&HTMLCanvasElement.prototype.captureStream;
export const recordable=()=>!!(globalThis.VideoEncoder&&globalThis.VideoFrame||captureSupported());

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

export async function record(canvas,draw,duration,signal,onProgress,tune=0){
  signal.throwIfAborted();
  if(globalThis.VideoEncoder&&globalThis.VideoFrame){
    const audio=!!(tune&&globalThis.AudioEncoder&&globalThis.AudioData&&globalThis.OfflineAudioContext);
    for(const sound of (audio?[true,false]:[false])){
      try{
        const result=await renderFrames({canvas,draw,signal,onProgress,sound,tune},duration);
        if(result)return {...result,sound};
      }catch(error){if(signal.aborted||!sound&&!captureSupported())throw error;}
    }
  }
  if(!captureSupported())throw Error();
  signal.throwIfAborted();
  return await recorder(canvas,draw,duration,signal,onProgress);
}
