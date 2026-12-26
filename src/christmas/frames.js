import { createChimes } from './sound.js';
import { videoSettings,track,encodeFrames } from './encoding.js';
export {videoSettings};
const rate=48000;
const stereo={codec:'mp4a.40.2',sampleRate:rate,numberOfChannels:2,bitrate:128000};

async function score(ms,signal,tune){
  const frames=ms*rate/1000;
  const context=new OfflineAudioContext(2,frames,rate);
  const bells=createChimes(context.destination);
  if(!bells.setEnabled(true))throw new Error('Chimes unavailable');
  bells.celebrate(tune);
  const pcm=await context.startRendering();
  signal.throwIfAborted();
  const audio=track(AudioEncoder,stereo);
  try{
    for(let start=0;start<frames;start+=8192){
      const n=Math.min(8192,frames-start);
      const data=new Float32Array(n*2);
      for(let c=0;c<2;c++)pcm.copyFromChannel(data.subarray(c*n,(c+1)*n),c,start);
      audio.push(new AudioData({data,format:'f32-planar',numberOfChannels:2,
        numberOfFrames:n,sampleRate:rate,timestamp:Math.round(start*1e6/rate)}));
    }
    return await audio.end();
  }finally{audio.close();}
}

// Drive the animation from frame numbers, independent of display refresh,
// encoder stalls, or a slow graphics card. No microphone or screen capture.
export async function renderFrames({canvas,signal,sound,onProgress,draw,tune=0},ms){
  const {width,height}=canvas;
  const config=videoSettings(width,height);
  if(!(await VideoEncoder.isConfigSupported(config)).supported)return null;
  if(sound&&!(await AudioEncoder.isConfigSupported(stereo)).supported)return null;
  const audio=sound?await score(ms,signal,tune):null;
  signal.throwIfAborted();
  return encodeFrames({canvas,signal,onProgress,draw},ms,config,audio);
}
