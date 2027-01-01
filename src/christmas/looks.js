import { festivals } from './stationery.js';

// One arrangement per light palette. A single change can be made without
// replacing the rest of the scene, including the weather and rotation.
// Neutral values keep old scenes intact.
const LIGHTING={glow:0,rhythm:0,fireflies:0,wind:0,trail:0,spark:0,garland:0,fall:0};
export const LOOKS = [
  {name:'松林暖灯', palette:0, shape:0, ornament:5, topper:0, scene:0, sky:0, snow:1, speed:1},
  {name:'蓝冰初月', palette:1, shape:1, ornament:1, topper:1, scene:2, sky:2, snow:2, speed:1},
  {name:'玫瑰糖霜', palette:2, shape:2, ornament:2, topper:3, scene:1, sky:2, snow:1, speed:1,
    trail:2, spark:2, garland:1, fall:2},
  {name:'紫藤星河', palette:3, shape:4, ornament:1, topper:1, scene:2, sky:4, snow:0, speed:1, rhythm:4, garland:1},
  {name:'冬青红果', palette:4, shape:0, ornament:3, topper:0, scene:1, sky:3, snow:1, speed:1},
  {name:'鎏金舞曲', palette:5, shape:3, ornament:0, topper:0, scene:0, sky:2, snow:0, speed:2,
    trail:2, spark:3, garland:2, fireflies:1},
  {name:'彩糖礼花', palette:6, shape:2, ornament:0, topper:3, scene:2, sky:3, snow:1, speed:1},
  {name:'薄荷极光', palette:7, shape:1, ornament:1, topper:2, scene:1, sky:1, snow:1, speed:1,
    trail:1, spark:1, garland:3, fall:1},
  {name:'灯火人间', palette:8, shape:0, ornament:3, topper:1, scene:0, sky:5, snow:1, speed:1,
    rhythm:2, trail:2, spark:3, garland:2},
].map(preset=>({...LIGHTING,...preset}));

// A shared view is a preview. The saved scene belongs to the visitor.
export const newYearLook={...LOOKS[5],scene:2,sky:3,shape:4,snow:1,speed:1,
  ornament:1,rhythm:2,topper:0,glow:0,fireflies:0,trail:1,spark:1};
export const CLOCK=5,LAMP=6;
export const clockLook={...newYearLook,shape:CLOCK};
export const springLook={...LOOKS[8],shape:LAMP,scene:3,fall:2,snow:1,fireflies:1};
const newSkies={
  newyear:[['零点金雨',clockLook],['银河来客',{...clockLook,sky:4,palette:1,snow:0,garland:3,rhythm:4}],
    ['流星许愿',{...clockLook,scene:1,sky:2,palette:3,trail:1,garland:1}],
    ['冰湖极光',{...clockLook,sky:1,palette:7,trail:2,garland:3,snow:0,rhythm:1}],
    ['林间落雪',{...clockLook,scene:1,sky:0,palette:1,trail:0,fall:1,glow:1,snow:2,rhythm:4}],
    ['十里烟花',{...clockLook,scene:0,palette:6,garland:2,glow:2,wind:2,trail:2,rhythm:0,snow:0}],
    ['雪夜微光',{...clockLook,sky:0,scene:0,palette:2,glow:1,spark:3,wind:1,rhythm:1,trail:1}],
    ['北斗指时',{...clockLook,sky:4,scene:1,palette:3,trail:2,ornament:1,snow:0,spark:1,rhythm:2}],
    ['林间天灯',{...clockLook,sky:5,scene:1,palette:8,fireflies:1,glow:2,snow:0,garland:2,trail:1}]],
  spring:[['万家灯火',springLook],['梅花映雪',{...springLook,sky:3,palette:4,scene:1,fireflies:0,fall:1,trail:1}],
    ['一河星光',{...springLook,sky:4,palette:5,snow:0,garland:1,trail:0}],
    ['灯下初雪',{...springLook,sky:0,scene:0,palette:1,wind:1,fall:1,snow:2,trail:0,garland:3,rhythm:1,fireflies:0}],
    ['花雨迎春',{...springLook,sky:2,palette:2,wind:2,fall:2,snow:2,trail:1,garland:1,rhythm:4,fireflies:0}],
    ['金灯照水',{...springLook,palette:5,sky:5,snow:0,trail:1,glow:2,fireflies:2,garland:2,rhythm:3}],
    ['烟花入巷',{...springLook,sky:3,palette:6,glow:2,snow:0,rhythm:2,trail:2,garland:1}],
    ['杏花春风',{...springLook,sky:0,palette:2,glow:1,wind:2,rhythm:1,trail:2,spark:2,garland:2}],
    ['月白风清',{...springLook,sky:4,scene:2,palette:1,glow:1,wind:1,trail:1,fireflies:0,snow:0,spark:1,garland:3}]],
};
export function festivalPreset(season,look){
  return newSkies[season]?.find(([,p])=>sameLook(p,look))?.[0];
}
export function lookAlbum(season,custom){
  const entries=season==='christmas'?LOOKS.map(look=>[look.name,look]):newSkies[season].slice();
  if(custom&&!entries.some(([,look])=>sameLook(look,custom))){
    entries.push([season==='spring'?'我的花灯':season==='newyear'?'我的星光钟':'我的雪夜',custom]);
  }
  return entries;
}
export function festivalChoice(season,look,custom,delta){
  const entries=lookAlbum(season,custom);
  const at=entries.findIndex(([,item])=>sameLook(look,item));
  return entries[(at+delta+entries.length)%entries.length][1];
}
// The response only carries a season and the type of stationery. No names,
// text, photo identifiers or other data from the received letter travel back.
export const fireworkRoute=hash=>hash==='#send-fireworks'||hash?.startsWith('#send-fireworks/')===true;
export const yearRoute=hash=>hash==='#newyear'||hash===festivals.newyear.route||hash===festivals.newyear.card||fireworkRoute(hash);
export function festivalRoute(hash){
  if(hash==='#spring'||hash===festivals.spring.route||hash===festivals.spring.card)return 'spring';
  return yearRoute(hash)?'newyear':'christmas';
}
export function writingRoute(hash){
  const topic=festivals[festivalRoute(hash)];
  if(hash===topic.route)return 'letter';
  if(hash===topic.card)return 'card';
  if(fireworkRoute(hash))return 'sparks';
  return null;
}
export const sameLook=(a,b)=>Object.keys(OPTIONS).every(key=>a?.[key]===b?.[key]);
export function invitationLook(hash){
  const palette=hash==='#fireworks'?6:hash==='#lanterns'?8:null;
  return palette===null?null:restoreLook(LOOKS[palette]);
}

