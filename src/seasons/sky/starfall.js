import {seed,fade} from '../gallery/pigment.js';
import {rise} from '../../christmas/growth.js';
import {meetingAt,waterAt} from './cues.js';

// The two paths leave a single point. Each falls behind the stonework,
// turns inward at the arch and reaches the same patch of water.
export function crossing(t,side,clock,bearing=0){
  const u=Math.min(1,Math.max(0,(t-meetingAt)/(waterAt-meetingAt)));
  const arc=Math.sin(Math.PI*u),sweep=Math.sin(Math.PI*1.53*u);
  const x=.011*Math.sin(clock)*(1-u)+side*arc*((.033+.307*sweep)*Math.cos(bearing)+.112*Math.sin(bearing));
  const y=-.384+.011*Math.sin(clock)*(1-u)+.623*u*u;
  return {x,y};
}

export function starfall({X,Y,S,showAt,clock,small,look,light,inks,star,sound,wind,twist=0},power){
  if(showAt<meetingAt||showAt>waterAt+1.36||look.flow===4||power<.014)return;
  const count=small?57:103;
  for(const side of [-1,1]){
    const hue=side*wind<0?0:3;
    for(let j=0;j<count;j++){
      const f=j/count,age=showAt-.76*f;
      if(age<meetingAt||age>=waterAt)continue;
      const {x,y}=crossing(age,side,clock,twist);
      const life=(age-meetingAt)/(waterAt-meetingAt);
      const jitter=(.003+.039*f)*Math.sin(Math.PI*life);
      const u=X+S*(x+jitter*(seed(71+j)*2-1));
      const v=Y+S*(y+jitter*Math.cos(j*5.13+showAt*3.16));
      const a=power*(1-f)*(.68+.32*seed(j))*(1-rise((age-waterAt+.16)/.16));
      if(j===0)star(u,v,S*.069,a*.88,hue);
      if(j%5===0)light(inks[hue][1],u,v,S*(.074+.061*sound),a*.46);
      light(inks[hue][0],u,v,S*(.005+.011*seed(j+414)),a);
    }
  }
  const impact=showAt-waterAt;
  if(impact<-.19)return;
  const a=rise((impact+.19)/.19)*(1-rise(impact/1.21))*power;
  star(X,Y+.239*S,S*.122,a);
  const n=small?26:43;
  for(let i=0;i<n;i++){
    const u=(impact-.27*seed(i))/.92;
    if(u<=0||u>=1)continue;
    const angle=i*2.4+twist,r=.225*Math.sqrt(u)*(.82+.18*seed(i+15));
    const x=X+r*S*Math.cos(angle),y=Y+S*(.239+.142*r*Math.sin(angle));
    light(inks[i%2?3:0][0],x,y,S*(.016+.041*seed(i)),fade(u)*power,.25);
  }
}
