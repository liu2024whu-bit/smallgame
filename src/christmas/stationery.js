import {springEdition} from './spring-edition.js';

// The public invitations and their matching guide examples share these texts.
export const winterLetters=[
  {greeting:'圣诞快乐',note:'有时候想想，挺神奇的。\n刚认识那会儿，哪会想到，这么多年以后，我有点什么事，还是想第一个跟你讲。\n能相识这么久，很开心。\n圣诞快乐呀。'},
  {year:true,greeting:'新年快乐',edition:'2027 · 零点',note:'希望你在 2027 年，有好多忍不住想讲给别人听的好消息。\n至于找谁讲嘛，我先排个队。\n元旦快乐呀。'},
  {spring:true,greeting:'过年好',edition:'丁未 · 正月初一',note:'刚剥了个橘子，特别甜。\n本来想分你一半，写到这儿，只剩两瓣了。\n下次见面，给你挑个大的。\n羊年快乐呀。'},
];

// IDs are also used by links already in circulation. Add new choices at the end.
export const HEADINGS=[
  ['圣诞快乐','圣诞夜'],
  ['平安喜乐','圣诞夜'],
  ['冬日来信','雪夜 · 灯下'],
  ['新年快乐','冬日 · 灯下'],
  ['新年快乐','2027 · 零点'],
  ['元旦快乐','2027 · 一月一日'],
  ['过年好','丁未 · 正月初一'],
  ['羊年大吉','丁未 · 新春'],
  ['除夕快乐','丙午 · 除夕'],
];
export const yearTitle=4;
export const springTitle=6;
// Keep the published #2–#5 assignments frozen even when the catalogue grows.
const legacy=['christmas','christmas','christmas','christmas','newyear','newyear','spring','spring','spring'];
export const cardSeason=fields=>legacy[fields.heading??0];
export const yearCard=fields=>cardSeason(fields)==='newyear';
export const springCard=fields=>cardSeason(fields)==='spring';
export const festivals={
  christmas:{title:'圣诞',leaf:'christmas',caption:'圣诞夜',
    heading:0,example:0,lamp:'平安喜乐',route:'#write-bells',card:'#card-bells',cover:'轻点雪夜，拆开来信',subject:'圣诞树'},
  newyear:{title:'跨年',leaf:'year-end',caption:'跨年夜 · 2027',
    heading:yearTitle,example:1,lamp:'2027',route:'#write-newyear',card:'#card-newyear',cover:'一起倒数，等零点烟花',subject:'星光钟'},
  spring:{title:'新春',leaf:'spring',caption:springEdition.stem+springEdition.animal+'年 · 正月初一',
    heading:springTitle,example:2,lamp:springEdition.wishes[0],route:'#write-spring',card:'#card-spring',cover:'轻点花灯，看看新年心愿',subject:springEdition.subject},
};
export function replyRoute({fields,note}){
  const topic=festivals[cardSeason(fields)];
  return note===undefined?topic.card:topic.route;
}
export const wishes=springEdition.wishes;
export const TINTS=['','#ffe0a2','#b7ecff','#ffcbd4'];
export const ALBUMS=[
  [],
  ['entry','desk','window'],
  ['christmas-shore','christmas-birch','christmas-cottage'],
  ['birthday-chocolate-table','party-preparation-table','birthday'],
  ['lamb','plum','bridge'],
];

export const SIGNS=['文字','心愿','星芒','新月','雪花','小行星'];
const path=(fn,n=120)=>Array.from({length:n+1},(_,i)=>fn(i/n*Math.PI*2));
const polar=(x,y,r,a)=>[x+r*Math.cos(a),y+r*Math.sin(a)];
export function lightSign(id){
  switch(id){
    case 1:return [path(t=>[.5+.405*Math.sin(t)**3,.46-.025*(13*Math.cos(t)-5*Math.cos(t*2)-2*Math.cos(t*3)-Math.cos(4*t))])];
    case 2:return [path(t=>polar(.5,.54,.29+.126*Math.cos(5*t),t-Math.PI/2),10)];
    case 3:{
      const a=Math.acos(.122/.406);
      return [path(t=>polar(.5,.5,.406,a+t*(1-a/Math.PI))),
        path(t=>polar(.744,.5,.406,Math.PI+a-t*a/Math.PI))];
    }
    case 4:return Array.from({length:6},(_,i)=>{
      const a=i*Math.PI/3+Math.PI/6;
      const fork=polar(.5,.5,.254,a);
      return [[.5,.5],fork,polar(...fork,.135,a+.86),fork,polar(.5,.5,.414,a),fork,polar(...fork,.135,a-.86)];
    });
    case 5:return [path(t=>polar(.5,.5,.26,t)),path(t=>[.5+.447*Math.cos(t),.5-.14*Math.cos(t)+.087*Math.sin(t)]),[[.78,.2]],[[.17,.36]]];
    default:return null;
  }
}
