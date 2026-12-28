import {seed,fade,limit,tau} from './pigment.js';
import {figures} from './procession-figures.js';
import {nightView} from './palette.js';

// Two overlapping swarms. Each grain keeps its place in a figure, its own
// launch delay, height and colour, regardless of the display's frame rate.
// Low-discrepancy phase means the small canvas uses the same first 90 seeds.
const {sin,cos,PI}=Math;
const ease=u=>u*u*(3-2*u);
const particles=Array.from({length:180},(_,slot)=>{
  // Sample two earlier instants of an occasional lead grain. Its wake
  // therefore follows the very same bend even when the film skips frames.
  const lag=slot%15<3?slot%15:0,i=slot-lag;
  return {q:(.5+i*.61803398875)%1,lag,
    a:seed(i+239),b:seed(i+433),c:seed(i+683),z:seed(i+978)};
});
const duration=3.9;
export function procession(p,scene,t,beat){
  if(!(beat>0&&beat<duration)||!Object.hasOwn(figures,scene.id))return;
  const u=beat/duration,n=p.small?90:180;
  const sunlight=!nightView(scene.view)&&scene.view!=='rain'&&p.look?.glow!==0;
  const [palette,...parts]=figures[scene.id];
  const wind=p.look?.wind===1?-1:p.look?.wind===2?1:0;
  for(let k=0;k<parts.length;k++){
    const [start,x0,y0,form,x1,y1,lift,fall]=parts[k];
    const inks=Array.isArray(palette[k])?palette[k]:palette;
    const phase=(u-start)/.84;
    if(phase<=0||phase>=1)continue;
    for(let i=0;i<n;i++){
      const {q,a,b,c,z,lag}=particles[i];
      const frame=phase-.008*lag,time=t-.008*lag*duration*.84;
      const life=(frame-.152*a-.068*q)/.764;
      if(life<=0||life>=1)continue;
      const [mx,my,aspect=1]=form(q,a,b,c,frame);
      const into=1-ease(limit(life/.414)),out=ease(limit((life-.586)/.414));
      const core=1-into-out;
      const air=sin(PI*(into+out));
      // Variations in lift keep the travel curved and the leading edge soft.
      const dx=(x0-mx)*into+(x1-mx)*out;
      const dy=(y0-my)*into+(y1-my)*out;
      const x=mx+dx+air*((b-.5)*.081+wind*.017)+core*.003*sin(time*2+9*a);
      const y=my+dy+air*((z-.45)*.072-(into?lift:fall))+core*.004*cos(time*2.4+9*b);
      if(x<=0||x>=1||y<=0||y>=1)continue;
      const sparkle=(.5+.5*sin(time*(3.5+2*z)+tau*c))**3;
      const edge=limit(38*Math.min(x,y,1-x,1-y));
      const alpha=edge*fade(life)*(.34+.66*core)*(.55+.19*b+.26*sparkle)*(1-.22*lag);
      const ink=inks[((i-lag)*7+k)%inks.length];
      const size=(p.small?1.26:1)*(5+9*z*z+7*sparkle)*(1-.21*lag);
      if(i%60===0&&aspect>.6)p.star(ink,x,y,22+15*sparkle,alpha);
      else{
        const bright=sunlight&&aspect>.48&&!lag&&i%4!==2;
        p.point(ink,x,y,bright?size*(1+.28*core):size,alpha,aspect+(1-aspect)*(1-core),bright?2:0);
      }
    }
  }
}
