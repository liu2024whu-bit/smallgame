import {occasion,plateURL} from '../catalog.js';

// The far bank, sill and grass are measured in the original washes. Keep
// the same line of contact on a phone, the writing desk and a printed frame.
const places={
  crossing:[.75,[[.071,.802],[.189,.805],[.655,.713],[.813,.701],[.934,.692]],
    ['qixi','qingming','dragon-boat']],
  estuary:[.834,[[.085,.724]],['newyear','labour','journey']],
  osmanthus:[.816,[[.077,.777],[.104,.792],[.354,.812],[.54,.81]],
    ['mid-autumn','solstice']],
  fair:[.88,[[.057,.567],[.084,.589],[.113,.615],[.142,.634],[.166,.652],[.189,.658],
    [.213,.668],[.234,.664],[.256,.657],[.292,.684],[.233,.791],[.289,.804]],
    ['lantern','little-year']],
  orchard:[.852,[[.056,.788],[.116,.79],[.331,.813]],
    ['start-spring']],
  fields:[.822,[[.042,.801],[.055,.792]],['start-summer']],
  campus:[.858,[[.126,.761],[.183,.705],[.183,.826],[.337,.748],[.323,.824]],
    ['youth','hello']],
  desklight:[.773,[[.098,.621],[.322,.763],[.647,.738],[.957,.758]],
    ['reading','fathers-day','minor-heat','exam','teachers-day','arbor','womens-day']],
  candle:[.805,[[.149,.654],[.234,.772],[.706,.756],[.83,.737]],
    ['birthday','thanks','christmas-eve','halloween','valentine','mothers-day']],
  hearth:[.781,[[.061,.462],[.224,.759],[.405,.769],[.789,.756]],['laba','eve','winter-solstice']],
  pine:[.838,[[.13,.804]],['heavy-snow']],
};
const plans=new Map();
for(const [name,[line,lamps,ids]] of Object.entries(places)){
  for(const id of ids)plans.set(id,{name,line,lamps,url:'assets/seasons/dusk-'+name+'.webp'});
}
// Landmark studies reuse the unlettered 3:2 watercolours. Each point belongs
// to a window, highlight, or lamp in the original. In portrait the crop
// favours one of these details, leaving the actor some space beside it.
const studies={
  may20:[.68,.32,[[.478,.168],[.242,.092],[.883,.268]]],
  autumn:[.7,.38,[[.473,.27],[.53,.39],[.819,.44]]],
  national:[.58,.87,[[.776,.298],[.544,.284],[.266,.477]]],
  chongyang:[.59,.92,[[.792,.223],[.296,.214]]],
  graduation:[.63,.35,[[.342,.258],[.636,.2],[.769,.102]]],
  ordinary:[.68,.27,[[.346,.355],[.482,.38],[.936,.197]]],
  'childrens-day':[.725,.57,[[.803,.207],[.74,.602]]],
  'start-autumn':[.656,.09,[[.821,.46],[.867,.413],[.38,.64]]],
  goodnight:[.71,.135,[[.532,.242],[.621,.319],[.822,.491]]],
  'dragon-head':[.587,.05,[[.253,.566],[.678,.556]],'view-summer'],
  equinox:[.685,.027,[[.465,.304],[.852,.41]]],
  'start-winter':[.63,.78,[[.463,.288],[.63,.328],[.79,.246]]],
  meeting:[.714,.327,[[.416,.49],[.677,.29],[.778,.365]],'view-autumn'],
  'white-dew':[.664,.97,[[.773,.385],[.592,.337]]],
};
for(const [id,[line,anchor,lamps,painting=id]] of Object.entries(studies))
  plans.set(id,{name:id,line,anchor,lamps,url:painting===id?plateURL(occasion(id)):'assets/seasons/'+painting+'.webp',study:true});
