import {rise} from './growth.js';

// A finger brushing across a bough sends a short pulse towards the tip.
// Work in distance along the existing light string, never in screen pixels.
// The bulbs already carry their rotation, front depth and branch occlusion.
export function wake(time,height){
  const origin=Math.min(1,Math.max(0,(height-.11)/.733));
  const climb=.48+.73*origin;
  return {start:time,origin,climb};
}
export function flare(wave,time,along){
  const t=time-wave.start;
  if(t<0||t>wave.climb+.36)return 0;
  const crest=wave.origin*(1-rise(t/wave.climb));
  const down=wave.origin+.184*rise(t/.58);
  const shine=rise(1-Math.abs(along-crest)/.105);
  const tail=rise(1-Math.abs(along-down)/.067);
  return rise(t/.099)*(shine*rise((wave.climb+.24-t)/.31)+.45*tail*rise((.88-t)/.46));
}
export function tipLight(wave,time){
  return rise(1-Math.abs(time-wave.start-wave.climb-.032)/.316);
}
// Integrate exponential damping over the frame, independent of refresh rate.
export function coast(seconds){
  return -Math.expm1(-seconds*3.4)/3.4;
}
