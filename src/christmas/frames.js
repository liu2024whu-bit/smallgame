import { createChimes } from './sound.js';
import { packMovie } from './mp4.js';

const fps=25,rate=48000;
const stereo={codec:'mp4a.40.2',sampleRate:rate,numberOfChannels:2,bitrate:128000};

// Level 4.0, 5.0 and 5.1 have different frame size limits. Request a level
// that covers the actual encoded picture, in either orientation.
export function videoSettings(width,height){
  const edge=Math.max(width,height);
  const [level,bitrate]=edge>2560?['33',28000000]:edge>1920?['32',14000000]:['28',7500000];
  return {codec:'avc1.4200'+level,width,height,avc:{format:'avc'},
    framerate:fps,bitrate,latencyMode:'realtime'};
}

// One uncompressed UHD frame takes about 32 MiB. Bound the queue on phones.
function track(Encoder,config){
  const samples=[];
  let description,failure;
  const encoder=new Encoder({
    output(chunk,meta){
      const bytes=meta?.decoderConfig?.description;
      if(bytes)description=new Uint8Array(bytes).slice();
      const data=new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      samples.push({data,key:chunk.type==='key',stamp:chunk.timestamp});
    },
    error(error){failure=error;},
  });
  encoder.configure(config);
  return {
    push(frame,key=false){
      try{
        if(failure)throw failure;
        if(Encoder===VideoEncoder)encoder.encode(frame,{keyFrame:key});
        else encoder.encode(frame);
      }finally{frame.close();}
    },
    get busy(){return encoder.encodeQueueSize>=(config.bitrate>=14000000?2:4);},
    async end(){
      await encoder.flush();
      if(failure)throw failure;
      if(!description?.length||!samples.length||samples.some((s,i)=>i&&s.stamp<=samples[i-1].stamp))
        throw new Error('Invalid encoder output');
      return {description,samples};
    },
    close(){if(encoder.state!=='closed')encoder.close();},
  };
}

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
  const video=track(VideoEncoder,config);
  const count=Math.round(ms*fps/1000),duration=1e6/fps;
  try{
    for(let i=0;i<count;i++){
      if(i%2===0||video.busy)await new Promise(resolve=>setTimeout(resolve,0));
      for(let retry=0;video.busy&&!signal.aborted;retry++){
        if(retry>=450)throw new Error('Encoder stalled');
        await new Promise(resolve=>setTimeout(resolve,8));
      }
      signal.throwIfAborted();
      draw(i?1/fps:0,i/fps);
      video.push(new VideoFrame(canvas,{timestamp:i*duration,duration}),i%50===0);
      if(i%4===0)onProgress(i/count);
    }
    const result=await video.end();
    signal.throwIfAborted();
    if(result.samples.length!==count)throw new Error('Incomplete movie');
    onProgress(1);
    return {blob:packMovie({width,height,fps,video:result,audio}),extension:'mp4'};
  }finally{video.close();}
}
