import {rise} from '../../christmas/growth.js';
import {daylight,morning} from './daylight.js';
import {occasion,plateURL} from '../catalog.js';

// The far bank, sill and grass are measured in the original washes. Keep
// the same line of contact on a phone, the writing desk and a printed frame.
const rivers=new Set(['crossing','osmanthus','estuary','dawn','milkyway','canal']);
export const riverBank=name=>rivers.has(name);
export const waterLevel=name=>riverBank(name)?places[name][0]:undefined;
const places={
  dawn:[.774,[[.053,.705],[.075,.714],[.091,.724],[.385,.726]],['newyear']],
  milkyway:[.748,[[.091,.681],[.227,.709],[.955,.679]],['qixi']],
  canal:[.515,[[.562,.457],[.716,.431]],['qingming'],'view-rain'],
  sill:[.68,[[.8,.09],[.845,.119],[.743,.552],[.77,.57],[.692,.493]],
    ['reading','arbor','minor-heat','womens-day']],
  rosewood:[.787,[[.067,.335],[.103,.389],[.154,.421],[.941,.666],[.766,.727]],
    ['valentine','mothers-day']],
  party:[.565,[[.111,.15],[.17,.146],[.23,.124],[.29,.101],[.34,.064],
    [.453,.362],[.603,.36],[.715,.355],[.787,.351],[.913,.34]],['birthday']],
  eaves:[.846,[[.056,.828],[.099,.816],[.2,.903]],['solstice']],
  crossing:[.75,[[.071,.802],[.189,.805],[.655,.713],[.813,.701],[.934,.692]],
    ['dragon-boat']],
  estuary:[.834,[[.085,.724]],['labour','journey']],
  osmanthus:[.816,[[.077,.777],[.104,.792],[.354,.812],[.54,.81]],
    ['mid-autumn']],
  fair:[.88,[[.057,.567],[.084,.589],[.113,.615],[.142,.634],[.166,.652],[.189,.658],
    [.213,.668],[.234,.664],[.256,.657],[.292,.684],[.233,.791],[.289,.804]],
    ['lantern','little-year']],
  orchard:[.852,[[.056,.788],[.116,.79],[.331,.813]],
    ['start-spring']],
  fields:[.822,[[.042,.801],[.055,.792]],['start-summer']],
  campus:[.858,[[.126,.761],[.183,.705],[.183,.826],[.337,.748],[.323,.824]],
    ['youth','hello']],
  desklight:[.773,[[.098,.621],[.322,.763],[.647,.738],[.957,.758]],
    ['fathers-day','exam','teachers-day']],
  candle:[.805,[[.149,.654],[.234,.772],[.706,.756],[.83,.737]],
    ['thanks','christmas-eve','halloween']],
  hearth:[.781,[[.061,.462],[.224,.759],[.405,.769],[.789,.756]],['laba','eve','winter-solstice']],
  pine:[.838,[[.13,.804]],['heavy-snow']],
};
const plans=new Map();
for(const [name,[line,lamps,ids,painting='dusk-'+name]] of Object.entries(places)){
  for(const id of ids)plans.set(id,{name,line,lamps,url:'assets/seasons/'+painting+'.webp'});
}
// Landmark studies reuse the unlettered 3:2 watercolours. Each point belongs
// to a window, highlight, or lamp in the original. In portrait the crop
// favours one of these details, leaving the actor some space beside it.
const studies={
  may20:[.68,.32,[[.478,.168],[.242,.092],[.883,.268]]],
  autumn:[.7,.38,[[.473,.27],[.53,.39],[.819,.44]]],
  national:[.58,.87,[[.776,.298],[.544,.284],[.266,.477]]],
  chongyang:[.59,.68,[[.792,.223],[.296,.214]]],
  graduation:[.63,.35,[[.342,.258],[.636,.2],[.769,.102]]],
  ordinary:[.68,.27,[[.346,.355],[.482,.38],[.936,.197]]],
  'childrens-day':[.725,.57,[[.803,.207],[.74,.602]]],
  'start-autumn':[.656,.09,[[.821,.46],[.867,.413],[.38,.64]]],
  goodnight:[.71,.135,[[.532,.242],[.621,.319],[.822,.491]]],
  'dragon-head':[.587,.05,[[.253,.566],[.678,.556]],'view-summer'],
  equinox:[.685,.28,[[.465,.304],[.852,.41]]],
  'start-winter':[.63,.78,[[.463,.288],[.63,.328],[.79,.246]]],
  meeting:[.657,.376,[[.082,.075],[.797,.869],[.938,.105]],'desk'],
  'white-dew':[.664,.97,[[.773,.385],[.592,.337]]],
};
for(const [id,[line,anchor,lamps,painting=id]] of Object.entries(studies))
  plans.set(id,{name:id,line,anchor,lamps,url:painting===id?plateURL(occasion(id)):'assets/seasons/'+painting+'.webp',study:true});