// Warm highlights remain legible even on the glacial and aurora backgrounds.
export const INKS=['#ffe3a4','#c3eaff','#ffd2d9','#ead5ff','#ffcea3','#ffe1a2','#ffdfa4','#bcf8ef','#ffd29c'];

export const OPTIONS = {
  shape:['树形','雪松','塔松','圆杉','缎带','星尘','星光钟','小羊灯'],
  palette:['灯色','松绿','冰蓝','玫瑰','藤紫','绯红','香槟','彩虹','薄荷','杏橙'],
  ornament:['挂饰','金球','雪花','绸结','铃铛','留空','混搭'],
  topper:['树顶','星星','弯月','冰晶','爱心'],
  scene:['远景','小木屋','白桦林','冰湖边','水乡'],
  sky:['夜空','星夜','极光','流星','烟花','银河','放灯'],
  snow:['落雪','雪停','细雪','大雪'],
  speed:['转速','手动','慢转','快转'],
  glow:['亮度','暖灯','微光','璀璨'],
  rhythm:['灯串','星闪','呼吸','追光','常亮','涟漪'],
  fireflies:['流萤','不见','几点','成群'],
  wind:['风向','轻摇','向左','向右'],
  trail:['星轨','轻绕','双旋','潮汐','隐去'],
  spark:['光屑','星点','冰晶','花瓣','散景'],
  garland:['灯饰','随树','珍珠','琥珀','银蓝'],
  fall:['飘落','细绒','霜花','花雨','柔光'],
};
export const SCENES=['cottage','birch','shore','river'].map(id=>'assets/scenes/christmas-'+id+'.webp');

// Scene numbers are part of existing letters. The clock and the spring lamp
// have a dedicated view on their home shore only.
export function landscapeFor(look){
  if(look.shape===CLOCK&&look.scene===2)return 'assets/seasons/dusk-observatory.webp';
  if(look.shape===LAMP&&look.scene===3)return 'assets/seasons/dusk-firelight.webp';
  return SCENES[look.scene];
}

export function restoreLook(data){
  const look={};
  for(const [key,items] of Object.entries(OPTIONS)){
    const n=data?.[key];
    look[key]=Number.isInteger(n)&&n>=0&&n<items.length-1?n:LOOKS[0][key];
  }
  return look;
}

export function isPreset(look){
  const preset=LOOKS[look.palette];
  return Object.keys(OPTIONS).every(key=>look[key]===preset[key]);
}

// Earlier presets were saved as plain options. Only migrate the exact
// former defaults, never a user's own arrangement that happens to match.
export function restoreAtelier(saved){
  const current=restoreLook(saved?.current);
  const mine=restoreLook(saved?.custom);
  const custom=isPreset(mine)?null:mine;
  const same=look=>Object.keys(OPTIONS).every(key=>look?.[key]===current[key]);
  if(!saved?.edition&&saved?.current&&!same(custom)){
    const old=[{...LOOKS[0],ornament:0},{...LOOKS[3],shape:3}];
    if(old.some(same))return {current:restoreLook(LOOKS[current.palette]),custom};
  }
  return {current,custom};
}

export function nextLook(current,custom,delta,year=false){
  const choices=LOOKS.slice();
  if(year)choices.push(newYearLook);
  if(custom&&!sameLook(choices.at(-1),custom))choices.push(custom);
  const index=choices.findIndex(item=>sameLook(item,current));
  return choices[(index+delta+choices.length)%choices.length];
}
