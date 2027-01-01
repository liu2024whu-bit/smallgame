import {rise} from '../../christmas/growth.js';
import {glimmer} from '../../christmas/lustre.js';
import {swatch} from '../../christmas/sky-paper.js';
import {cycle} from '../gallery/pigment.js';
import {plateFor} from './plates.js';
import {meetingAt} from './cues.js';

const {abs,cos,sin,min,hypot,atan2}=Math;
const turn=(x,y)=>cycle(.25+atan2(y,x)/6.283185);

// Time along the painted surface. Coordinates are local to a moving part,
// so a turned page, a swaying stalk and a flipped wing keep their highlights.
export function gilding(id,cell,u,v){
  const x=u-.5,y=v-.5;
  if(plateFor(id)==='bloom'){
    if(cell===1)return 1-v;
    if(cell>=6)return hypot(x, v-(cell===7?.78:.57))*1.38;
    // Unfurl from the stamens, with the outer petals a little behind.
    return hypot(x,y)*1.56+.18*turn(x,y);
  }
  switch(id){
    case 'qixi':return 1-abs(2*x);
    case 'ordinary':return (cell?u:1-u)*.74+.26*v;
    case 'reading':return .84*abs(2*x)+.16*v;
    case 'graduation':return .6*u+.4*(1-v);
    case 'start-autumn':case 'white-dew':return .59*v+.41*(1-u);
    case 'qingming':case 'lantern':case 'solstice':case 'start-summer':return v;
    case 'newyear':case 'journey':case 'labour':case 'dragon-boat':
    case 'hello':case 'fathers-day':return .84*u+.16*(1-v);
    case 'minor-heat':case 'childrens-day':case 'may20':case 'little-year':
    case 'start-winter':case 'youth':return turn(x,y);
    case 'mid-autumn':case 'goodnight':return .77*turn(x,y)+.23*v;
    case 'laba':case 'winter-solstice':case 'eve':case 'thanks':
      return cell>=4?.56*u+.44*(1-v):.71*u+.29*v;
    case 'halloween':case 'birthday':return .61*v+.39*abs(2*x);
    case 'dragon-head':return .79*v+.21*abs(2*x);
    default:return 1-v;
  }
}

// Fold the existing cutout samples into loose patches of gold leaf once.
// The smaller budget takes the same leading flecks as the full painting.
const plans=new WeakMap();
export function flecks(id,cell,bank,rim){
  if(!plans.has(bank))plans.set(bank,new Map());
  const cache=plans.get(bank);
  if(cache.has(id))return cache.get(id);
  const reeds=id==='white-dew'||id==='start-autumn';
  const grains=[];
  for(const {u,v,ink,a,b} of bank){
    const along=min(1,gilding(id,cell,u,v));
    const patch=.5+.25*cos(17*u+13*v)+.25*sin(27*v-11*u);
    const shade=(rim?.93:.68)*(.48+.52*patch)*(1-.41*v);
    const strength=shade*(reeds?1-rise((v-.54)*3):1);
    if(!strength)continue;
    grains.push({u,v,ink,a,b,along,strength,rank:cycle(7*a+13*b)/(.47+patch)});
  }
  grains.sort((a,b)=>a.rank-b.rank);
  grains.length=min(grains.length,rim?105:123);
  cache.set(id,grains);
  return grains;
}

// On sunlit paper the ochre beneath a white fleck supplies the contrast.
// At night a larger pool of coloured light sits behind the same pinhole.
let gold,silver;
export function foil(ink){
  if(ink===3||ink===4)return silver??=swatch([[0,'#ffffff'],[.16,'#f3ffff'],[.26,'#c2f5ff'],[.43,'#326e88bd'],[1,'#44728600']]);
  return gold??=swatch([[0,'#ffffff'],[.16,'#fffbe6'],[.27,'#ffdf77'],[.43,'#ad622dbd'],[1,'#b5712800']]);
}
export function burnish(ctx,id,part,index,count,frame,pose,tools,banks,glow,gloss){
  const {S,day,look,age,time,small,ambientOnly}=pose;
  const {w,h,l,top}=frame;
  const {inks,light}=tools;
  const still=ambientOnly||look.pulse===3;
  const rate=still?3.6:time;
  const lag=index*.047,phase=rate*.181-lag;
  const head=cycle(phase)*1.53-.29;
  const echo=still||age<0?-1:id==='qixi'?age/meetingAt:(age-lag)*.73-.054;
  const scale=min(1,Math.sqrt(w*h)/S*1.9);
  const budget=(small?109:207)*scale/(count>1?Math.sqrt(count*.56):1);
  const size=S*(.013+.013*scale)*(small?1.1:1)*(day?1.24:1);
  const bloom=plateFor(id)==='bloom'&&part.cell<6;
  const balance=bloom?part.cell===1?.71:1.18:1;
  const gain=glow*(.67+.52*gloss)*(ambientOnly?.71:1)*(day?1.45:1)*balance;
  if(!day)ctx.globalCompositeOperation='lighter';
  for(let k=0;k<2;k++){
    const list=flecks(id,part.cell,banks[k],!k);
    const n=min(list.length,Math.ceil(budget*(k?.54:.46)));
    for(let i=0;i<n;i++){
      const {u,v,along,ink,a,b,strength}=list[i];
      // Quick leading edge, then a slower fall across neighbouring grains.
      const d=head-along,pass=rise(1-abs(d)*(d<0?12:4.6));
      const e=echo-along,touch=rise(1-abs(e)*(e<0?9:3.6));
      const flicker=cos(a*19+rate*(.87+b)+index*2.4);
      const q=flicker*flicker,flash=q*q*q*q;
      const strengthAt=gain*strength*(.35+.93*flash+.87*pass+1.56*touch);
      if(strengthAt<.08)continue;
      const tint=look.palette?0:ink===3?3:a<.6?0:1;
      const x=l+w*u,y=top+h*v;
      const r=size*(.35+.49*b*b+.28*flash+.34*touch);
      light(day?foil(tint):inks[tint][0],x,y,r,strengthAt);
      if(strengthAt>.25&&b>.61){
        const spark=rise((strengthAt-.25)*2.12);
        light(inks[tint][1],x,y,r*3.6,spark*(day?.18:.35));
        light(glimmer(),x,y,r*(1.9+.84*b),spark);
      }
    }
  }
}