export const setting=id=>plans.get(id);
const levels={
  qixi:.097,journey:.122,labour:.132,newyear:.11,'dragon-boat':.128,'mid-autumn':.131,
  qingming:.1,lantern:.357,'little-year':.329,
  birthday:.239,laba:.185,eve:.192,'winter-solstice':.198,thanks:.141,'fathers-day':.157,
  'christmas-eve':.207,halloween:.187,reading:.145,'minor-heat':.237,
  youth:.217,hello:.174,arbor:.282,'heavy-snow':.268,
  valentine:.297,'mothers-day':.306,'womens-day':.291,'teachers-day':.292,
  solstice:.32,
};
const focus={valentine:.23,'mothers-day':.734,birthday:.211,'teachers-day':.244,
  'fathers-day':.26,reading:.253,exam:.247,arbor:.73,'minor-heat':.235,
  qixi:.468,'dragon-boat':.373,hello:.201,solstice:.71,
  'christmas-eve':.726,thanks:.251,halloween:.64,eve:.25,laba:.326,'winter-solstice':.22};
// A low horizon on a wide monitor would cut off the desk, so sample a
// shallower slice of sky instead. Leave extra room below the scene on phones.
export function position(id,w,h,view){
  const {line,name,study,anchor}=setting(id);
  const {size,x,y,tall}=view;
  const ratio=1.5;
  const high=tall&&y<h*.39;
  const water=name==='crossing'||name==='osmanthus'||name==='estuary';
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

export function panorama(ctx,w,h,card,img,view,tone){
  const {X,Y,W,H,bottom}=position(card.id,w,h,view);
  const [deep,mid,light]=tone;
  const {x,y,size,tall}=view;
  ctx.save();
  ctx.imageSmoothingQuality='high';
  const {study}=setting(card.id);
  if(study){
    ctx.drawImage(img,X,Y,W,H);
    // Glaze the daylight picture without stretching any foreground prop.
    const dusk=ctx.createLinearGradient(0,Y,0,bottom);
    dusk.addColorStop(0,deep);dusk.addColorStop(.35,deep+'9f');
    dusk.addColorStop(.84,deep+'66');dusk.addColorStop(1,deep+(bottom<h-.5?'ff':'78'));
    ctx.fillStyle=dusk;ctx.fillRect(0,Y,w,H);
    if(bottom<h){ctx.fillStyle=deep;ctx.fillRect(0,bottom-1,w,h-bottom+1);}
  }else if(bottom>=h)ctx.drawImage(img,X,Y,W,H);
  else{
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
  const sky=ctx.createLinearGradient(0,Math.max(0,Y-1),0,Math.max(0,Y-1)+H*.86);
  const chosen=card.design?.palette;
  sky.addColorStop(0,deep+(Y>0?'ff':'7e'));sky.addColorStop(.32,deep+(chosen?'ab':'74'));
  sky.addColorStop(.7,mid+(chosen?'83':'4f'));sky.addColorStop(1,deep+'0c');
  ctx.fillStyle=sky;ctx.fillRect(0,Math.max(0,Y-1),w,h);
  if(Y>0){ctx.fillStyle=deep;ctx.fillRect(0,0,w,Y);}
  if(!tall&&x>w*.55){
    const market=setting(card.id).name==='fair';
    const fade=ctx.createRadialGradient(w*.286,h*.47,0,w*.29,h*.44,w*.362);
    fade.addColorStop(0,deep+(market?'d6':'af'));
    fade.addColorStop(.52,deep+(market?'ac':'70'));fade.addColorStop(1,deep+'00');
    ctx.fillStyle=fade;ctx.fillRect(0,0,w,h);
  }
  const veil=ctx.createRadialGradient(x,y,0,x,y,size*.65);
  veil.addColorStop(0,deep+(chosen?'8a':'61'));veil.addColorStop(.48,deep+'42');veil.addColorStop(1,deep+'00');
  ctx.fillStyle=veil;ctx.fillRect(0,0,w,h);
  if(chosen){
    const tint=ctx.createRadialGradient(x,y,.01*size,x,y,size*.67);
    tint.addColorStop(0,light+'a0');tint.addColorStop(.53,mid+'75');tint.addColorStop(1,mid+'00');
    ctx.fillStyle=tint;ctx.fillRect(0,0,w,h);
  }
  ctx.restore();
}
