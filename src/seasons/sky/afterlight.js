import {splashAt,waterAt} from './cues.js';
import {seed,fade,layer,motif} from '../gallery/pigment.js';
import {TAU} from './grains.js';
import {lanternFlight} from './movement.js';
import {responseFor} from './echoes.js';

const {sin}=Math;
const blossoms=new Map([
  ['mothers-day',motif.rose],['womens-day',motif.blush],
  ['teachers-day',motif.gold],['start-spring',motif.plum],['little-year',motif.plum],
  ['equinox',motif.blush],['chongyang',motif.gold],
  ['autumn',motif.ginkgo],['national',motif.maple],
  ['arbor',motif.leaf],['start-autumn',motif.gold],
]);
const stillLife=new Set(['valentine','mothers-day','womens-day','teachers-day','birthday','christmas-eve','thanks','laba','eve','winter-solstice','heavy-snow','arbor','minor-heat','halloween','youth','fathers-day','hello','reading']);

// The table or water catches a little light from the object above it.
export function pool(id){
  if(id==='may20')return .255;
  if(id==='equinox')return .411;
  if(id==='chongyang')return .408;
  if(!stillLife.has(id))return 0;
  if(id==='thanks')return .231;
  if(['valentine','mothers-day','womens-day','teachers-day'].includes(id))return .409;
  if(id==='hello')return .309;
  if(id==='laba'||id==='winter-solstice')return .296;
  if(id==='eve')return .287;
  if(id==='fathers-day'||id==='reading')return .249;
  if(id==='arbor'||id==='heavy-snow')return .383;
  return .318;
}

// A gesture has a short tail, then its subject returns to rest. The brushes
// and hand-painted motifs here are shared with the paper on the reverse.
export function afterlight(ctx,view,atlas,look,id,seconds,small,landing,painted=0,pose={}){
  if(id==='dragon-boat'&&painted>.5)return;
  if(seconds<0||seconds>=3.72||id==='laba'||id==='exam')return;
  const {x,y,size}=view;
  ctx.save();
  ctx.translate(x-size/2,y-size/2);
  const p=layer(ctx,size,size,atlas,pose.shimmer??1,look,seconds,small);
  const wind=look.wind===1?-1:1,flower=blossoms.get(id);
  const ships=id==='lantern';
  const response=responseFor(id);
  if(response)response(p,seconds,{...pose,id,painted});
  else if(flower!==undefined||ships){
    const count=ships?5:14;
    for(let i=0;i<count;i++){
      const s=seed(i+217),d=seed(i+474),v=seed(i+487);
      if(ships){
        const flight=lanternFlight(i,seconds);
        if(!flight)continue;
        const {x,y,size,opacity}=flight;
        p.point(0,x,y,size*1.91,opacity*.57,1,1);
        p.object(motif.sky,x,y,size,.146*sin(3*seconds+i),opacity*.92);
        continue;
      }
      const u=(seconds-s*.71)/2.93;
      if(u<=0||u>=1)continue;
      const a=fade(u),side=i%2?1:-1;
      const px=.5+side*d*.31*sin(2.51*u)+wind*.115*u;
      const py=.36-sin(u*3.9)*(.038+.184*s)+.485*u*u;
      const diameter=(16+v*21)*(flower===motif.gold?.64:1);
      p.point(0,px,py,diameter*1.71,a*.31,1,1);
      p.object(flower,px,py,diameter,TAU*(v+u*.76),a*.88,.71+.26*sin(i+7*u));
    }
  }else if(landing||id==='qixi'||id==='newyear'){
    const [dx,dy]=landing||[0,.239];
    for(let i=0;i<5;i++){
      const bridge=id==='qixi';
      const u=(seconds-i*(bridge?.106:.22)-(landing?splashAt:bridge?waterAt:.37))/(bridge?.91:1.75);
      if(u<=0||u>1)continue;
      p.wave(.5+dx,.5+dy+i*.013,95+10*i,u,i%2?0:2);
    }
  }
  ctx.restore();
}
