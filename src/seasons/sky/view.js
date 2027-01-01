import {daylight} from './daylight.js';
import {setting,panorama} from './places.js';
import {occasion,plateURL} from '../catalog.js';
import {backdrop} from '../scenes.js';
import {background,defaults} from '../studio/design.js';
import {tint} from '../gallery/wash.js';
import {weather} from '../gallery/palette.js';
import {imageAt} from '../photos.js';
import {skyWash} from '../../christmas/sky-paper.js';
import {rise} from '../../christmas/growth.js';

// These three occasions have their own native opening in christmas.html.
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
// Ink in the sky, colour reflected by paper and the last light on the water.
// The title page follows these pigments, including in the three winter scenes.
const washes=[
  ['#152342','#486390','#a1bde0',['qixi','goodnight','exam','year-end']],
  ['#122641','#445989','#b2b8de',['mid-autumn','solstice','journey','white-dew']],
  ['#312341','#9e5d6c','#ffcda1',['newyear']],
  ['#3a1b2c','#863747','#ef8843',['eve','lantern','little-year','national','spring']],
  ['#2f2334','#855152','#ffa470',['birthday','laba','winter-solstice','thanks','halloween']],
  ['#372337','#935672','#ed9990',['valentine','mothers-day','may20','ordinary']],
  ['#19353b','#527c75','#bee5bd',['arbor','qingming','reading','minor-heat','womens-day']],
  ['#122e3c','#246567','#60a892',['dragon-boat','start-summer','equinox','childrens-day','dragon-head']],
  ['#2a283d','#80524b','#ec9c57',['autumn','meeting','chongyang','start-autumn','graduation','teachers-day','hello','labour']],
  ['#192a42','#526e92','#a3b8ce',['heavy-snow','start-winter','christmas']],
  ['#292039','#835a77','#eab2a5',['start-spring']],
];
const pigments=new Map(washes.flatMap(([a,b,c,ids])=>ids.map(id=>[id,[a,b,c]])));
export const tone=id=>pigments.get(id)??['#0d203c','#274672','#5881a0'];
// When an editor takes more than half of a small phone, use the real
// space above the paper. Both painting and hit tests read this camera.
export const frameFor=(width,height,arrange=false,print=false,space)=>{
  const tall=width<=height*1.1;
  if(arrange&&!print&&tall&&space){
    const top=height*space.top,bottom=height*space.bottom,free=bottom-top;
    if(free>height*.16)return {x:width*.5,y:(top+bottom)*.5,size:Math.min(width*.97,free*.988),tall};
  }
  const size=print?Math.min(width*.966,height*.911):tall?
    Math.min(width*.97,height*(arrange?.373:.515)):Math.min(width*(arrange?.452:.542),height*.901);
  const x=width*(print||tall?.5:arrange?.737:.701);
  const y=height*(print?.512:tall?arrange?.25:.735:.542);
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
let mist,fibre;
export function vapour(){
  return mist??=Promise.all([
    imageAt('assets/illustrations/winter-mist.webp').catch(()=>null),
    imageAt('assets/seasons/indigo.webp').catch(()=>null)
  ]).then(([haze,paper])=>{fibre=paper;return haze;});
}
// Keep the daylight illustration as an offline fallback. A sender's explicit
// choice always wins over the seasonal night landscape.
export const skySource=card=>defaults(card).view?backdrop(background(card)):
  setting(card.id)?.url??plateURL(occasion(card.id));
export function skyImage(card){
  const url=skySource(card);
  if(!skies.has(url)){
    if(skies.size>=6)skies.delete(skies.keys().next().value);
    const loaded=imageAt(url).catch(()=>{if(skies.get(url)===loaded)skies.delete(url);return null;});
    skies.set(url,loaded);
  }
  return skies.get(url).then(img=>img||imageAt(plateURL(occasion(card.id))).catch(()=>null));
}
// Anchor in the excess width / height, then the amount of the setting to
// bring forward. Only one underlying image is drawn, at its native ratio.
const full=[.5,1,1];
const inside=new Set(['laba','eve','little-year','womens-day','reading','mothers-day','labour','may20',
  'fathers-day','solstice','start-summer','minor-heat','teachers-day','mid-autumn','start-winter','thanks',
  'winter-solstice','christmas-eve','birthday','meeting','graduation','exam','journey','goodnight']);
const night=new Set(['lantern','qixi','may20','mid-autumn','christmas-eve','halloween','goodnight','exam']);
const edges={
  newyear:[1,.88,1.62],laba:[0,0,1.96],eve:[.99,0,1.76],valentine:[.02,.05,1.38],
  lantern:[1,.01,1.82],'start-spring':[1,1,1.04],'little-year':[1,.81,1.16],
  'womens-day':[.85,.2,1.21],arbor:[.97,.98,1.27],equinox:[.2,.84,1.12],qingming:[0,.96,1.11],
  reading:[1,.02,1.51],'mothers-day':[.98,.83,1.37],labour:[.1,.53,1.29],youth:[0,.021,1.48],
  'dragon-head':[.08,1,1.39],may20:[.92,.22,1.12],'childrens-day':[.11,.1,1.26],
  'dragon-boat':[.92,.01,1.51],'fathers-day':[1,.31,2.19],solstice:[1,.72,1.28],
  qixi:[.01,1,1.84],'start-summer':[.06,.85,1.49],'minor-heat':[1,.78,1.31],
  'teachers-day':[0,.7,1.26],'mid-autumn':[.91,1,1.42],autumn:[.16,.91,1.15],
  national:[.73,.81,1.05],chongyang:[.09,.91,1.13],halloween:[1,.57,2.19],
  'start-autumn':[.99,.91,1.19],'white-dew':[.15,.91,1.09],'start-winter':[.77,.73,1.16],
  thanks:[.04,.14,1.45],'winter-solstice':[.03,.62,1.34],'christmas-eve':[.04,.31,1.42],
  'heavy-snow':[1,.92,1.46],hello:[.02,.61,1.9],birthday:[1,.72,1.73],meeting:[.88,.02,1.39],
  graduation:[.55,.18,1.25],exam:[.08,.02,1.34],journey:[.84,.52,1.14],
  ordinary:[.23,.93,1.12],goodnight:[.05,.99,1.2]
};
// The illustration stays sharp at the horizon. The upper sky is painted in
// the colours of each occasion. The writing sits in the quieter part of it.
const lanternTones=[null,['#101e3c','#345a7a','#80bed7'],['#30192f','#913d61','#edaa91'],
  ['#1f1840','#573d90','#b795d9'],['#062a33','#116052','#76b99b'],['#2b1d31','#975937','#d8ae6b'],
  ['#201c43','#614181','#d67087'],['#330e1d','#8b272d','#ee975b'],['#2d1620','#84442d','#f4ba65']];

export function eveningTone(card){
  const lamp=lanternTones[defaults(card).palette];
  if(!lamp)return tone(card.id);
  const from=tone(card.id);
  return from.map((base,j)=>{
    const strength=j?.69:.53;
    let colour='#';
    for(const k of [1,3,5]){
      const a=parseInt(base.slice(k,k+2),16),b=parseInt(lamp[j].slice(k,k+2),16);
      colour+=Math.round(a+(b-a)*strength).toString(16).padStart(2,'0');
    }
    return colour;
  });
}
// At night only a few places keep a wisp of the wintry sky. Over a
// river it follows the bank, away from the words. Windows and interiors
// keep their own light, with no band of cloud across the room.
const vapours={
  qixi:[.024,.22,.91,.07], 'mid-autumn':[.115,.19,1.12,.048],
  'heavy-snow':[.02,.16,.81,.039],goodnight:[.277,.28,.83,.041],
  journey:[.235,.31,.69,.044],solstice:[.126,.245,.77,.04],
};
function skyHaze(ctx,view,haze,plan){
  if(!haze||!plan)return;
  const [x,y,d,alpha]=plan,span=view.size*d,depth=span*haze.naturalHeight/haze.naturalWidth;
  ctx.save();
  ctx.globalAlpha=alpha;
  ctx.drawImage(haze,view.x-(.5+x)*span,view.y-y*view.size-depth*.5,span,depth);
  ctx.restore();
}
export function ground(ctx,w,h,card,img,view,haze){
  landscape(ctx,w,h,card,img,view,haze);
  tint(ctx,w,h,defaults(card).vignette,view);
}
function landscape(ctx,w,h,card,img,view,haze){
  const day=daylight(card);
  const [deep,middle,glow]=day?[day.sky,day.paper,day.glow]:eveningTone(card),{tall,x,y,size}=view;
  ctx.save();
  const grad=ctx.createLinearGradient(0,0,0,h);
  grad.addColorStop(0,deep);grad.addColorStop(.625,middle);grad.addColorStop(1,glow);
  ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
  const original=!defaults(card).view;
  if(original&&img?.naturalWidth&&img.src?.endsWith(setting(card.id)?.url)){
    panorama(ctx,w,h,card,img,view,[deep,middle,glow],fibre);
    if(view.tall&&view.y>h*.55&&!day){
      // The same transparent nocturne used above the tree, over the sky
      // only. Interiors keep the colour of their own windows.
      if(!inside.has(card.id)||vapours[card.id])skyWash(ctx,haze,w,h,1);
    }else skyHaze(ctx,view,haze,vapours[card.id]);
    ctx.restore();
    return;
  }
  const dark=original?night.has(card.id):['pine','lake','evening','canal'].includes(background(card));
  if(img?.naturalWidth){
    const wh=img.naturalWidth/img.naturalHeight;
    ctx.imageSmoothingQuality='high';
    const [cx,cy,zoom]=original?edges[card.id]||full:full;
    const width=Math.max(w,h*wh*(tall?.56:1))*zoom,height=width/wh;
    ctx.globalAlpha=original?(dark?.96:.79):dark?.92:.65;
    const top=tall?.44*h:0;
    ctx.drawImage(img,(w-width)*cx,top+(h-top-height)*cy,width,height);
  }
  ctx.globalAlpha=1;
  const sky=ctx.createLinearGradient(0,h*(tall?.34:0),0,h);
  sky.addColorStop(0,deep);sky.addColorStop(tall?.16:.32,tall?deep:deep+'ea');
  sky.addColorStop(.56,deep+(dark?'a4':'b5'));sky.addColorStop(.81,middle+(dark?'62':'80'));
  sky.addColorStop(1,deep+(dark?'1b':'4b'));
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
  if(!tall&&x>w*.55){
    const well=ctx.createRadialGradient(w*.295,h*.431,0,w*.295,h*.431,w*.415);
    well.addColorStop(0,deep+'e5');well.addColorStop(.52,deep+'96');well.addColorStop(1,deep+'00');
    ctx.fillStyle=well;ctx.fillRect(0,0,w,h);
  }
  if(defaults(card).palette){
    const lantern=ctx.createRadialGradient(x,y+.09*size,.016*size,x,y,size*.83);
    lantern.addColorStop(0,glow+'c6');lantern.addColorStop(.51,middle+'81');lantern.addColorStop(1,deep+'00');
    ctx.fillStyle=lantern;ctx.fillRect(0,0,w,h);
  }
  if(original&&inside.has(card.id)){
    // A window lights the margin of the paper. Stop the wash short of the title.
    const right=(edges[card.id]||full)[0]>.5,edge=right?w:0;
    const beam=ctx.createLinearGradient(edge,h*.2,w*.5,h*.62);
    beam.addColorStop(0,glow+'11');beam.addColorStop(.176,glow+'33');
    beam.addColorStop(.42,glow+'12');beam.addColorStop(1,glow+'00');
    ctx.fillStyle=beam;ctx.fillRect(0,0,w,h);
  }else{
    ctx.save();
    if(original&&edges[card.id]?.[0]>.5){ctx.translate(w,0);ctx.scale(-1,1);}
    skyWash(ctx,haze,w,h,original?1:0);
    ctx.restore();
  }
  const halo=ctx.createRadialGradient(x,y,0,x,y,size*.67);
  halo.addColorStop(0,deep+'ed');halo.addColorStop(.48,deep+(original&&!defaults(card).palette?'be':'81'));halo.addColorStop(1,middle+'00');
  ctx.fillStyle=halo;ctx.fillRect(0,0,w,h);
  ctx.restore();
}
// Offsets are in units of the layer's width. Keep all photo centres within
// the 3:2 paper as well, so converting any one of them to a pin is seamless.
export function mountFrame(card,turn,time){
  if(card.pins?.length)return {x:0,y:0};
  return {x:turn ? .024*camera(turn,time) : 0,y:card.id==='qixi' ? .443 : 0};
}
// Dragging changes the viewing angle, with a soft limit so thin subjects
// do not disappear edge on. Release momentum decays in seconds, not frames.
export function camera(input,t){
  const dt=Math.max(0,t-input.time);
  const a=input.angle+input.speed*(-Math.expm1(-dt*3.4)/3.4);
  return Math.tanh(a)*(1-.98*rise((dt-1.3)/5.3));
}
