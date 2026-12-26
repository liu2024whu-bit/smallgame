import {cycle,fade,limit,motif as m,seed,tau} from './pigment.js';

const {sin,cos,exp}=Math;
const planet=[0,4,2,3],rose=[1,6,0,4],sea=[2,4,5],jade=[0,5,4];
const flutter={rose:[m.blush,m.rose,m.blush],flower:[m.blush,m.plum,m.blush],
  maple:[m.maple,m.ginkgo],gold:[m.gold],ginkgo:[m.ginkgo],leaf:[m.leaf],moon:[m.gold]};
export function drift(p,t,objects,n,span=1){
  const wind=[.13,-.27,.31][p.look.wind??0];
  for(let i=0;i<n;i++){
    const z=seed(i+70),a=t*(.45+z*.32)+i*2.28;
    const u=cycle(seed(i)+t*(.053+.051*z));
    const x=cycle(seed(i+5)+wind*u+.073*sin(a)),y=(u*1.2-.11)*span;
    const d=(14+30*z*z)*(objects[0]===m.gold?.63:1);
    p.object(objects[i%objects.length],x,y,d,a*.51+.58*sin(a*1.27),fade(u)*(.61+.37*z),.63+.36*sin(a*.77));
  }
}
function twinkle(p,t,n,night){
  n*=p.look.dust??1;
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
  for(let i=0;i<62;i++){
    const f=seed(5+i), a=seed(i+655);
    const v=sin(t*(1+a)+i*31);
    p.point(ink,x+(a-.5+v*.12)*w*(.4+f),y+f*deep,9+21*a,.21+.54*v*v,.14);
  }
}
function qixi(p,t,beat){
  const a=cycle((beat>=0?beat:t)/7);
  for(const [x,y] of [[.64,.17],[.69,.21]])p.star(2,x,y,52+8*cos(3*t+80*x),.97);
  // Two bright heads leave opposite banks. Their reflected path follows the stone arch.
  const arch=q=>.405-.175*sin(Math.PI*q)+.033*sin(6*q+.42*t);
  const path=q=>[.27+.68*q,arch(q)];
  p.trail(path,t,328,[2,3,4,0],.83,1.35);
  for(let arm of [1,-1]){
    const q=.5+arm*.5*cos(a*Math.PI);
    const [x,y]=path(q);
    p.star(arm>0?0:2,x,y,35+18*sin(a*Math.PI)**8,.98);
    p.point(3,x,y,156,.43,1,1);
  }
  const stone=q=>[.39+.521*q,.623-.097*sin(Math.PI*q)];
  p.trail(stone,t,208,[0,4,2],.98,.73);
  for(const arm of [-1,1]){
    const u=.5+arm*.5*cos(a*Math.PI);
    const [x,y]=stone(u);
    p.star(arm===1?0:2,x,y,35+16*sin(a*Math.PI)**6,.98);
    p.trail(q=>stone(u+arm*(1-q)*.14*sin(a*Math.PI)),t,60,[0,2,4],.85,.51);
  }
  p.burst(.65,.526,(a-.48)*2.6,91,planet,42);
  shimmer(p,t,.69,.656,.064,2,.34);
  for(const [x,y] of [[.34,.86],[.45,.8]]){
    p.point(0,x,y,94, .71+.14*cos(4*t+23*x),1,1);
    p.wave(x,y+.055,61,cycle(t/3+x*4),0);
  }
}
export function skyLamps(p,t,n,margin=false){
  for(let i=0;i<n;i++){
    const z=seed(i+51),u=cycle(i*.618+t*(.049+z*.031));
    const x=margin?(.096+.143*seed(i))*(i%2?-1:1)+(i%2?1:0):.58+.40*seed(i*2);
    const y=(margin?.57:.36)-u*(margin?.63:.4);
    const d=(margin?24:16)*(1+z*z*1.65)*(1-u*.59);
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
    skyLamps(p,t,8);
    shimmer(p,t,.81,.515,.093,0,.39);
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
    for(let i=0;i<3;i++){
      const u=cycle(t*.25+.32*i);
      p.burst(.2+i*.31,.18+(i%2)*.07,u,98,[[0,6],[5,4],[2,3,6]][i],34);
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
    const x=cycle(seed(i+42)+.034*sin(z*133+t*.54)+(p.look.wind===1?-.27:p.look.wind===2?.27:0)*u);
    p.point(4,x,u,3+z**5*11,.77*fade(u));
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
  for(let i=0;i<98*p.look.density;i++){
    const u=cycle(i*.618+t*(.49+seed(i)*.68));
    p.point(2,seed(i*2)+.035*(1-u),u,2.6,fade(u)*.66,6);
    if(i<6)p.wave(.20+.5*seed(i),.6+seed(i+24)*.34,46,cycle(i*.371+t*.58),4,.8);
  }
}
function horizon(p,t,s){
  const boat=s.kind==='wake',x=s.x,y=s.y;
  for(const k of [-1,1]){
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

// Details that only appear while unsealing the letter. Keep the motion on the
// illustration, where the sender can see exactly what the recipient will see.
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
  if(s.id==='valentine'||s.id==='may20')return petals(p,t,s,u);
  const a=fade(u);
  switch(s.kind){
    case 'firework':case 'candles':
      p.burst(.52,.32,u,188,[0,1,3,2,6],75);
      if(s.kind==='candles')for(let i=0;i<14;i++){
        const theta=tau*i/14,v=1-exp(-3*u),d=.24+.11*seed(i);
        p.object(m.star,.53+cos(theta)*d*v,.18+sin(theta)*d*v+.65*u*u,21+20*seed(i),theta+u*4,a);
      }
      break;
    case 'moon':
      for(let i=0;i<14;i++){
        const v=limit((u-.22*seed(i))/.78);
        const x=s.x+.031*cos(v*8+i)+.13*(seed(i)-.5);
        p.object(m.gold,x,s.y+.5*v,16+15*seed(9+i),i+v*4,fade(v));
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
      for(let i=0;i<13;i++){
        const v=limit(u*1.36-seed(i)*.36);
        p.object(shapes[i%shapes.length],v,.53+.22*sin(tau*v+i*.33)+.11*cos(i),20+25*seed(i),v*7+i,fade(v)*.91);
      }
      break;
    }
  }
}

export function picture(p,s,t,rich,beat){
  const night=['canal','lake','pine','evening'].includes(s.view);
  if(s.kind==='rain'&&!p.look.fall){shower(p,t);return;}
  twinkle(p,t,rich?(night?86:59):28,night);
  if(!p.look.fall&&flutter[s.kind])drift(p,t,flutter[s.kind],(rich?13:6)*p.look.density);
  if(!p.look.fall&&s.view==='pine')snow(p,t,(rich?88:42)*p.look.density);
  switch(s.kind){
    case 'bridge':qixi(p,t,beat);break;
    case 'moon':
      shimmer(p,t,.34,.59,.11,0,.23);
      p.point(0,s.x,s.y,262,.36+.13*sin(t*1.4),1,1);
      p.wave(.34,.70,126,cycle(t*.26),0);break;
    case 'lantern':lamps(p,t,s,beat);break;
    case 'steam':steam(p,t,s);break;
    case 'firework':
      p.burst(s.x,s.y,cycle(t*.37+.16),145,[0,1,4]);
      p.burst(.83,.14,cycle(t*.29+.47),105,[2,3,6]);
      shimmer(p,t,s.x,.59,.16,1,.39);
      shimmer(p,t,.77,.57,.13,0,.33);break;
    case 'tree':case 'snow':case 'candles':winter(p,t,s);break;
    case 'flight':case 'swallow':case 'butterfly':flight(p,t,s,beat);break;
    case 'wake':case 'sail':horizon(p,t,s);break;
    case 'rose':case 'flower':case 'leaf':
      p.trail(q=>[q,s.y+.12*sin(q*5-t*.52)],t,92,rose,.75,1.66);
      p.point(0,s.x,s.y,172,.27+.16*cos(t*1.7),.91,1);break;
    case 'radio':case 'projector':case 'luck':case 'wisp':case 'chime':smallLight(p,t,s);break;
  }
  reveal(p,t,s,beat);
}

export function surrounds(p,s,t,rich,beat){
  const lake=s.view==='lake',night=lake||s.view==='pine'||s.view==='canal'||s.view==='evening';
  if(s.view==='rain'&&!p.look.fall){shower(p,t);return;}
  twinkle(p,t,rich?(night?196:111):55,night);
  if(!p.look.fall&&s.view==='pine')snow(p,t,(rich?169:78)*p.look.density);
  if(!p.look.sky&&s.view==='canal')skyLamps(p,t,rich?11:5,true);
  if(s.view==='summer'){
    shimmer(p,t,.18,.63,.26,2,.18);
    shimmer(p,t,.81,.65,.21,4,.21);
    for(let j=0;j<6;j++)p.wave(j%2?.14:.87,.7+.15*seed(j),70,cycle(t*.22+seed(j)),4,.52);
  }
  if(lake||s.view==='canal'){
    shimmer(p,t,.18,.60,.06,0,.25);
    shimmer(p,t,.81,.62,.085,0,.34);
  }
  if(s.kind==='bridge'||s.kind==='moon'){
    for(const [x,y] of (p.w<550?[[.18,.90],[.81,.94]]:[[.164,.729],[.791,.76],[.83,.843]])){
      const k=sin(x*13+t*.57),xx=x+.014*k,d=(y-.59)*184+10;
      for(let i=0;i<8;i++)p.point(0,xx+.01*cos(i*6+t),y+d*.00061+i*.006,10+d*.28*seed(i),.38*(1-i/8),.24);
      p.point(0,xx,y,d*2.4,.45,1,1);
      p.object(m.lotus,xx,y,d,.05*k,.88);
      p.wave(xx,y+d*.00055,d*.89,cycle(t*.26+x*3),0,.67);
    }
    if(s.kind==='bridge'&&!p.look.flow){
      p.trail(q=>[q,.238+.147*cos(3.38*q+.46)+.024*sin(q*13+.55*t)],t,504,planet,.92,2.34);
      p.trail(q=>[q,.237+.155*cos(q*3.24+.56)+.033*sin(q*9-t*.3)],t,173,[2,4,6],.79,1.8);
    }
  }
  if(s.kind==='firework'||s.kind==='candles'){
    for(let i=0;i<4;i++)p.burst(i%2?.77:.22,p.w<550?.098+i*.013:i<2?.21:.31,cycle(t*.21+i*.25+.17),p.w<550?56:i<2?126:70,
      [[0,1],[2,3],[5,0],[6,1]][i],i<2?88:42);
  }
  if(!p.look.fall&&(flutter[s.kind]||s.view==='orchard'))drift(p,t,flutter[s.kind]||[m.blush,m.leaf],(rich?27:12)*p.look.density);
  if(s.kind==='lantern'||s.kind==='firework'||s.kind==='tree'||s.kind==='bridge'||s.kind==='candles'){
    if(beat>0&&beat<4)for(const j of [-1,1]){
      const u=limit(beat/4);
      p.trail(q=>[.5+j*(.2+.22*sin(Math.PI*q)),1-q],t,232,j<0?planet:rose,fade(u)*exp(-u),2.6);
    }
  }
}
