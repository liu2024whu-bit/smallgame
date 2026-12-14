import { createChimes } from './sound.js';

export const MOVIE_MS = 9600; // Eight bars plus the last bell's decay.

function formats(sound) {
  const tail = sound ? ',mp4a.40.2' : '';
  return [
    'video/mp4;codecs=avc1.42E028' + tail,
    'video/mp4',
    'video/webm;codecs=vp8' + (sound ? ',opus' : ''),
    'video/webm',
  ].filter(type => MediaRecorder.isTypeSupported(type));
}

export function supportsMovie() {
  return Boolean(globalThis.HTMLCanvasElement?.prototype.captureStream &&
    globalThis.MediaRecorder?.isTypeSupported && formats(false).length);
}

function cancelled() {
  return new DOMException('这次录制已取消。', 'AbortError');
}

function capture({ stream, mimeType, chimes, signal, onProgress }) {
  return new Promise((resolve, reject) => {
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 6500000 });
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
    try { chimes?.celebrate(); } catch (error) { finish(error); return; }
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
  if (!supportsMovie()) throw new Error('这个浏览器暂时只能存图片。');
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
    for (const mimeType of formats(sound)) {
      if (signal?.aborted || document.hidden) throw cancelled();
      try {
        start();
        return await capture({ stream, mimeType, chimes, signal, onProgress });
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
