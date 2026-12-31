import {designString,decodeDesign,fields} from './studio/design.js';
import {strokes} from './studio/signature.js';
import {decodeTiny} from './mail/tiny.js';
import {lightVerse} from './sky/verses.js';
import {occasion} from './catalog.js';
import {motions} from './scenes.js';
import {midnight,validScore} from './gallery/score.js';

export const papers=[
  {id:'vellum',name:'棉纸',ink:'#344f46',accent:'#965c38',page:'#fff5df'},
  {id:'indigo',name:'星夜',ink:'#ffefd3',accent:'#ffce87',page:'#0e263c'},
  {id:'blossom',name:'花笺',ink:'#693931',accent:'#914934',page:'#ffe8da'},
];
export function fresh(item,warmer=false){
  const paper=item.paper;
  return {id:item.id,paper,title:lightVerse(item).title,to:'',note:warmer&&item.alternative||item.text,from:'',play:false,motion:'live',prints:[]};
}

// Version and field order belong to a printed edition, never to a menu index.
// Only the checked tuple goes into a link, never a path, file, or other draft.
const fail=()=>{throw Error('这张贺卡没收全，能再打开一次原链接吗？');};
const bounded=(v,n)=>typeof v==='string'&&v.length<=n;
function poses(values,n){
  return Array.isArray(values)&&values.length>=1&&values.length<=6&&values.every(point=>
    Array.isArray(point)&&point.length===n&&point.every((x,i)=>Number.isInteger(x)&&x>=0&&x<=(i===2?2:1000)));
}
function details(card){
  const d=card.design;
  if(d&&!Object.keys(fields).every(k=>Number.isInteger(d[k])&&d[k]>=0&&d[k]<fields[k].length-1))fail();
  return [d?designString(d):'',card.face??0,card.tune??0,card.cover??'',card.lights??'',
    card.sketch??'',card.mounts??null,card.pins??null,card.firstPhoto??false,...(card.salvo===undefined?[]:[card.salvo])];
}
function extra(options,id){
  if(!Array.isArray(options)||![9,10].includes(options.length))fail();
  const [design,face,tune,cover,lights,sketch,mounts,pins,firstPhoto,salvo]=options;
  // Older January cards used the midnight scene. Their existing links stay readable.
  if(options.length===10&&(!(midnight(id)||id==='newyear')||!validScore(salvo)))fail();
  if(![0,1,2].includes(face)||![0,1,2,3].includes(tune)||!bounded(cover,24)||!bounded(lights,7)||
    typeof sketch!=='string'||typeof firstPhoto!=='boolean'||typeof design!=='string')fail();
  if(mounts!==null&&!poses(mounts,3)||pins!==null&&!poses(pins,2)||mounts&&pins&&mounts.length!==pins.length)fail();
  const look=decodeDesign(design);
  if(design&&!look||sketch&&(!strokes(sketch)||lights))fail();
  return Object.fromEntries(Object.entries({design:look,face,tune,cover,lights,sketch,mounts,pins,firstPhoto,salvo}).filter(([,v])=>v));
}
function unpack(data){
  if(!Array.isArray(data)||![7,8,9].includes(data.length))fail();
  const [id,paper,title,to,note,from,play,motion='live']=data;
  if(!occasion(id)||!papers.some(p=>p.id===paper)||!bounded(title,16)||!bounded(to,12)||
    !bounded(note,180)||!bounded(from,12)||typeof play!=='boolean'||!motions.includes(motion))fail();
  return {id,paper,title,to,note,from,play,motion,prints:[],...data.length===9?extra(data[8],id):{}};
}
export function encodeLetter(card){
  const {id,paper,title,to,note,from,play,motion='live'}=card;
  const tuple=[id,paper,title,to,note,from,play];
  const options=details(card);
  if(options.length>9||options.some(Boolean))tuple.push(motion,options);
  else if(motion!=='live')tuple.push(motion);
  unpack(tuple);
  const bytes=new TextEncoder().encode(JSON.stringify(tuple));
  if(bytes.length>1850)throw Error('这张卡太长，先存成图片吧。');
  return ('#s'+(tuple.length-6)+'.')+btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
export function decodeLetter(hash){
  if(typeof hash!=='string')fail();
  if(hash.startsWith('#s4.'))return decodeTiny(hash,decodeLetter);
  if(!/^#s[123]\.[A-Za-z0-9_-]{20,2467}$/.test(hash)||hash[2]!=='3'&&hash.length>2004)fail();
  const bytes=Uint8Array.from(atob(hash.slice(4).replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
  const tuple=JSON.parse(new TextDecoder('utf8',{fatal:true}).decode(bytes));
  if(tuple?.length!==6+Number(hash[2]))fail();
  return unpack(tuple);
}
export const isParcel=hash=>/^#[dwm][a-z0-9]{7}\./.test(hash);
export function linkTo(hash,base){
  const url=new URL('seasons.html',base);
  const v=new URL(import.meta.url).searchParams.get('v');
  if(/^\d+$/.test(v))url.searchParams.set('v',v);
  url.hash=hash;
  return url.href;
}
