// The public invitations and their matching guide examples share these texts.
export const winterLetters=[
  {greeting:'圣诞快乐',note:'有时候想想，挺神奇的。\n刚认识那会儿，哪会想到，这么多年以后，我有点什么事，还是想第一个跟你讲。\n能相识这么久，很开心。\n圣诞快乐呀。'},
  {year:true,greeting:'新年快乐',edition:'Happy New Year',note:'希望你在 2027 年，有好多忍不住想讲给别人听的好消息。\n至于找谁讲嘛，我先排个队。\n元旦快乐呀。'},
];

// IDs are also used by links already in circulation. Add new choices at the end.
export const HEADINGS=[
  ['圣诞快乐','Merry Christmas'],
  ['平安喜乐','Christmas Night'],
  ['冬日来信','Winter Wishes'],
  ['新年快乐','Warm Wishes'],
  ['新年快乐','Happy New Year'],
  ['元旦快乐','Happy New Year'],
];
export const yearTitle=4;
export const yearCard=fields=>fields.heading===yearTitle||fields.heading===yearTitle+1;
export const TINTS=['','#ffe0a2','#b7ecff','#ffcbd4'];
export const ALBUMS=[
  [],
  ['entry','desk','window'],
  ['christmas-shore','christmas-birch','christmas-cottage'],
  ['birthday-chocolate-table','party-preparation-table','birthday'],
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
