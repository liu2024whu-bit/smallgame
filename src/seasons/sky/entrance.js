import {rise} from '../../christmas/growth.js';
import {TAU} from './grains.js';
import {motionOf} from '../reel/motion.js';
const {sin,cos,abs,hypot}=Math;

// The entrance has no per-frame allocations. Light follows the object's
// structure, from quayside to sail, branch to bud or wick to candle.
export function arrival(id){
  const type=motionOf(id);
  if(id==='qixi')return 'banks';
  if(['newyear','journey','labour','dragon-boat'].includes(id))return 'sail';
  if(['lantern','solstice','start-summer'].includes(id))return 'silk';
  if(['reading','graduation','ordinary','equinox','meeting','dragon-head'].includes(id))return 'fold';
  if(['mid-autumn','goodnight','little-year','may20','youth','exam','childrens-day','minor-heat','start-winter'].includes(id))return 'spin';
  if(['white-dew','qingming','start-autumn','arbor','autumn','national'].includes(id))return 'shoot';
  if(['birthday','hello','fathers-day'].includes(id))return 'ember';
  return type;
}
export function arrive(out,kind,p,x,y,z,elapsed,entry,wind){
  const {angle:a,s:v}=p;
  const order=kind==='banks'?.47-abs(p.x):kind==='silk'?y+.46:
    kind==='flower'||kind==='shoot'||kind==='ember'?.44-y:
    kind==='sail'?x+.46:kind==='fold'?abs(p.x)*1.35:kind==='frost'?y+.44:hypot(x,y);
  const delay=.085+v*.332+order*.727;
  const g=rise((elapsed-delay)/(.977*entry)),s=1-g;
  out.amount=g;
  if(!s){out.x=x;out.y=y;out.z=z;return;}
  const q=a+s*2.57;
  let u,w,d;
  switch(kind){
    case 'banks':
      u=Math.sign(p.x)*(.365+.114*v);w=.194+.072*sin(q);d=.3*sin(q);break;
    case 'silk':
      u=.074*sin(a+s*4)+.2*x;w=-.412+.128*cos(q);d=.158*sin(q);break;
    case 'sail':
      u=.46*(2*v-1);w=.216+.029*sin(7*u+g*5)+.016*cos(a);d=.26*sin(a);break;
    case 'shoot':
      u=.164*(.379-y)*sin(s*6)+.52*x+.054*cos(a);
      w=.337+.054*sin(a);d=.14*cos(q);break;
    case 'flower':{
      const r=.075+.226*s+.049*cos(a*5);
      u=r*sin(a+g*5);w=.194+.19*cos(a+g*5)+.075*v;d=.26*sin(q);break;
    }
    case 'fold':
      u=x*.06+.024*cos(q);w=.462*y+.22*sin(a);
      d=abs(x)*.68+.055*sin(a);break;
    case 'ember':
      u=(.17+.166*s)*cos(a+s*4)+.16*x;
      w=.331+.071*sin(a*3.1);d=.329*sin(a+s*4);break;
    case 'frost':
      u=.425*cos(a)+.053*sin(6*g)*wind;w=-.438+.123*v;d=.23*sin(q);break;
    case 'spin':{
      const theta=TAU*.46*s,r=1.11+.243*v;
      u=r*(x*cos(theta)-y*sin(theta));w=r*(y*cos(theta)+x*sin(theta));
      d=.17*sin(q);break;
    }
    default:
      u=.42*cos(q);w=.34*sin(q);d=.3*sin(q);
  }
  out.x=g*x+s*u;out.y=g*y+s*w;out.z=g*z+s*d;
}
