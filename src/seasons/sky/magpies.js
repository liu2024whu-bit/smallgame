import {wingFrame} from './plates.js';
import {rise} from '../../christmas/growth.js';
import {seed} from '../gallery/pigment.js';

const {min,sin,cos}=Math;
export function magpies(ctx,{X,Y,S,inks,star,light,grows,sound,showAt,open,clock,twist},bird,atlas){
  const ca=cos(twist),sa=sin(twist);
  // The last eleven thousandths close around a shared, stationary star.
  const starReach=f=>.011*ca+(1-f)*(.196*ca+.087*sa);
  // Draw the far bird first. The two paths are staggered in depth.
  const first=.081*ca-.198*sa>0?-1:1;
  for(const k of [first,-first]){
    const a=.68*clock+k*1.36;
    const flight=.198+.045*cos(a)-.104*open;
    const z=.081*k+.017*cos(a);
    const depth=z*ca-k*flight*sa;
    const scale=1/(1-.58*depth);
    const side=(k*flight*ca+z*sa)*scale;
    const bx=X+S*side,by=Y+S*(-.239+.036*sin(a*1.68)+.026*k+.025*open+.099*depth);
    // Tuck the wing as a bird turns. Its nose can change sides without
    // a sudden mirror flip in the middle of the frame.
    const facing=(side<0?1:-1)*Math.max(.28,Math.abs(side)/Math.hypot(.028,side));
    const span=S*scale*(k<0?.169:.148);
    const wing=clock*5.23+k*1.83+open*.61;

    light(inks[k<0?0:3][1],bx,by,span*1.4,.4*grows);
    if(bird||atlas?.naturalWidth){
      ctx.save();ctx.translate(bx,by+.025*span*sin(wing));ctx.rotate(-facing*.16-.119*sin(a));
      ctx.scale(facing,1);ctx.globalCompositeOperation='source-over';
      ctx.globalAlpha=grows*min(1,1+.88*depth);
      if(bird){
        const [sx,sy,w,h,cx,cy]=wingFrame(wing);
        const unit=span/w;
        ctx.drawImage(bird,sx,sy,w,h,(.26*w-cx)*unit,-cy*unit,w*unit,h*unit);
      }else{
        ctx.drawImage(atlas,1,625,206,206,-span/2,-span/2,span,span);
      }
      ctx.restore();
    }
    const x=X+(k*starReach(open)+.011*sin(clock))*S,y=Y+(-.366+sin(clock+k*(1-open))*.011-.018*open)*S;
    if(open)for(let i=0;i<75;i++){
      const l=i/75,f=rise((showAt-l*.54)/.89)*(1-rise((showAt-2.49-l*.25)/1.21));
      const dx=k*starReach(f)+.011*sin(clock-l*.42)+.019*l*cos(clock*3+i);
      const dy=-.366+sin(clock+k*(1-f)-l*.3)*.011-.018*f+.051*l*seed(i+90);
      light(inks[k<0?0:3][0],X+S*dx,Y+S*dy,S*(.005+.008*seed(i)),open*(1-l)*.67);
    }
    star(x,y,(65+11*cos(clock*2+k)+21*sound)*S/650*(1-k*sa*.13*(1-open)),grows,k<0?0:3);
  }
  // Light falls only once the two stars touch, and lands under the bridge.
  const meet=rise((showAt-.65)/.32)*(1-rise((showAt-1.23)/1.23));
  if(meet>0)star(X+.011*S*sin(clock),Y+(-.384+.011*sin(clock))*S,S*.151,meet);
  star(X,Y-S*.138,S*.092,open*.66);
}
