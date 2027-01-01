import {rise} from '../../christmas/growth.js';
import {TAU} from './grains.js';
const {sin,cos,abs,hypot,atan2,min,max}=Math;

const paths={
  banks:['qixi'],
  sail:['newyear','journey','labour'],
  race:['dragon-boat','hello','fathers-day'],
  silk:['lantern','solstice','start-summer'],
  fold:['reading','graduation','ordinary','dragon-head'],
  moon:['mid-autumn','goodnight','little-year','start-winter'],
  spin:['may20','youth','exam','childrens-day','minor-heat'],
  shoot:['white-dew','start-autumn','arbor','autumn','national','meeting'],
  bough:['qingming'],
  plum:['start-spring'],
  ember:['birthday','christmas-eve','halloween'],
  steam:['laba','eve','thanks','winter-solstice'],
  flower:['valentine','mothers-day','teachers-day','womens-day','equinox','chongyang'],
  frost:['heavy-snow']
};
const routes=new Map(Object.entries(paths).flatMap(([name,ids])=>ids.map(id=>[id,name])));
export const arrival=id=>routes.get(id);

// Schedule by the unposed grain. A swaying lantern, a rotating blade or a
// hand turning the scene must never wind the same spark backwards.
export function sequence(kind,x,y,z=0){
  switch(kind){
    case 'banks':return 1-2.21*abs(x)-.17*y;
    case 'sail':return .23+.48*(x+.34)-1.15*y;
    case 'race':return .48+1.03*x-.23*y;
    case 'silk':return .5+1.06*y+.047*sin(13*x+6*y)+.15*z;
    case 'fold':return 2*abs(x)+.32*(y+.129);
    case 'moon':return .46+(x+.08)*.93-.65*y+.21*hypot(x,y);
    case 'spin':return 1.66*hypot(x,y)+.26*(.5+atan2(y,x)/TAU);
    case 'shoot':return .414-y+.59*abs(x);
    case 'bough':return .41+.87*x-.49*y;
    case 'plum':return .48-.84*x-.77*y;
    case 'ember':return .43-1.14*y+.17*sin(10*x+3*z);
    case 'steam':return .32-.91*y+.75*abs(x);
    case 'flower':return .394-.95*y+.49*abs(x)+.29*z;
    case 'frost':return .48+1.19*y+.075*cos(13*x);
  }
}

export function arrive(out,kind,p,x,y,z,elapsed,entry,wind){
  const {angle:a,s:v}=p;
  const order=sequence(kind,p.x,p.y??y,p.z);
  const delay=.024+1.18*min(1,max(0,order))+.182*v;
  const g=rise((elapsed-delay)/(.721*entry)),s=1-g;
  out.amount=g;
  if(!s){out.x=x;out.y=y;out.z=z;return;}
  // A short, curved last flight keeps each lit section legible while the
  // next is still loose. Travel shrinks to zero with zero terminal speed.
  const theta=a+2.37*s,side=x<0?-1:1;
  const r=.041+.112*v;
  let dx=r*cos(theta),dy=r*sin(theta);
  switch(kind){
    case 'banks':dx+=side*.196;dy+=.09-.17*sin(g*Math.PI);break;
    case 'sail':dx-=.13*wind;dy+=.206-.44*y+.045*sin(8*x+5*g);break;
    case 'race':dx-=.238;dy+=.046*cos(8*x+4*g);break;
    case 'silk':dx+=.082*sin(6*y+4*s);dy-=.18+.22*y;break;
    case 'fold':dx-=.77*x;dy-=.093*sin(7*abs(x));break;
    case 'moon':dx+=.368*y-.079;dy-=.389*x+.064;break;
    case 'spin':dx+=.71*y-.44*x;dy-=.71*x+.44*y;break;
    case 'shoot':dx-=.51*x+.086*sin(4*s);dy+=.235;break;
    case 'bough':dx-=.16;dy+=.112*cos(6*x+4*s);break;
    case 'plum':dx+=.18;dy+=.134+.062*sin(7*x+5*s);break;
    case 'ember':dx+=.075*sin(7*y+4*s);dy+=.264;break;
    case 'steam':dx+=.077*sin(9*x+4*s);dy+=.147-.42*y;break;
    case 'flower':dx+=.48*y-.57*x;dy+=.146-.5*x-.36*y;break;
    case 'frost':dx+=wind*.103*sin(4*s+3*x);dy-=.254;break;
  }
  out.x=x+s*dx;out.y=y+s*dy;out.z=z+s*(.135*sin(theta+a)+(kind==='fold'?abs(x)*.51:0));
}