export const setting=id=>plans.get(id);
const levels={
  qixi:.097,journey:.122,labour:.132,newyear:.11,'dragon-boat':.128,'mid-autumn':.131,
  qingming:.1,lantern:.357,'little-year':.329,
  birthday:.14,laba:.185,eve:.192,'winter-solstice':.198,thanks:.141,'fathers-day':.157,
  'christmas-eve':.207,halloween:.187,reading:.145,'minor-heat':.237,
  youth:.217,hello:.174,arbor:.282,'heavy-snow':.268,
  valentine:.297,'mothers-day':.306,'womens-day':.291,'teachers-day':.292,
  solstice:.32,
};
const focus={valentine:.29,'mothers-day':.83,birthday:.167,'teachers-day':.244,
  'fathers-day':.26,reading:.431,exam:.247,arbor:.806,'minor-heat':.51,'womens-day':.24,
  qixi:.258,newyear:.124,qingming:.17,'dragon-boat':.373,hello:.201,solstice:.138,
  'christmas-eve':.726,thanks:.251,halloween:.64,eve:.25,laba:.326,'winter-solstice':.22};
// A low horizon on a wide monitor would cut off the desk, so sample a
// shallower slice of sky instead. Leave extra room below the scene on phones.
export function position(id,w,h,view){
  if(view.place)return view.place;
  const {line,name,study,anchor}=setting(id);
  const {size,x,y,tall}=view;
  const ratio=1.5;
  const high=tall&&y<h*.39;
  const water=riverBank(name);
  const low=tall&&y>h*.62;
  if(study){
    // A view through a window has a fixed aspect, including during the
    // edit transition. Let the sky above it take up the unused space.
    const H=Math.max(w/ratio,Math.min(h,size*(low?1.08:1.29)));
    const W=H*ratio;
    const X=-(W-w)*anchor,Y=Math.min(h-H,y+size*.55-H);
    return {X,Y,W,H,horizon:Y+line*H,bottom:Y+H};
  }
  const goal=y+(levels[id]??.292)*size;
  const limit=low?size*(water?1.58:1.26):Math.min(size*1.68,h*1.12);
  const H=Math.max(w/ratio,Math.min(limit,(h-goal)/(1-line)));
  const W=H*ratio;
  const Y=Math.min((high?y+size*.64:h)-H,goal-line*H);
  const extra=Math.max(0,W-w);
  // In portrait keep the low houses, but do not put a vase or a boat
  // behind a second object on a very narrow sill.
  const X=-extra*(tall?focus[id]??0:x===w*.5?.22:0);
  return {X,Y,W,H,horizon:Y+line*H,bottom:Y+H};
}

