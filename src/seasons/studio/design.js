import {sceneOf,views} from '../scenes.js';
import {palette,nightView} from '../gallery/palette.js';

// Order is part of the public format. Append fields rather than renumbering them.
export const groups=[
  ['画境',['view','sky','fall','density']],
  ['光色',['palette','glow','pulse','dust']],
  ['风与星',['flow','wind','speed','flies']],
  ['笔触',['spark','path','pendant','vignette']],
];
export const fields={
  view:['窗外','随画','书桌','雪松','花园','星湖','水巷','盛夏','烟雨','秋山','晚灯'],
  sky:['远处','原景','星河','流星','极光','礼花','天灯','霞光','双蝶','纸飞机','檐灯'],
  fall:['飘落','随季节','花瓣','细雪','桂花','银杏','枫叶','竹叶','星雨','细雨'],
  density:['疏密','停落','零星','纷飞'],
  palette:['灯色','原色','冰蓝','春桃','紫藤','翡翠','香槟','彩虹','朱砂','琥珀'],
  glow:['亮度','轻柔','如常','明亮'],
  pulse:['明暗','星闪','呼吸','逐亮','长明','涟漪'],
  dust:['星尘','隐去','疏朗','繁星'],
  flow:['光带','随画','双旋','潮汐','弧光','隐去'],
  wind:['风向','微风','往左','往右'],
  speed:['转速','手动','慢转','快转'],
  flies:['萤火','不见','三两','一群'],
  spark:['指尖','星光','花瓣','金箔','霜晶','彩光'],
  path:['轻点','随画','烟花','纸灯','蝴蝶','花雨','纸飞机'],
  pendant:['照片','夹在信里','挂在画里','两处都放'],
  vignette:['光线','自然','清晨','午后','薄暮','月下','烟青'],
};
const keys=Object.keys(fields);
export const colors=['#d09246','#83b1d0','#d9768e','#aa86c5','#5f9978','#deb474','#c8839d','#b64f3f','#d9773a'];
export const neutral=Object.freeze(Object.fromEntries(keys.map(k=>[k,['density','speed','glow','dust'].includes(k)?1:0])));
// The older palette addresses are kept for existing editions. Only the
// settings travel in a link. The visible chooser uses the painting's own studies.
export const themes=[
 ['画中原景',{}],
 ['风过花窗',{palette:2,fall:1,pulse:1,dust:0,vignette:1,spark:1,path:3}],
 ['月白星稀',{palette:1,sky:2,glow:0,pulse:3,density:0,speed:0,vignette:4,spark:3}],
 ['一川萤火',{palette:4,flies:2,density:0,pulse:1,dust:0,vignette:3,path:3}],
 ['暮色鎏金',{palette:5,sky:6,fall:3,pulse:2,spark:2,vignette:2}],
 ['纸灯渡河',{palette:8,sky:5,fall:0,density:0,speed:0,pulse:1,spark:2,path:2,vignette:3}],
 ['紫藤极光',{palette:3,sky:3,density:0,pulse:4,vignette:4,spark:4}],
 ['雪落无声',{palette:1,fall:2,flow:4,dust:0,density:2,spark:3,speed:0,vignette:1}],
 ['花火满天',{palette:6,sky:4,glow:2,dust:0,density:0,path:1,spark:4,vignette:3}],
 ['花间双蝶',{sky:7,fall:1,palette:4,dust:0,pulse:1,spark:1,path:3,vignette:2}],
 ['纸翼来信',{sky:8,density:0,palette:1,pulse:3,dust:0,path:5,vignette:1}],
 ['檐下红灯',{sky:9,density:0,palette:7,pulse:1,speed:0,spark:2,path:2,vignette:3}],
 ['竹窗听雨',{fall:8,palette:1,dust:0,flow:4,pulse:3,spark:3,vignette:5}],
];
export const defaults=card=>card.design??neutral;
export const background=card=>views[defaults(card).view-1]||sceneOf(card.id).view;
export const timeRate=card=>[.63,1,1.42][defaults(card).speed];
export const designString=d=>keys.map(k=>d[k]).join('');
export function decodeDesign(data){
  if(typeof data!=='string'||data.length!==keys.length)return null;
  const d={};
  for(const [i,key] of keys.entries()){
    if(!/^[0-9]$/.test(data[i])||Number(data[i])>=fields[key].length-1)return null;
    d[key]=Number(data[i]);
  }
  return d;
}
// Only the print determines these variations. Cache neither a draft nor its photo placement.
const layouts=new Map();
function settingsFor(id){
  if(layouts.has(id))return layouts.get(id);
  const {view,kind}=sceneOf(id),{wind,accent}=palette(id);
  const night=nightView(view),autumn=view==='autumn',winter=view==='pine';
  const settings=[
    null,
    ['orchard',{fall:accent===3?3:1,palette:accent===3?5:2}],
    [winter?'pine':'lake',{sky:kind==='moon'?1:2}],
    [winter?'lake':autumn||view==='rain'||night?'rain':'summer',{flies:kind==='wisp'?1:2}],
    ['autumn',{fall:autumn||accent===6?accent:3,palette:accent===5?8:5}],
    ['canal',{palette:view==='canal'?7:8}],
    [view==='canal'?'pine':'lake',{dust:night?2:1}],
    [view==='canal'?'canal':'pine',{vignette:night?0:1}],
    ['evening',{palette:view==='canal'?7:6}],
    [view==='orchard'?'summer':'orchard',{fall:autumn||accent===3?3:1,palette:night?3:4}],
    [view==='desk'||kind==='flight'?'desk':'summer',{palette:autumn?5:1}],
    [winter?'pine':'canal',{palette:night?7:8}],
    ['rain',{density:night||view==='desk'?2:1,palette:autumn?4:1}],
  ];
  const layoutsForPrint=settings.map(entry=>entry&&{view:views.indexOf(entry[0])+1,wind,...entry[1]});
  layouts.set(id,layoutsForPrint);
  return layoutsForPrint;
}
export function theme(card,n){
  const variation=n?settingsFor(card.id)[n]:null;
  return {...neutral,...themes[n][1],...variation,pendant:defaults(card).pendant};
}
export function themeFor(card){
  const selected=designString(defaults(card));
  return themes.findIndex((_,i)=>designString(theme(card,i))===selected);
}
const key=id=>'smallgame:seasons:design:1:'+id;
export function remember(card){
  try{localStorage.setItem(key(card.id),designString(defaults(card)));return true;}catch{return false;}
}
export function personal(id){
  try{return decodeDesign(localStorage.getItem(key(id)));}catch{return null;}
}
export const printedPhotos=card=>defaults(card).pendant!==1;
export const inPicture=card=>defaults(card).pendant!==0;

// Store only bounded lighting options for re-opening the same subject.
// A separate key protects an explicitly saved favourite from later edits.
const last=id=>'smallgame:seasons:window:1:'+id;
const modes=['live','ink','soft','still'];
export function storeLastLook(card){
  const motion=modes.indexOf(card.motion);
  if(motion<0)return;
  const data=designString({...defaults(card),pendant:0});
  if(!decodeDesign(data))return;
  try{
    const value=String(motion)+data;
    if(value==='0'+designString(neutral))localStorage.removeItem(last(card.id));
    else if(localStorage.getItem(last(card.id))!==value)localStorage.setItem(last(card.id),value);
  }catch{ /* A private tab can still share the current picture. */ }
}
export function lastLook(id){
  try{
    const record=localStorage.getItem(last(id));
    if(!record||!/^[0-3]/.test(record))return;
    const design=decodeDesign(record.slice(1));
    if(design&&!design.pendant)return {design,motion:modes[record[0]]};
  }catch{ /* Use the untouched original in a read-only tab. */ }
}
