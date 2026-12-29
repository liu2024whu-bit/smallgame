import {rise} from '../../christmas/growth.js';

// A short tap still plays the scene. A sustained touch sends a wave across
// the volume, with the far edge lifting a little later than the near edge.
export const holdTime=.32;
export function loosen(out,press,x,y,z,a,seed,t){
  if(!press)return 0;
  const u=x-press.x,v=y-press.y;
  const delay=.77*Math.sqrt(u*u+v*v+z*z*.24);
  const end=press.end??t;
  const age=end-press.time-holdTime;
  const lift=rise((age-delay)/.69);
  if(!lift)return 0;
  const fall=rise((t-end-delay*.37)/.94);
  const f=lift*(1-fall);
  if(!f)return 0;
  const theta=a+1.93*f+.86*(t-press.time);
  const r=f*(.023+.175*seed*seed);
  out.x=x*(1-.18*f)+r*Math.cos(theta);
  out.y=y*(1-.18*f)+r*Math.sin(theta)-.046*f;
  out.z=z*(1-.4*f)+r*Math.sin(theta*.78);
  return f;
}

export function casting(id,p){
  // A pulse follows the physical direction of the work — the arch, a
  // helicoidal lampshade, the rib of each leaf or the fold of a page.
  const {x,y,z,phase}=p;
  switch(id){
    case 'qixi':return .45-Math.abs(x)+.16*(y+.24);
    case 'valentine':case 'mothers-day':return y>.04?.38-y:.39+.51*phase;
    case 'mid-autumn':case 'goodnight':case 'may20':case 'little-year':
    case 'youth':case 'start-winter':return .5+Math.atan2(y,x)/6.283185;
    case 'lantern':case 'solstice':case 'start-summer':case 'halloween':
    case 'birthday':return .48+y*.67+Math.atan2(z,x)*.052;
    case 'reading':case 'graduation':case 'ordinary':return Math.abs(x)*1.61+.26*(y+.4);
    case 'fathers-day':case 'newyear':case 'journey':case 'labour':
    case 'dragon-boat':case 'hello':return .49+x+.12*z;
    case 'qingming':case 'white-dew':case 'start-autumn':return .42+y+.12*x;
    default:return .447-y+.066*phase;
  }
}
