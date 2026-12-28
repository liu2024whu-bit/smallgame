import {cycle,fade,motif as m,seed} from './pigment.js';
import {fringe} from './afterglow.js';
import {harbour} from './pyrotechnics.js';
import {glints} from './moments.js';
import {seasonal} from './seasonal.js';
import {palette,weather,nightView,waterView} from './palette.js';

const {sin,cos}=Math;
const planet=[0,4,2,3];
const flutter={rose:[m.blush,m.rose,m.blush],flower:[m.blush,m.plum,m.blush],
  maple:[m.maple,m.ginkgo],gold:[m.gold],ginkgo:[m.ginkgo],leaf:[m.leaf],moon:[m.gold]};
export function drift(p,t,objects,n,span=1,air=p.air){
  const wind=[.08,-.19,.22][p.look.wind??0];
  const {left,right}=air;
  for(let i=0;i<n;i++){
    const z=seed(i+70),a=t*(.45+z*.32)+i*2.28;
    const u=cycle(seed(i)+t*(.046+.046*z));
    const x=left+(right-left)*seed(i+5)+wind*u+.043*sin(a),y=(u*1.11-.07)*span;
    const d=(13+25*z*z)*(objects[0]===m.gold?.62:1);
    p.object(objects[i%objects.length],x,y,d,a*.47+.54*sin(a*1.27),fade(u)*(.49+.38*z),.71+.28*sin(a*.77));
  }
}
function twinkle(p,t,n,night){
  n*=(p.look.dust??1)*(p.look.sky||p.look.flies?.56:1);
  for(let i=0;i<n;i++){
    const v=cycle(seed(i*3)+t*(.018+seed(i)*.045));
    const z=seed(i+292), shimmer=sin(t*(.6+z*.95)+i*794.31);
    const x=seed(i+1303)+.017*cos(i+t*.68),y=1-v;
    const light=fade(v)*(.28+.71*shimmer**4);
    const ink=night?planet[i%4]:i%7?0:4;
    p.point(ink,x,y,(2+z**4*15),light*.87);
    if(i%10===0)p.star(ink,x,y,13+z*9,light*.94);
  }
}
export function skyLamps(p,t,n,margin=false){
  for(let i=0;i<n;i++){
    const z=seed(i+51),u=cycle(i*.618+t*(.049+z*.031));
    const {left,right,horizon}=p.air;
    const x=margin?(.081+.132*seed(i))*(i%2?-1:1)+(i%2?1:0):left+(right-left)*seed(i*2);
    const y=(margin?.54:horizon)*(1.06-u*1.17);
    const d=(margin?21:Math.min(14,51*horizon))*(1+z*z*1.65)*(1-u*.59);
    const dx=x+.023*sin(i*9+t*.63)+(p.look.wind===1?-.078:p.look.wind===2?.078:0)*u,a=fade(u);
    p.point(0,dx,y,d*2.83,.54*a,1,1);
    p.object(m.sky,dx,y,d,sin(2*i+.94*t)*.1,a);
    p.point(0,dx,y+d*.0004,d*.54,a);
  }
}
export function snow(p,t,count){
  for(let i=0;i<count;i++){
    const z=seed(i+483),u=cycle(seed(i)+t*(.017+z*z*.084));
    const {left,right,horizon,window}=p.air;
    const wind=p.look.wind===1?-.21:p.look.wind===2?.21:0;
    const offset=.032*sin(z*133+t*.54)+wind*u;
    const x=window?left+(right-left)*(.13+.74*seed(i+42)+offset*.44):seed(i+42)+offset;
    p.point(4,x,window?u*horizon:u,3+z**5*10,.79*fade(u));
  }
}
function shower(p,t){
  const slant=[.019,.047,-.047][p.look.wind];
  for(let i=0;i<76*p.look.density;i++){
    const u=cycle(i*.618+t*(.49+seed(i)*.44));
    p.point(4,seed(i*2)+slant*(1-u),u,1.9+seed(i),fade(u)*.55,5);
    if(i<5)p.wave(.21+.46*seed(i),.6+seed(i+24)*.30,41,cycle(i*.371+t*.49),4,.67);
  }
}
export function picture(p,s,t,rich,beat){
  p.air=palette(s.id);
  p.air.scene=s;
  p.air.cue=beat<0?t:beat;
  p.air.rain=p.look.fall===8&&p.look.density>0;
  const plate=seasonal(s.id);
  p.air.window=!!plate?.window;
  const night=nightView(s.view),climate=weather(s.view,p.look);
  if(climate==='rain')shower(p,t);
  else twinkle(p,t,rich?(night?57:32):18,night);
  // Only outdoor foliage drifts through the entire painting. Indoor flowers
  // move from their own stems during the gesture, not out of thin air.
  if(!p.look.fall&&flutter[s.kind]&&!p.air.window){
    const moon=s.kind==='moon';
    drift(p,t,flutter[s.kind],(rich?6:3)*p.look.density,moon?.81:1,moon?{left:.55,right:.92}:p.air);
  }
  if(climate==='snow')snow(p,t,(rich?66:32)*p.look.density);
  if(plate){
    const u=beat>0&&beat<3.8?beat/3.8:0;
    plate.idle(p,t,u);
    if(u)plate.play(p,u);
    return;
  }
  if(s.kind==='firework'&&!s.personal&&!p.look.sky&&!p.air.rain)harbour(p,beat<0?t:beat);
}

export function surrounds(p,s,t,rich){
  const {view,kind}=s,{sky,fall,density,view:chosen}=p.look;
  p.air={left:0,right:1,horizon:.48,scene:s,rain:fall===8&&density>0};
  const climate=weather(view,p.look);
  if(climate==='rain'){shower(p,t);return;}
  const night=nightView(view);
  twinkle(p,t,rich?(p.small?58:night?125:66):38,night);
  if(climate==='snow')snow(p,t,(rich&&!p.small?121:62)*density);
  if(rich&&p.margin&&!chosen)fringe(p,s,t,night);
  if(waterView(view)&&!(p.margin&&!chosen)){
    const summer=view==='summer',ink=summer?(!chosen&&kind==='dawn'?0:2):view==='rain'?4:0;
    for(const x of [.15,.85]){
      glints(p,x,.60,summer?.23:.084,.23,t,ink,p.small?27:41);
      if(summer)p.wave(x,.75,66,cycle(t*.21+x),4,.45);
    }
  }else if(view==='evening'||view==='pine'){
    // Window light and the warm edge of the candle on the wrapping table.
    const y=view==='pine'?.57:.77;
    p.point(0,.91,y,175,.26+.07*sin(t*2.1),1,1);
  }
  if(!chosen&&!sky&&!p.air.rain&&kind==='firework'){
    for(let i=0;i<2;i++)p.burst(i?.86:.14,p.w<550?.095:.22,cycle(t*.158+i*.5+.17),
      p.w<550?44:79,i?[2,3]:[0,1],28);
  }
  if(!fall&&climate!=='snow'){
    const leaves=!chosen&&flutter[kind]||(
      view==='orchard'?[m.blush,m.leaf]:view==='autumn'?[m.maple,m.ginkgo]:null);
    if(leaves)drift(p,t,leaves,(rich?17:8)*density);
  }
}