// Use only leaves, sky, light or a curtain. Exclude recognisable objects
// such as the school, the park light and the pavilion from the upper wash.
// Values are the horizontal anchor and the deepest usable part of the print.
const airCrops={
  graduation:[.281,.206],autumn:[.296,.238],national:[0,.158],chongyang:[.31,.33],
  ordinary:[.12,.163],goodnight:[.88,.119],may20:[.14,.104],
  'start-winter':[.04,.228],'white-dew':[.84,.105],'start-autumn':[.58,.179],
  equinox:[.055,.166],'childrens-day':[.046,.206],meeting:[.009,.142],
  solstice:[.13,.185],valentine:[.955,.189],reading:[.899,.179],birthday:[.123,.274],
  'mothers-day':[.976,.158],qingming:[.26,.22],newyear:[.64,.258],
  'minor-heat':[.91,.158],'womens-day':[.164,.17],arbor:[.81,.183],
  exam:[.046,.136],qixi:[.143,.263],lantern:[.42,.23],
};
// The joins stay in the quiet parts of the painting. Extend only a bare
// tabletop or water. A room, a hillside or a figure keeps its native ratio.
export function panorama(ctx,w,h,card,img,view,tone,fibre){
  const plan=position(card.id,w,h,view);
  const {X,Y,W,H,bottom}=plan;
  const day=daylight(card);
  const [deep,mid,light]=day?[day.sky,day.paper,day.glow]:tone;
  const {x,y,size,tall}=view;
  ctx.save();
  ctx.imageSmoothingQuality=view.place?'low':'high';
  const {study,name,anchor}=setting(card.id);
  // Carry the open sky, foliage or upper window across the paper above
  // a portrait landscape. Keep the room and horizon at their measured
  // scale. A moving camera fades the wash out before reaching the desk.
  const lift=tall?rise((y/h-.54)/.132)*rise(Y/(.29*h)):0;
  if(lift){
    ctx.save();
    const [edge,part]=airCrops[card.id]??[study?anchor:focus[card.id]??.5,.245];
    const ih=Math.min(img.naturalHeight*part,img.naturalWidth*Y/w),iw=ih*w/Y;
    ctx.globalAlpha=lift;
    ctx.beginPath();ctx.rect(0,0,w,Y+1);ctx.clip();
    ctx.drawImage(img,(img.naturalWidth-iw)*edge,0,iw,ih,0,0,w,Y+1);
    ctx.globalAlpha=1;
    const veil=ctx.createLinearGradient(0,0,0,Y);
    veil.addColorStop(0,deep+(day?'92':'76'));
    veil.addColorStop(.48,deep+(day?'c2':'a3'));
    veil.addColorStop(.72,deep+(day?'a3':'77'));
    veil.addColorStop(1,deep);
    ctx.fillStyle=veil;ctx.fillRect(0,0,w,h);
    ctx.restore();
  }
  const sunlit=name==='sill'||name==='canal'||name==='party'||name==='eaves';
  if(study||bottom>=h){
    ctx.drawImage(img,X,Y,W,H);
    if(bottom<h){
      const edge=ctx.createLinearGradient(0,Y+.79*H,0,bottom-1);
      edge.addColorStop(0,deep+'00');edge.addColorStop(1,deep);
      ctx.fillStyle=edge;ctx.fillRect(0,Y+.79*H,w,h);
    }
  }else{
    // Stretch the unoccupied foreground once, below the last window. Painting
    // the last row twice used to leave a hard band across the ripples.
    const iw=img.naturalWidth,ih=img.naturalHeight;
    const split=Math.round(ih*Math.max(.865,setting(card.id).line+.024));
    const seam=Y+H*split/ih,extent=Math.min(h,bottom+.23*H);
    ctx.drawImage(img,0,0,iw,split+1,X,Y,W,seam-Y+H/ih);
    ctx.drawImage(img,0,split,iw,ih-split,X,seam-.5,W,extent-seam+1);
    const edge=ctx.createLinearGradient(0,seam,0,extent);
    edge.addColorStop(0,deep+'00');edge.addColorStop(.51,deep+'29');
    edge.addColorStop(1,extent<h?deep:deep+'9a');
    ctx.fillStyle=edge;ctx.fillRect(0,seam,w,h-seam);
  }
  if(day){
    morning(ctx,w,h,view,plan,day,fibre);
    ctx.restore();
    return;
  }
  const chosen=card.design?.palette;
  // Carry a little light up from the horizon into the inscription. On tall
  // screens the first brushstroke of sky can begin halfway down the paper.
  const start=Math.max(0,Y-1),end=Math.max(start+1,bottom);
  const sky=ctx.createLinearGradient(0,start,0,end);
  // Above the join retain the texture instead of painting over it twice.
  if(lift){
    ctx.save();ctx.beginPath();ctx.rect(0,Math.max(0,Y-1),w,h);ctx.clip();
  }
  sky.addColorStop(0,deep+(Y>=-1?'ff':sunlit?'bc':'74'));
  sky.addColorStop(.24,deep+(chosen?'b9':sunlit?'91':study?'93':'50'));
  sky.addColorStop(.56,deep+(sunlit?'6c':study?'58':chosen?'60':'14'));
  sky.addColorStop(.79,mid+(chosen?'73':study?'33':'15'));
  sky.addColorStop(1,deep+(study?'50':'1c'));
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
  if(lift)ctx.restore();
  if(tall){
    const top=ctx.createLinearGradient(0,0,0,h*.62);
    top.addColorStop(0,deep+'54');top.addColorStop(.46,deep+'79');top.addColorStop(1,deep+'00');
    ctx.fillStyle=top;ctx.fillRect(0,0,w,h);
    const glint=ctx.createRadialGradient(w*.83,h*.31,0,w*.73,h*.26,h*.56);
    glint.addColorStop(0,mid+'66');glint.addColorStop(1,mid+'00');
    ctx.fillStyle=glint;ctx.fillRect(0,0,w,h);
    if(fibre?.naturalWidth){
      ctx.save();
      ctx.globalCompositeOperation='screen';ctx.globalAlpha=.32;
      const d=Math.max(w/fibre.naturalWidth,h/fibre.naturalHeight);
      ctx.drawImage(fibre,(w-d*fibre.naturalWidth)/2,0,d*fibre.naturalWidth,d*fibre.naturalHeight);
      ctx.restore();
    }
  }else if(x>w*.55){
    // Keep the type readable without blackening the whole left bank.
    const strong=name==='fair'||sunlit||study;
    const fade=ctx.createRadialGradient(w*.265,h*.46,0,w*.26,h*.46,w*.351);
    fade.addColorStop(0,deep+(strong?'e2':'c4'));
    fade.addColorStop(.53,deep+(strong?'af':'80'));fade.addColorStop(1,deep+'00');
    ctx.fillStyle=fade;ctx.fillRect(0,0,w,h);
  }
  const veil=ctx.createRadialGradient(x,y,0,x,y,size*.65);
  veil.addColorStop(0,deep+(chosen||sunlit?'86':study?'78':'4d'));
  veil.addColorStop(.48,deep+(sunlit||study?'56':'29'));veil.addColorStop(1,deep+'00');
  ctx.fillStyle=veil;ctx.fillRect(0,0,w,h);
  if(chosen){
    const tint=ctx.createRadialGradient(x,y,.01*size,x,y,size*.67);
    tint.addColorStop(0,light+'a0');tint.addColorStop(.53,mid+'75');tint.addColorStop(1,mid+'00');
    ctx.fillStyle=tint;ctx.fillRect(0,0,w,h);
  }
  ctx.restore();
}
