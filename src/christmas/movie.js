import { createChimes } from './sound.js';
import { videoSettings } from './frames.js';

export const MOVIE_MS = 9600; // Eight bars plus the last bell's decay.

function formats(sound,codec="avc1.420028") {
  const tail = sound ? ',mp4a.40.2' : '';
  return [
    'video/mp4;codecs=' + codec + tail,
    'video/mp4',
    'video/webm;codecs=vp8' + (sound ? ',opus' : ''),
    'video/webm',
  ].filter(type => MediaRecorder.isTypeSupported(type));
}

export function supportsMovie() {
  return Boolean(globalThis.VideoEncoder && globalThis.VideoFrame || globalThis.HTMLCanvasElement?.prototype.captureStream &&
    globalThis.MediaRecorder?.isTypeSupported && formats(false).length);
}

function cancelled() {
  return new DOMException('这次录制已取消。', 'AbortError');
}

function capture({ stream, mimeType, chimes, signal, onProgress, bitrate, tune }) {
  return new Promise((resolve, reject) => {
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: bitrate });
    const chunks = [];
    let timer, watchdog, complete = false, finished = false;

    function finish(error) {
      if (finished) return;
      finished = true;
      clearInterval(timer);
      clearTimeout(watchdog);
      document.removeEventListener('visibilitychange', leave);
      window.removeEventListener('pagehide', leave);
      signal?.removeEventListener('abort', leave);
      if (recorder.state !== 'inactive') recorder.stop();
      if (error) {
        reject(error);
        return;
      }
      const type = recorder.mimeType || mimeType;
      resolve({ blob: new Blob(chunks, { type }), extension: type.startsWith('video/mp4') ? 'mp4' : 'webm' });
    }
    function leave() { finish(cancelled()); }
    recorder.ondataavailable = event => {
      if (event.data.size) chunks.push(event.data);
    };
    recorder.onerror = event => finish(event.error ?? new Error('视频没能录好。'));
    recorder.onstop = () => finish(chunks.length && complete ? null : new Error('没有录到画面。'));

    recorder.start();
    signal?.addEventListener('abort', leave, { once:true });
    document.addEventListener('visibilitychange', leave);
    window.addEventListener('pagehide', leave);
    watchdog = setTimeout(() => finish(new DOMException('录制超时。', 'TimeoutError')), MOVIE_MS + 6000);
    // Some encoders emit 'start' only after receiving the first samples.
    const started = performance.now();
    try { chimes?.celebrate(tune); } catch (error) { finish(error); return; }
    timer = setInterval(() => {
      const fraction = (performance.now() - started) / MOVIE_MS;
      if (fraction >= 1) {
        clearInterval(timer);
        complete = true;
        if (recorder.state === 'recording') recorder.stop();
      }
      onProgress(Math.min(1, fraction));
    }, 100);
  });
}

// Some live encoders silently resize large captures. Read the file before
// reporting success, without uploading or playing any of the recording.
async function verifySize(blob,canvas){
  const video=document.createElement('video');
  const url=URL.createObjectURL(blob);
  try{
    await new Promise((resolve,reject)=>{
      const done=fn=>()=>{clearTimeout(timer);fn();};
      const timer=setTimeout(()=>reject(Error('视频读取超时。')),5500);
      video.onloadedmetadata=done(resolve);
      video.onerror=done(()=>reject(Error('视频读取失败。')));
      video.muted=true;
      video.preload='metadata';
      video.src=url;
    });
    if(video.videoWidth!==canvas.width||video.videoHeight!==canvas.height)
      throw Error('设备缩小了画面，可以试试小一档的尺寸。');
  }finally{
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(url);
  }
}

// Record only our own pixels and the music box. No screen, microphone or
// camera permissions are needed, and muting omits the audio track entirely.
export async function recordMovie(options) {
  const { canvas, onProgress = () => {}, signal, sound = false, start } = options;
  if (globalThis.VideoEncoder && globalThis.VideoFrame &&
    (!sound || (globalThis.AudioEncoder && globalThis.AudioData && globalThis.OfflineAudioContext))) {
    try {
      const { renderFrames } = await import('./frames.js');
      const file = await renderFrames(options, MOVIE_MS);
      if (file) return file;
    } catch (error) {
      if (signal?.aborted) throw error;
      // Codec support can change while exporting. Retry with the live recorder.
    }
  }
  if (signal?.aborted || document.hidden) throw cancelled();
  if (!canvas.captureStream || !globalThis.MediaRecorder?.isTypeSupported)
    throw new Error('这个浏览器暂时录不了这档画质。');
  const {codec,bitrate}=videoSettings(canvas.width,canvas.height);
  const stream = canvas.captureStream(24);
  let context, chimes;
  try {
    if (sound) {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Audio?.prototype.createMediaStreamDestination) throw new Error('这个浏览器只能录无声短片。');
      context = new Audio();
      const output = context.createMediaStreamDestination();
      stream.addTrack(output.stream.getAudioTracks()[0]);
      chimes = createChimes(output);
      if (!chimes.setEnabled(true)) throw new Error('铃声没有响起来，可以关掉铃声再试。');
    }
    // Some devices advertise MP4 but have no available hardware encoder.
    let failure;
    for (const mimeType of formats(sound,codec)) {
      if (signal?.aborted || document.hidden) throw cancelled();
      try {
        start();
        const file=await capture({stream,mimeType,chimes,signal,onProgress,bitrate,tune:options.tune});
        if(signal?.aborted)throw cancelled();
        await verifySize(file.blob,canvas);
        return file;
      } catch (error) {
        if (error.name === 'AbortError' || error.name === 'TimeoutError') throw error;
        chimes?.stop();
        failure = error;
      }
    }
    throw failure ?? new Error('没有可用的视频格式。');
  } finally {
    stream.getTracks().forEach(track => track.stop());
    if (context && context.state !== 'closed') await context.close().catch(() => {});
  }
}
