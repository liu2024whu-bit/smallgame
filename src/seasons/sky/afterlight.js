import {seed,fade,layer,motif} from '../gallery/pigment.js';
import {TAU} from './grains.js';
import {lanternFlight} from './movement.js';
import {responseFor} from './echoes.js';

const {sin,cos,sqrt}=Math;
const blossoms=new Map([
  ['valentine',motif.rose],['mothers-day',motif.rose],['womens-day',motif.blush],
  ['teachers-day',motif.gold],['start-spring',motif.plum],['little-year',motif.plum],
  ['equinox',motif.blush],['chongyang',motif.gold],['mid-autumn',motif.gold],
  ['autumn',motif.ginkgo],['meeting',motif.ginkgo],['national',motif.maple],
  ['arbor',motif.leaf],['start-autumn',motif.gold],
]);
const snow=new Set(['start-winter','heavy-snow','christmas-eve']);
const warm=new Set(['winter-solstice','thanks']);
const anchors={solstice:[0,-.075],'minor-heat':[-.006,-.063],'childrens-day':[-.053,-.056],
  hello:[.195,-.218]};
const stillLife=new Set(['valentine','mothers-day','womens-day','teachers-day','birthday','christmas-eve','thanks','laba','eve','winter-solstice','heavy-snow','arbor','minor-heat','halloween','youth','fathers-day','hello','reading']);

// The table or water catches a little light from the object above it.
export function pool(id){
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
export function afterlight(ctx,view,atlas,look,id,seconds,small,landing,painted=0){
  if(id==='dragon-boat'&&painted>.5)return;
  if(seconds<0||seconds>=3.72||id==='laba'||id==='exam'||id==='fathers-day'||id==='may20')return;
  const {x,y,size}=view;
  ctx.save();
  ctx.translate(x-size/2,y-size/2);
  const p=layer(ctx,size,size,atlas,1,look,seconds,small);
  const wind=look.wind===1?-1:1,flower=blossoms.get(id);
  const flurry=snow.has(id),ships=id==='lantern';
  const response=responseFor(id);
  if(response)response(p,seconds);
  else if(flower!==undefined||ships||flurry){
    const count=ships?5:flurry?43:14;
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
      if(flurry){
        const px=d+.057*sin(6*u+TAU*v)+wind*.047*u,py=.057+u*.89;
        if(i%8===0)p.star(4,px,py,23,a);
        else p.point(4,px,py,5+13*s,a);
      }else{
        const px=(id==='mid-autumn'?.713:.5)+side*d*.31*sin(2.51*u)+wind*.115*u;
        const py=.36-sin(u*3.9)*(.038+.184*s)+.485*u*u;
        const diameter=(16+v*21)*(flower===motif.gold?.64:1);
        p.point(0,px,py,diameter*1.71,a*.31,1,1);
        p.object(flower,px,py,diameter,TAU*(v+u*.76),a*.88,.71+.26*sin(i+7*u));
      }
    }
  }else if(landing||id==='qixi'||id==='newyear'){
    const [dx,dy]=landing||[0,.239];
    for(let i=0;i<5;i++){
      const u=(seconds-i*.22-(landing?.91:.37))/1.75;
      if(u<=0||u>1)continue;
      p.wave(.5+dx,.5+dy+i*.013,95+10*i,u,i%2?0:2);
    }
  }else if(anchors[id]){
    const [dx,dy]=anchors[id];
    for(let k=0;k<3;k++)for(let i=0;i<81;i++){
      const u=(seconds-k*.34-seed(i+40)*.21)/2.08;
      if(u<=0||u>1)continue;
      const a=TAU*i/81+u*wind*.7,r=(.073+.36*sqrt(u))*(.965+.07*seed(i));
      const px=.5+dx+r*cos(a),py=.5+dy+r*.794*sin(a);
      p.point(k===1?2:0,px,py,3.5+6*seed(i),fade(u)*(.93-u*.61));
      if(i%23===0)p.star(4,px,py,21,fade(u)*.69);
    }
  }else{
    const sea=id==='labour'||id==='journey',steam=warm.has(id);
    for(let i=0;i<(small?193:307);i++){
      const u=(seconds-.2-.77*seed(i))/2.66;
      if(u<=0||u>=1)continue;
      const s=seed(i+189),v=seed(283+i),a=TAU*v;
      let x,y;
      if(sea){
        x=.09+.82*v+.062*wind*u;
        y=.622+.105*sin(v*3.14)-.109*s*sin(5*u)+.062*u;
      }else if(steam){
        x=.5+.321*(v-.5)+.079*u*sin(8*u+v*5);
        y=.397-.347*u+.051*cos(a);
      }else{
        const r=(.139+.364*s)*sqrt(u);
        x=.5+r*cos(a);y=.407+r*.83*sin(a)+.22*u*u;
      }
      const alpha=fade(u)*(1-u);
      p.point(steam?4:sea?2:i%4?0:6,x,y,4+9*s,alpha);
      if(i%28===0)p.star(0,x,y,27,alpha);
    }
  }
  ctx.restore();
}
