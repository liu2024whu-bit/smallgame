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

// The light lands on the star, rounds the left boughs, then skims the
// snow to the cottage. Keep the high part inside the tree's own column.
export function snowPath(out,t,x,y,s,windowX,windowY){
  const bank=rise((t-.29)/.71);
  const arc=Math.sin(Math.PI*t);
  out.x=x+(windowX-x)*bank-Math.min(s*.28,(x-windowX)*.64)*arc*(1-bank);
  out.y=y+(windowY-y)*(t+.224*arc)-s*.039*Math.sin(3*Math.PI*t)*arc;
  return out;
}

export function homecoming(stamp,star,gold,light,x,y,s,land,bottom,age,fade){
  if(age<0||age>2.38||fade<.01)return;
  const endX=land*.131,endY=bottom-land*.096;
  const path={},count=s<450?34:55;
  for(let i=0;i<count;i++){
    const k=i/count,t=(age-k*.45)/1.36;
    if(t<0||t>1)continue;
    snowPath(path,t,x,y,s,endX,endY);
    const a=fade*rise(t*8)*rise((1-t)*13)*(1-k)**1.4;
    if(!i){
      stamp(star,path.x,path.y,s*.094,a);
      stamp(gold,path.x,path.y,s*.126,a*.68);
      stamp(light,path.x,path.y,s*.025,a);
    }else{
      const scatter=k*k*s*.046;
      stamp(i%3?gold:light,path.x+scatter*Math.cos(i*21),path.y+scatter*Math.sin(i*37),
        s*(.005+.01*(1-k)),a*(.57+.43*Math.cos(i*17)**2));
    }
  }
  const warm=fade*rise((age-1.1)/.34)*rise((2.38-age)/.95);
  if(!warm)return;
  stamp(gold,endX,endY,land*.127,warm*.56);
  stamp(light,endX,endY,land*.042,warm*.47);
  stamp(gold,land*.059,endY,land*.058,warm*rise((age-1.41)/.26)*.53);
  stamp(star,land*.148,endY-land*.016,land*.047,warm*.89);
}
