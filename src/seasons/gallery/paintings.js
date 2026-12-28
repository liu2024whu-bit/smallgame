import {cycle,fade,limit,motif as m,seed,tau} from './pigment.js';
import {harbour} from './pyrotechnics.js';
import {moment} from './moments.js';
import {seasonal} from './seasonal.js';
import {palette,weather,nightView,waterView} from './palette.js';

const {sin,cos,exp}=Math;
const planet=[0,4,2,3],rose=[1,6,0,4],sea=[2,4,5],jade=[0,5,4];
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
function shimmer(p,t,x,y,w,ink,deep){
  for(let i=0;i<(p.small?27:41);i++){
    const f=seed(5+i), a=seed(i+655);
    const v=sin(t*(1+a)+i*31);
    p.point(ink,x+(a-.5+v*.12)*w*(.4+f),y+f*deep,9+18*a,.14+.51*v*v,.14);
  }
}
function qixi(p,t,beat){
  const a=cycle((beat>=0?beat:t)/7);
  for(const [x,y] of [[.641,.166],[.691,.206]])p.star(2,x,y,52+8*cos(3*t+80*x),.97);
  // Two lights follow the actual stone bridge and meet at the keystone.
  const stone=q=>[.49+.328*q,.586-.064*sin(Math.PI*q)];
  if(!p.look.flow)p.trail(stone,t,106,[0,4,2],.74,.61);
  for(const arm of [-1,1]){
    const u=.5+arm*.5*cos(a*Math.PI);
    const [x,y]=stone(u);
    p.star(arm===1?0:2,x,y,35+16*sin(a*Math.PI)**6,.98);
    if(!p.look.flow)p.trail(q=>stone(u+arm*(1-q)*.14*sin(a*Math.PI)),t,60,[0,2,4],.85,.51);
  }
  if(!p.look.sky)p.burst(.654,.522,(a-.48)*3.5,53,planet,21);
  shimmer(p,t,.69,.656,.064,2,.34);
  for(const [x,y] of [[.344,.862],[.45,.803]]){
    p.point(0,x,y,94, .71+.14*cos(4*t+23*x),1,1);
    p.wave(x,y+.055,61,cycle(t/3+x*4),0);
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
// The same six lamps appear at different depths along the painted street.
const street=[[.695,.188,211],[.795,.39,93],[.61,.47,78],[.54,.54,68],[.492,.577,55],[.46,.612,44],[.29,.62,229]];
function lamps(p,t,s,beat){
  if(s.id==='spring'){
    if(!p.look.sky&&!p.air.rain)skyLamps(p,t,4);
    // Trace the sunset and each paper lantern, including their ripples.
    shimmer(p,t,.685,.458,.068,0,.17);
    shimmer(p,t,.842,.491,.071,0,.27);
    for(const [i,x] of [.62,.652,.682,.715,.744,.769,.844,.937,.986].entries()){
      const y=i<6?.352:i===6?.31:.293;
      const hot=sin(.9*t-i*.38)**6;
      p.point(0,x,y,i<6?32:65,.36+.47*hot,1,1);
    }
    p.point(0,.316,.532,270,.24+.13*cos(t*1.41),.89,1);
  }else{
    const chase=beat>=0?beat:t;
    for(const [i,[x,y,d]] of street.entries()){
      const a=cycle(.34+chase/5.8-i*.063);
      const hot=sin(Math.PI*a)**9;
      p.point(0,x,y,d,.19+.75*hot,1,1);
      p.point(4,x,y,d*.39,.13+.48*hot);
      p.star(0,x,y+.018,d*.27,hot);
    }
    return;
  }
  p.point(0,s.x,s.y,238,.32+.23*sin(2*t),.86,1);
}
function winter(p,t,s){
  const candle=s.id==='birthday';
  if(candle){
    for(let i=0;i<3;i++){
      const x=.464+i*.074,y=(i===1?.078:.098)+.006*sin(i+t*5);
      p.star(0,x,y,45+sin(i*12+t*3)*6,1);
      p.point(0,x,y,102,.39+.07*cos(t*5),1,1);
    }
    return;
  }
  if(s.kind==='tree'){
    p.star(0,.43,.09,71+8*sin(t*2),1);
    // A helix under the painted boughs, with the back half obscured.
    for(let i=0;i<232;i++){
      const u=i/232,angle=u*26+t*.58,d=cos(angle);
      if(d<-.24)continue;
      const x=.43+sin(angle)*(.024+u*.18),y=.16+u*.63+.038*d;
      const ink=[0,1,4,2,5][i%5];
      p.point(ink,x,y,i%4===0?22:8,(d+.24)*(.69+.29*cos(i*3+t*2)));
      if(i%9===0)p.star(ink,x,y,29,d);
    }
  }else p.point(0,s.x,s.y,133,.48+.14*sin(3*t),1,1);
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
function steam(p,t,s){
  for(let j=-1;j<=1;j++){
    for(let i=0;i<28;i++){
      const a=cycle(i/28+t*.23+j*.1);
      const x=s.x+.098*j+.038*sin(t*1.6-a*5+j*4)+.066*sin(7*a+t)*a;
      p.point(4,x,s.y-a*.43,44+a*63,fade(a)*.068,1.45,1);
    }
  }
  if(s.id==='eve')p.point(0,.81,.09,166,.45+.19*sin(2*t),1,1);
}
function shower(p,t){
  const slant=[.019,.047,-.047][p.look.wind];
  for(let i=0;i<76*p.look.density;i++){
    const u=cycle(i*.618+t*(.49+seed(i)*.44));
    p.point(4,seed(i*2)+slant*(1-u),u,1.9+seed(i),fade(u)*.55,5);
    if(i<5)p.wave(.21+.46*seed(i),.6+seed(i+24)*.30,41,cycle(i*.371+t*.49),4,.67);
  }
}
function horizon(p,t,s){
  const boat=s.kind==='wake',x=s.x,y=s.y;
  if(!p.look.flow)for(const k of [-1,1]){
    p.trail(q=>[x-q*(boat?.3:.23),y+.026+q*(.017+k*.052)+.007*sin(t*3+16*q)],t,114,sea,.86,.55);
  }
  shimmer(p,t,x-.17,y+.026,boat?.62:.34,4,boat?.10:.09);
  if(boat)for(let i=0;i<4;i++)p.wave(.78+i*.038,.382,30,cycle(t*1.3-i*.11),4);
}
function flight(p,t,s,beat){
  const plane=s.kind==='flight',swallow=s.kind==='swallow';
  const u=cycle((beat>=0?beat:t)/(plane?8:12)),x=.06+.93*u;
  const y=v=>.30+.081*sin(6*v+2);
  if(plane){
    const grad=s.id==='graduation';
    const path=v=>grad?[s.x+.28*v+.091*sin(v*2.8),s.y-.55*v-.044*sin(v*8)]:[.06+.93*v,y(v)];
    const [px,py]=path(u),[nx,ny]=path(u+.01);
    p.trail(q=>path(limit(u-.27+.27*q)),t,76,[0,4],fade(u)*.86,.56);
    p.object(m.plane,px,py,116-(grad?95:58)*u,.32+Math.atan2((ny-py)*600,(nx-px)*p.w),fade(u));
  }else if(swallow){
    for(let j=0;j<2;j++){
      const phase=sin(17*t+j*2);
      p.object(phase>0?m.up:m.down,x-j*.074,y(u)+j*.057,52-14*j,.11*cos(6*u),fade(u));
    }
  }else p.object(m.blue,x,.38+.16*sin(x*7+t*.53),58,.33*sin(4*t),fade(u),.58+.41*sin(10*t));
}
function smallLight(p,t,s){
  const {x,y}=s;
  if(s.kind==='radio'||s.kind==='chime'){
    for(let j=0;j<3;j++){
      const u=cycle(t*.4+j/3);
      p.trail(q=>[x+u*(s.kind==='radio'?.53:.32)+.026*sin(6*q),y+(q-.5)*(.04+.27*u)],t,47,jade,fade(u)*(1-u),.42);
    }
  }else if(s.kind==='projector'){
    for(let i=0;i<85;i++){
      const f=cycle(seed(i)+t*.041);
      p.point(4,x+f*.57,y+(seed(i*2)-.5)*.28*f,5+seed(i*3)*6,.61*fade(f));
    }
  }else if(s.kind==='luck'){
    for(let j=0;j<4;j++){
      const theta=j*Math.PI/2+.2;
      p.trail(q=>[x+.052*cos(theta)*(1-cos(q*tau))+.033*sin(theta)*sin(q*tau),
        y+.074*sin(theta)*(1-cos(q*tau))-.047*cos(theta)*sin(q*tau)],t,53,jade,.84,.53);
    }
  }else if(s.kind==='wisp'){
    for(let i=0;i<28;i++){
      const v=cycle(seed(i)+t*.098);
      p.point(i%3?0:5,x+v*.27+.09*sin(t+i),y-.63*v,10+seed(i*4)*12,.89*fade(v));
    }
  }
  p.point(0,x,y,98,.48+.17*sin(3*t),1,1);
}

// The sender can rehearse each scene before putting it on paper.
function petals(p,t,s,u){
  const cinema=s.kind==='projector';
  const x=cinema?.775:.302,y=cinema?.191:.355,d=cinema?.107:.177;
  const drift=limit((u-.64)/.36);
  const grow=limit(u*2.7);
  for(let i=0;i<122;i++){
    const q=i/122,a=q*tau,r=seed(i+11);
    const step=limit(grow*1.2-.2*r);
    const dx=sin(a)**3,dy=(-13*cos(a)+5*cos(2*a)+2*cos(3*a)+cos(4*a))/16;
    const off=.01*sin(i*1.62+t*1.8);
    const px=s.x+(x-s.x)*step+(dx*d*.78+off)*step+.073*drift*sin(i);
    const py=s.y+(y-s.y)*step+(dy*d+off)*step+.18*drift*(.4+r);
    const alpha=fade(u)*(.69+.29*cos(4*t+i));
    if(!cinema&&i%4===0)p.object(i%12===0?m.rose:m.blush,px,py,13+12*r,4*r+u*2,alpha);
    else p.point(rose[i%4],px,py,5+12*r,alpha);
  }
}
function reveal(p,t,s,beat){
  const u=beat/3.8;
  if(u<=0||u>=1)return;
  moment(p,s,u);
  if(s.id==='valentine'||s.id==='may20')return petals(p,t,s,u);
  const a=fade(u);
  switch(s.kind){
    case 'firework':
      return; // The painted shells and ripples share the opening clock in harbour().
    case 'candles':
      p.burst(.52,.32,u,188,[0,1,3,2,6],75);
      for(let i=0;i<14;i++){
        const theta=tau*i/14,v=1-exp(-3*u),d=.24+.11*seed(i);
        p.object(m.star,.53+cos(theta)*d*v,.18+sin(theta)*d*v+.65*u*u,21+20*seed(i),theta+u*4,a);
      }
      break;
    case 'moon':
      for(let i=0;i<8;i++){
        const v=limit((u-.42*seed(i))/.58);
        const x=.58+.32*seed(i+77)+.035*cos(v*6+i)-.19*v;
        p.object(m.gold,x,.13+.48*v,10+10*seed(9+i),i+v*4,.71*fade(v));
      }
      p.wave(.34,.682,130,(u-.56)/.44,0);
      break;
    case 'tree':{
      const v=1-limit(u*1.3),angle=v*26+t*.58;
      p.star(0,.43+v*sin(angle)*(.006+v*.184),.09+v*.69,65,a);
      if(u>.7)p.burst(.43,.09,(u-.7)/.3,84,[0,4,1],28);
      break;
    }
    case 'wake':case 'sail':
      for(let i=0;i<4;i++)p.wave(s.x-.042*i,s.y+.042+i*.009,105,u*1.36-i*.12,4);
      break;
    case 'maple':case 'ginkgo':case 'leaf':case 'gold':case 'flower':case 'rose':{
      const shapes=flutter[s.kind];
      for(let i=0;i<7;i++){
        const v=limit(u*1.39-seed(i)*.39),r=seed(i+21);
        const x=s.x+(s.x>.5?-1:1)*(.21+.18*r)*v+.036*sin(v*7+i);
        const y=s.y-.12*sin(v*3.1)+v*(.21+.22*r);
        p.object(shapes[i%shapes.length],x,y,13+18*r,v*5+i,fade(v)*.75);
      }
      break;
    }
  }
}

export function picture(p,s,t,rich,beat){
  p.air=palette(s.id);
  p.air.scene=s;
  p.air.cue=beat<0?t:beat;
  p.air.rain=p.look.fall===8&&p.look.density>0;
  const plate=seasonal(s.id);
  p.air.window=plate?!!plate.window:['steam','snow','radio','projector','chime','candles','luck','wake','sail'].includes(s.kind)
    ||s.view==='desk'||['graduation','womens-day','mothers-day','thanks'].includes(s.id);
  const night=nightView(s.view),climate=weather(s.view,p.look);
  if(climate==='rain'&&!plate){shower(p,t);reveal(p,t,s,beat);return;}
  twinkle(p,t,rich?(night?57:32):18,night);
  if(!p.look.fall&&flutter[s.kind]){
    const moon=s.kind==='moon';
    const span=plate?.window?p.air.horizon:moon?.81:1;
    drift(p,t,flutter[s.kind],(rich?8:4)*p.look.density,span,moon?{left:.55,right:.92}:p.air);
  }
  if(climate==='snow')snow(p,t,(rich?66:32)*p.look.density);
  if(plate){
    const u=beat>0&&beat<3.8?beat/3.8:0;
    plate.idle(p,t,u);
    if(u)plate.play(p,u);
    return;
  }
  switch(s.kind){
    case 'bridge':qixi(p,t,beat);break;
    case 'moon':
      shimmer(p,t,.34,.59,.11,0,.23);
      p.point(0,s.x,s.y,262,.36+.13*sin(t*1.4),1,1);
      p.wave(.34,.70,126,cycle(t*.26),0);break;
    case 'lantern':lamps(p,t,s,beat);break;
    case 'steam':steam(p,t,s);break;
    case 'firework':
      if(!s.personal&&!p.look.sky&&!p.air.rain)harbour(p,s.id,beat<0?t:beat);
      break;
    case 'tree':case 'snow':case 'candles':winter(p,t,s);break;
    case 'flight':case 'swallow':case 'butterfly':
      if(!(p.look.sky===7&&s.kind==='butterfly'||p.look.sky===8&&s.kind==='flight'))
        flight(p,t,s,beat);
      break;
    case 'wake':case 'sail':horizon(p,t,s);break;
    case 'rose':case 'flower':case 'leaf':
      if(!p.look.flow&&!p.look.sky)p.trail(q=>[s.x+(s.x>.5?-1:1)*q*.32,s.y-.09*sin(q*3)+q*.062],t,42,rose,.61,.86);
      p.point(0,s.x,s.y,172,.27+.16*cos(t*1.7),.91,1);break;
    case 'radio':case 'projector':case 'luck':case 'wisp':case 'chime':smallLight(p,t,s);break;
  }
  reveal(p,t,s,beat);
}

export function surrounds(p,s,t,rich){
  const {view,kind}=s,{sky,fall,density,view:chosen}=p.look;
  p.air={left:0,right:1,horizon:.48,scene:s,rain:fall===8&&density>0};
  const climate=weather(view,p.look);
  if(climate==='rain'){shower(p,t);return;}
  const night=nightView(view);
  twinkle(p,t,rich?(p.small?58:night?125:66):38,night);
  if(climate==='snow')snow(p,t,(rich&&!p.small?121:62)*density);
  if(!sky&&!p.air.rain&&view==='canal')skyLamps(p,t,rich?6:3,true);
  if(waterView(view)){
    const summer=view==='summer',ink=summer?2:view==='rain'?4:0;
    for(const x of [.15,.85]){
      shimmer(p,t,x,.60,summer?.23:.084,ink,.23);
      if(summer)p.wave(x,.75,66,cycle(t*.21+x),4,.45);
    }
    if(view==='lake'&&(kind==='moon'||kind==='bridge')){
      const pins=p.w<550?[[.18,.90],[.81,.94]]:[[.145,.729],[.847,.791]];
      for(const [x,y] of pins){
        const k=sin(x*13+t*.49),xx=x+.012*k,d=(y-.59)*118+19;
        for(let i=0;i<8;i++)p.point(0,xx+.01*cos(i*6+t),y+d*.00061+i*.006,10+d*.28*seed(i),.37*(1-i/8),.24);
        p.point(0,xx,y,d*2.4,.39,1,1);
        p.object(m.lotus,xx,y,d,.05*k,.88);
        p.wave(xx,y+d*.00055,d*.89,cycle(t*.23+x*3),0,.53);
      }
    }
  }else if(view==='evening'||view==='pine'){
    // Window light and the warm edge of the candle on the wrapping table.
    const y=view==='pine'?.57:.77;
    p.point(0,.91,y,175,.26+.07*sin(t*2.1),1,1);
  }
  if(!chosen&&!sky&&!p.air.rain&&(kind==='firework'||kind==='candles')){
    for(let i=0;i<2;i++)p.burst(i?.86:.14,p.w<550?.095:.22,cycle(t*.158+i*.5+.17),
      p.w<550?44:79,i?[2,3]:[0,1],28);
  }
  if(!fall&&climate!=='snow'){
    const leaves=!chosen&&flutter[kind]||(
      view==='orchard'?[m.blush,m.leaf]:view==='autumn'?[m.maple,m.ginkgo]:null);
    if(leaves)drift(p,t,leaves,(rich?17:8)*density);
  }
}
