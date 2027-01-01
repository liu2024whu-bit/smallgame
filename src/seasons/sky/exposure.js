import {rings} from './cues.js';
import {swatch} from '../../christmas/sky-paper.js';
import {rise} from '../../christmas/growth.js';
import {motionOf} from '../reel/motion.js';
import {seed} from '../gallery/pigment.js';
import {glide,rebound} from './movement.js';
import {suspension} from './marionette.js';

const {sin,cos}=Math;
const shadows=new Map();
function shade(ink){
  if(!shadows.has(ink))shadows.set(ink,swatch([[0,ink+'dd'],[.42,ink+'c4'],[.73,ink+'58'],[1,ink+'00']]));
  return shadows.get(ink);
}

// Backlight belongs behind the watercolour, never on its face. Let the
// eye adjust to the candle, the moving sail or the bright side of a flower.
export function exposure(ctx,pose,deep,strength){
  const {X,Y,S,id,open,showAt:t,clock,light,inks,small,wind,look}=pose;
  if(!strength||t<0||t>=3.7)return;
  const kind=motionOf(id);
  let hue=0,x=0,y=0,width=.92,aspect=1,energy=.46,dusk=.43;
  if(kind==='tide'){
    y=.163;aspect=.32;width=1.28;hue=3;
    if(id==='mid-autumn'){x=-.066;y=-.019;aspect=.95;width=1.19;hue=0;}
    else if(id==='qixi'){
      const meet=rise((t-.49)/.57)*(1-rise((t-1.21)/1.08));
      light(inks[0][1],X,Y-S*.374,S*.565,meet*.81*strength,.83);
      y=.224;energy=.45*rise((t-.92)/1.31);
    }else if(id==='newyear')return; // The sun already lights the whole river.
    else if(id==='white-dew'||id==='qingming'){
      y=.231;energy=.63*rise((t-.78)/.56)*(1-rise((t-1.58)/1.67));aspect=.17;
    }
  }else if(kind==='flower'){
    hue=id==='chongyang'||id==='teachers-day'?0:id==='ordinary'?3:6;
    y=id==='reading'||id==='equinox'?.053:-.122;
    x=wind*(rise(t/2.58)-.5)*.25;
    width=1.048;aspect=.84;
  }else if(kind==='ember'){
    hue=7;width=1.16;
    if(id==='christmas-eve'){x=-.06;y=-.23;width=.73;energy=.68;}
    else if(id==='little-year'||id==='lantern'||id==='halloween'){
      const swing=suspension(id,clock,open);
      x=swing?-.374*sin(swing.angle):0;
      y=-.034;energy=.82;dusk=.68;
    }else{y=.094;aspect=.64;energy=.4;}
  }else if(kind==='frost'){
    hue=3;y=-.14;width=1.22;energy=.52;
  }else if(kind==='breeze'){
    const plane=id==='graduation'?glide(t):null;
    x=plane?plane.x:wind*(rise(t/2.47)-.5)*.39;
    y=plane?plane.y:id==='solstice'?-.113:-.069;
    hue=id==='solstice'||plane?3:id==='arbor'||id==='minor-heat'?4:id==='national'?2:0;
    aspect=id==='start-autumn'?.51:.88;
  }else if(id==='birthday'){
    // The desk loses its warm cast while the wicks are out.
    dusk=.73;energy=0;
  }else if(id==='goodnight'){
    dusk=.69;x=-.229;y=.034;width=1.03;energy=.48;
  }else if(id==='youth'){
    y=.294;aspect=.167;energy=.67*(1-rise(rebound(t)/.12));width=.724;
  }else if(id==='exam'){
    y=-.079;hue=4;energy=.63*rise((t-1.24)/1.03);
  }else if(id==='may20')return; // The moving projection has its own shutter.
  else {y=.081;aspect=.69;energy=.37;}
  ctx.globalCompositeOperation='source-over';
  light(shade(deep),X,Y-.031*S,S*1.91,dusk*strength,.91);
  ctx.globalCompositeOperation='lighter';
  const ink=inks[look.palette?0:hue];
  light(ink[1],X+x*S,Y+y*S,S*width,energy*strength,aspect);
  if(id==='solstice'&&pose.place){
    // A cold glint passes over the water below the swinging glass twice,
    // in time with the two notes of the bell.
    const {horizon}=pose.place;
    for(const at of rings.solstice){
      const q=(t-at)/1.57;
      if(q<=0||q>=1)continue;
      const a=sin(q*Math.PI)*strength;
      for(let i=0;i<(small?15:26);i++){
        const z=seed(i+7),dx=(seed(i+325)-.5)*(.178+.66*q);
        const dy=.011+.083*z+.014*q;
        light(ink[0],X+S*dx,horizon+dy*S,S*(.024+.085*z),a*(.57+.39*sin(11*q+i)),.112);
      }
    }
  }
}
