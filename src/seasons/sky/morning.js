import {rise} from '../../christmas/growth.js';
import {swatch} from '../../christmas/sky-paper.js';
import {seed} from '../gallery/pigment.js';

const {sin,cos,min,max}=Math;
let dawn,disc;

// The sun belongs to the distant shore. Turning the ferry cannot spin the
// skyline. A second, slower wash of gold follows the first light on the water.
export function sunrise(elapsed,age,bank){
  const first=rise((elapsed-.24)/2.65);
  const lift=rise(age/1.84)*(1-rise((age-2.46)/1.42));
  const warmth=rise((age-.13)/1.91)*(1-rise((age-2.63)/1.55));
  const x=.239+.028*lift;
  const y=bank+.097-(bank+.237)*first-.083*lift;
  return {x,y,first,light:first*(.56+.44*warmth),sky:first*(.39+.61*lift)};
}

export function daybreak(cues,elapsed,yaw,glow){
  const {X,Y,S,place,clock,showAt,small,light,inks,look}=cues;
  const bank=place?(place.horizon-Y)/S:.118;
  const pose=sunrise(elapsed,showAt,bank);
  const x=X+S*(pose.x-.032*sin(yaw)),y=Y+S*pose.y;
  const line=Y+S*bank;
  const lit=pose.light*glow;
  const sun=look.palette?inks[0]:inks[7];
  dawn??=swatch([[0,'#ffcb74de'],[.2,'#ff9755ad'],[.49,'#ee724558'],[1,'#ce588000']]);
  disc??=swatch([[0,'#ffeab4ff'],[.46,'#ffcb7cf6'],[.78,'#fb9442ed'],[.88,'#fc6e3695'],[1,'#f9784400']]);
  light(look.palette?sun[1]:dawn,x,line-.132*S,1.51*S,lit,.67);
  light(sun[1],x,line,1.26*S,lit*.96,.119);
  light(inks[0][1],x,y,.814*S,pose.sky*glow);
  light(look.palette?sun[0]:disc,x,y,.228*S,lit*.73*rise((bank-pose.y)/.098));
  // Draw ripples before the hull, including while the boat rises on a wave.
  light(inks[0][1],x,line+.142*S,.236*S,lit*.49,1.73);
  const count=small?48:92;
  for(let i=0;i<count;i++){
    const depth=seed(i+118),span=.039+.108*depth;
    const phase=clock*(1.27+.57*depth)+i*2.399;
    const px=x+span*S*(seed(i+312)-.5+.11*sin(phase));
    const py=line+S*(.008+.39*depth**1.24+.003*cos(phase));
    const sparkle=.25+.75*sin(phase+.73)**4;
    const arrival=rise((pose.first-.087-.33*depth)*2.3);
    light((i%4?inks[0]:inks[1])[0],px,py,span*S*(.36+.89*seed(i)),
      (1-.48*depth)*sparkle*lit*arrival*1.49,.134);
  }
  return {x,y,edge:line,visible:min(1,max(0,(line-y)/(.113*S)))};
}
