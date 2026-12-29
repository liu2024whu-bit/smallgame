import {occasion} from '../catalog.js';
import {backdrop} from '../scenes.js';
import {background,defaults} from '../studio/design.js';
import {weather} from '../gallery/palette.js';
import {imageAt} from '../photos.js';
import {skyWash} from '../../christmas/sky-paper.js';
import {rise} from '../../christmas/growth.js';

// The fir, clock and sheep already have a first scene. Their #write links
// must always open the second illustration, including in older messages.
export const hasStage=id=>!!occasion(id)&&!occasion(id).chapter;
// An explicit weather choice follows the card. Automatic weather belongs
// to the scene, except when the sender chooses a different landscape.
const blossoms=new Set(['lantern','valentine','start-spring','equinox','mothers-day','ordinary','arbor','teachers-day','chongyang','mid-autumn','start-autumn','national','autumn','meeting','hello','thanks','halloween']);
export function atmosphere(card){
  const look=defaults(card);
  if(look.fall||!look.density)return look;
  const view=background(card),sky=weather(view,look);
  const fall=sky==='snow'?2:sky==='rain'?8:look.view?
    (view==='orchard'?1:view==='autumn'?4:0):
    blossoms.has(card.id)?occasion(card.id).air[3]:0;
  return fall?{...look,fall}:look;
}
export const water=id=>['qixi','mid-autumn','dragon-boat','journey','newyear','qingming','white-dew','labour'].includes(id);
export const tone=id=>{
  if(['qixi','mid-autumn','goodnight','white-dew','journey','solstice','exam'].includes(id))return ['#0b193c','#314e85','#4688b9'];
  if(['eve','lantern','little-year','dragon-head','halloween','national'].includes(id))return ['#280f2a','#5f2342','#ce6737'];
  if(['valentine','may20','mothers-day','womens-day','birthday','ordinary','thanks'].includes(id))return ['#281935','#684162','#cf7571'];
  if(['arbor','dragon-boat','start-summer','qingming','minor-heat','start-spring','equinox','childrens-day'].includes(id))return ['#092535','#165258','#389383'];
  if(['newyear','autumn','meeting','chongyang','start-autumn','graduation','reading','teachers-day','hello','labour'].includes(id))return ['#242139','#5a4048','#da8950'];
  return ['#0d203c','#274672','#5881a0'];
};
export const frameFor=(width,height,arrange=false,print=false)=>{
  const tall=width<=height*1.1;
  const size=print?Math.min(width*.966,height*.9):tall?
    Math.min(width*.952,height*(arrange?.373:.507)):Math.min(width*(arrange?.432:.51),height*.87);
  const x=width*(print||tall?.5:arrange?.737:.701);
  const y=height*(print?.507:tall?arrange?.25:.733:.535);
  return {x,y,size,tall};
};
// Interpolate the same camera for paint and hit testing, even during a short
// round trip from the clean picture back to the desk.
export function along(from,to,t){
  if(!from||t>=1)return to;
  const f=rise(t),mix=k=>from[k]+(to[k]-from[k])*f;
  return {x:mix('x'),y:mix('y'),size:mix('size'),tall:to.tall};
}
const skies=new Map();
let mist;
export function vapour(){
  return mist??=imageAt('assets/illustrations/winter-mist.webp').catch(()=>null);
}
export function skyImage(card){
  const url=backdrop(background(card));
  if(!skies.has(url))skies.set(url,imageAt(url).catch(()=>{skies.delete(url);return null;}));
  return skies.get(url);
}
// The illustration stays sharp at the horizon. The upper sky is painted in
// the colours of each occasion. The writing sits in the quieter part of it.
export function ground(ctx,w,h,card,img,view,haze){
  const [deep,middle,glow]=tone(card.id),{tall,x,y,size}=view;
  ctx.save();
  const grad=ctx.createLinearGradient(0,0,0,h);
  grad.addColorStop(0,deep);grad.addColorStop(.625,middle);grad.addColorStop(1,glow);
  ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
  const viewName=background(card),dark=['pine','lake','evening','canal'].includes(viewName);
  if(img?.naturalWidth){
    const wh=img.naturalWidth/img.naturalHeight;
    const width=Math.max(w,h*wh*(tall?.56:.94)),height=width/wh;
    ctx.globalAlpha=dark?.92:.65;
    ctx.drawImage(img,(w-width)*.5,h-height,width,height);
  }
  ctx.globalAlpha=1;
  const sky=ctx.createLinearGradient(0,h*(tall?.34:0),0,h);
  sky.addColorStop(0,deep);sky.addColorStop(tall?.16:.32,tall?deep:deep+'ea');
  sky.addColorStop(.56,deep+(dark?'88':'b5'));sky.addColorStop(.81,middle+(dark?'4d':'80'));
  sky.addColorStop(1,deep+(dark?'1b':'4b'));
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
  if(!tall&&x>w*.55){
    const well=ctx.createRadialGradient(w*.295,h*.431,0,w*.295,h*.431,w*.415);
    well.addColorStop(0,deep+'e5');well.addColorStop(.52,deep+'96');well.addColorStop(1,deep+'00');
    ctx.fillStyle=well;ctx.fillRect(0,0,w,h);
  }
  skyWash(ctx,haze,w,h,0);
  const halo=ctx.createRadialGradient(x,y,0,x,y,size*.67);
  halo.addColorStop(0,deep+'d3');halo.addColorStop(.52,deep+'81');halo.addColorStop(1,middle+'00');
  ctx.fillStyle=halo;ctx.fillRect(0,0,w,h);
  ctx.restore();
}
// These offsets are in units of the photo layer's width. The two birds
// fly across the usual upper rail, so unpinned photos sit by the reflection.
export function mountFrame(card,turn,time){
  if(card.pins?.length)return {x:0,y:0};
  return {x:turn ? .024*camera(turn,time) : 0,y:card.id==='qixi' ? .51 : 0};
}
// Dragging changes the viewing angle, with a soft limit so thin subjects
// do not disappear edge on. Release momentum decays in seconds, not frames.
export function camera(input,t){
  const dt=Math.max(0,t-input.time);
  const a=input.angle+input.speed*(-Math.expm1(-dt*3.4)/3.4);
  return Math.tanh(a)*(1-.98*rise((dt-1.3)/5.3));
}
