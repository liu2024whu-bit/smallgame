import {COCOA_VESSELS,COCOA_CAMERA} from '../../data/cocoa.js';
import {cocoaPourAngle,cocoaPourPose,cocoaPourCamera} from '../cocoa-geometry.js';
import {paintCocoaVessel} from '../../ui/cocoa-props.js';

const interpolate=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
const clamp=t=>Math.max(0,Math.min(1,t));
const home=i=>{const {x,y}=COCOA_VESSELS[i];return {x,y,angle:0};};
const between=(a,b,t)=>({x:interpolate(a.x,b.x,t),y:interpolate(a.y,b.y,t),angle:interpolate(a.angle,b.angle,t)});
function capture(root){
 const m=root.querySelector('[data-cocoa-model]');if(!m)return null;
 return {levels:m.dataset.cocoaLevels.split(',').map(Number),shown:[...m.querySelectorAll('[data-cocoa-prop]')].map(el=>Number(el.dataset.cocoaShown??m.dataset.cocoaLevels.split(',')[Number(el.dataset.cocoaProp)])),poses:[...m.querySelectorAll('[data-cocoa-prop]')].map(el=>JSON.parse(el.dataset.cocoaPose)),camera:JSON.parse(m.closest('.cocoa-world').dataset.cocoaCamera??JSON.stringify(COCOA_CAMERA)),pour:m.dataset.cocoaPour?.split(',').map(Number)};
}
export const cocoaMotion={capture,play(root,old){
 const m=root.querySelector('[data-cocoa-model]');if(!m||!old)return;
 const next=m.dataset.cocoaLevels.split(',').map(Number),els=[...m.querySelectorAll('[data-cocoa-prop]')];if(next.every((v,i)=>v===old.levels[i]))return;
 const [from,to]=old.pour??[],poured=Number.isInteger(from)&&Number.isInteger(to)&&next[from]<old.levels[from]&&next[to]>old.levels[to];
 const lift=380,flow=820,end=lift+flow,duration=poured?end+lift:lift;
 const clock=m.animate([{opacity:1},{opacity:1}],{duration}),controls=els.map(el=>[el,el.disabled]),finish=root.querySelector('.completion-note');
 const stream=m.querySelector('.cocoa-falling-stream'),inside=els[to]?.querySelector('.cocoa-inner-stream'),ripple=els[to]?.querySelector('.cocoa-mouth-response');
 const shadow=m.querySelector(`[data-cocoa-shadow="${from}"]`);
 const world=m.closest('.cocoa-world'),origin=old.camera??COCOA_CAMERA;
 const startPose=poured&&cocoaPourPose(from,to,cocoaPourAngle(from,old.levels[from]));
 const endPose=poured&&cocoaPourPose(from,to,cocoaPourAngle(from,next[from]));
 const camera=poured?cocoaPourCamera(from,to,old.levels[from],next[from]):COCOA_CAMERA;
 m.dataset.cocoaBusy='true';
 controls.forEach(([el])=>el.disabled=true);
 if(finish)finish.style.visibility='hidden';
 if(poured)els[from].style.zIndex=20;
 let frame,settled=false;
 const cameraPaint=c=>{
  const scale=world.parentElement.clientWidth/c[2];
  world.style.transform=`translate(${-c[0]*scale}px,${-c[1]*scale}px) scale(${scale})`;
  world.dataset.cocoaCamera=JSON.stringify(c);
 };
 const apply=(i,amount,position)=>{
  els[i].dataset.cocoaShown=amount;
  return paintCocoaVessel(els[i],i,amount,position);
 };
 function pourStream(time,surface){
  const flowing=time>lift&&time<end;
  stream.hidden=!flowing;inside.hidden=!flowing;
  if(!flowing){ripple.style.opacity='0';return;}
  const receiver=COCOA_VESSELS[to],mouth=startPose.mouth;
  const strength=smooth(clamp(Math.min(time-lift,end-time)/85));
  const width=(7.8+Math.sin(time/75)*.6)*strength;
  Object.assign(stream.style,{left:mouth[0]+'px',top:mouth[1]-55+'px',height:'57px',width:width+'px'});
  Object.assign(inside.style,{left:receiver.mouth[0]+'px',top:receiver.mouth[1]+'px',height:Math.max(4,surface[1]-receiver.mouth[1])+'px',width:width/receiver.scale+'px'});
  Object.assign(ripple.style,{left:surface[0]+'px',top:surface[1]+'px',width:Math.min(130,surface[2]*.7)+'px',height:Math.min(25,surface[3]*.7)+'px',opacity:String(.55*strength)});
 }
 function paint(time){
  const up=smooth(clamp(time/lift)),back=smooth(clamp((time-end)/lift));
  const fill=poured?smooth(clamp((time-lift)/flow)):up;
  const amount=i=>interpolate(old.shown[i],next[i],fill);
  if(!poured){
   cameraPaint(origin.map((v,i)=>interpolate(v,COCOA_CAMERA[i],up)));
   els.forEach((_,i)=>apply(i,amount(i),between(old.poses[i],home(i),up)));
   return;
  }
  if(camera!==COCOA_CAMERA||old.camera)cameraPaint(time<=end?origin.map((v,i)=>interpolate(v,camera[i],smooth(clamp(time/240)))):camera.map((v,i)=>interpolate(v,COCOA_CAMERA[i],back)));
  // Only two vessels move. The receiver's new liquid level also locates its ripple.
  const position=time<=lift?between(old.poses[from],startPose,up):time>=end?between(endPose,home(from),back):cocoaPourPose(from,to,cocoaPourAngle(from,amount(from)));
  apply(from,amount(from),position);
  const surface=apply(to,amount(to),home(to));
  pourStream(time,surface);
  if(shadow)shadow.style.opacity=String(.45*(1-up+back));
 }
 function settle(){
  if(settled)return;
  settled=true;
  cancelAnimationFrame(frame);
  m.removeEventListener('pointerdown',resume,true);
  if(!m.isConnected)return;
  cameraPaint(COCOA_CAMERA);delete world.dataset.cocoaCamera;
  controls.forEach(([el,disabled],i)=>{
   if(!poured||i===from||i===to)apply(i,next[i],home(i));
   el.style.zIndex=i+2;el.disabled=disabled;
  });
  if(poured){
   const [x,y]=COCOA_VESSELS[to].mouth;
   ripple.style.cssText=`left:${x}px;top:${y}px`;
   stream.hidden=inside.hidden=true;
   shadow?.style.removeProperty('opacity');
  }
  delete m.dataset.cocoaBusy;
  if(finish)finish.style.removeProperty('visibility');
  m.dispatchEvent(new Event('cocoa-settled'));
 }
 // Once the stream ends a new press can collect the next jug right away.
 function resume(event){
  if(event.button===0&&event.isPrimary&&clock.currentTime>=end){clock.finish();settle();}
 }
 function tick(){
  if(!m.isConnected){clock.cancel();return;}
  paint(Number(clock.currentTime??0));
  if(!['finished','idle'].includes(clock.playState))frame=requestAnimationFrame(tick);
 }
 if(poured)m.addEventListener('pointerdown',resume,true);
 paint(0);frame=requestAnimationFrame(tick);
 clock.finished.then(settle,settle);
}};
