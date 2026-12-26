import {occasion} from './catalog.js';
import {motions} from './scenes.js';
import {gesture} from './opening.js';

export const papers=[
  {id:'vellum',name:'棉纸',ink:'#344f46',accent:'#965c38',page:'#fff5df'},
  {id:'indigo',name:'星夜',ink:'#ffefd3',accent:'#ffce87',page:'#0e263c'},
  {id:'blossom',name:'花笺',ink:'#693931',accent:'#914934',page:'#ffe8da'},
];
const night=new Set(['qixi','mid-autumn','newyear','year-end','christmas','christmas-eve','halloween']);
const floral=new Set(['valentine','womens-day','mothers-day','equinox','may20','birthday']);
export function fresh(item,warmer=false){
  const paper=night.has(item.id)?'indigo':floral.has(item.id)?'blossom':'vellum';
  return {id:item.id,paper,title:item.title,to:'',note:warmer&&item.alternative||item.text,from:'',play:!!gesture(item),motion:'live',prints:[]};
}

// Version and field order belong to a printed edition, never to a menu index.
// Only the checked tuple goes into a link, never a path, file, or other draft.
const fail=()=>{throw Error('这张贺卡没收全，能再打开一次原链接吗？');};
const bounded=(v,n)=>typeof v==='string'&&v.length<=n;
function unpack(data){
  if(!Array.isArray(data)||![7,8].includes(data.length))fail();
  const [id,paper,title,to,note,from,play,motion='live']=data;
  if(!occasion(id)||!papers.some(p=>p.id===paper)||!bounded(title,16)||!bounded(to,12)||
    !bounded(note,180)||!bounded(from,12)||typeof play!=='boolean'||!motions.includes(motion))fail();
  return {id,paper,title,to,note,from,play,motion,prints:[]};
}
export function encodeLetter({id,paper,title,to,note,from,play,motion='live'}){
  const tuple=[id,paper,title,to,note,from,play];
  if(motion!=='live')tuple.push(motion);
  unpack(tuple);
  const bytes=new TextEncoder().encode(JSON.stringify(tuple));
  if(bytes.length>1500)throw Error('这张卡太长，先存成图片吧。');
  return (tuple.length===7?'#s1.':'#s2.')+btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
export function decodeLetter(hash){
  if(!/^#s[12]\.[A-Za-z0-9_-]{20,2000}$/.test(hash))fail();
  const bytes=Uint8Array.from(atob(hash.slice(4).replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
  const tuple=JSON.parse(new TextDecoder('utf8',{fatal:true}).decode(bytes));
  if(tuple?.length!==(hash[2]==='1'?7:8))fail();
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
