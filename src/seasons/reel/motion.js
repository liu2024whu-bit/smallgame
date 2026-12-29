import {seed,cycle,fade,tau,motif} from '../gallery/pigment.js';

const movements={
  tide:['newyear','qingming','labour','dragon-boat','qixi','white-dew','journey','mid-autumn'],
  flower:['valentine','reading','womens-day','mothers-day','teachers-day','equinox','chongyang','start-spring','ordinary'],
  ember:['eve','lantern','spring','christmas-eve','halloween','little-year','laba','thanks','winter-solstice'],
  breeze:['start-summer','minor-heat','childrens-day','dragon-head','graduation','solstice','arbor','start-autumn','national','autumn','meeting'],
  frost:['christmas','start-winter','heavy-snow'],
  comet:['year-end','may20','goodnight','birthday','youth','exam','hello','fathers-day']
};
const movement=new Map(Object.entries(movements).flatMap(([key,ids])=>ids.map(id=>[id,key])));
export const motionOf=id=>movement.get(id);

const accents={
  valentine:motif.rose,'mothers-day':motif.rose,'start-spring':motif.plum,'little-year':motif.plum,
  reading:motif.gold,chongyang:motif.gold,ordinary:motif.blue,equinox:motif.blue,
  'mid-autumn':motif.gold,graduation:motif.plane,'childrens-day':motif.plane,arbor:motif.leaf,
  'start-autumn':motif.gold,national:motif.maple,autumn:motif.ginkgo,meeting:motif.ginkgo,
  'dragon-boat':motif.bamboo,lantern:motif.sky,spring:motif.sky,eve:motif.sky
};
const {sin,cos}=Math;

// A single moving source of light. Sample the tail slightly earlier than
// the head. All lengths here are relative to the radius of the aperture.
export function flight(m,u,k,j){
  const a=tau*u,side=k%2?1:-1;
  switch(m){
    case 'tide':return [2*u-1,(.55+.065*k)*sin(Math.PI*u)+.18*j-.32,cos(a)];
    case 'ember':return [side*(.79+.16*j+.095*sin(a+k)),.98-2*u,.2+.6*cos(a*.5)];
    case 'flower':{
      const r=.9+.115*cos(a*5)+.041*j,b=a+k*2.09;
      return [r*sin(b),r*cos(b),sin(b*2)];
    }
    case 'breeze':return [u*2-1,.29*sin(a+.67*k)+.32*side-.16*j,cos(a+.67*k)];
    case 'frost':return [.81*cos(a+k*2.09)+.048*j,-1+2*u,sin(a+k*2.09)];
    case 'comet':return [cos(a+k*.31),.37*sin(a)+.24*side-.4*cos(a+k*.31),sin(a)];
  }
}

export function orbit(p,id,kind,t,front,calm){
  const count=p.small?168:294;
  for(let i=0;i<count;i++){
    const s=seed(i),k=i%3,j=s+seed(i+131)-1;
    const u=cycle(i/count+t*(.058+.012*seed(i+197)));
    const [x,y,z]=flight(kind,u,k,j);
    if(front!==(z>0))continue;
    const px=.5+x*.46+j*.024,py=.5+y*.46+.033*j;
    const a=fade(u)*(.58+.33*cos(i*55-t*2))*(.65+.35*z);
    const ink=i%5?0:2;
    if(front&&x*x+y*y<.53)continue;
    p.point(ink,px,py,4.1+7*s*s,a);
    if(i%19===0)p.star(ink,px,py,20,a*.79);
  }
  if(!front||calm)return;
  // Don't obscure the photograph. The painted season stays at its edge.
  const cell=accents[id];
  if(cell!==undefined){
    for(let i=0;i<(cell===motif.blue||cell===motif.plane?2:7);i++){
      const u=cycle(seed(i+4)+t*(.082+.031*seed(i+8)));
      const side=i%2?-1:1;
      const x=.5+side*(.39+.05*sin(4*u+i*6));
      const y=cell===motif.sky?.9-.8*u:.1+.8*u;
      const d=cell===motif.sky?52:cell===motif.gold?25:39;
      p.object(cell,x,y,d,.42*sin(i+u*8),.88*fade(u),cell===motif.blue?.8+.2*cos(14*t):1);
    }
  }else if(id==='year-end'||id==='birthday'){
    for(let j=0;j<2;j++){
      const u=cycle(t/5+j*.49)*2.6;
      if(u<1)p.burst(j?.128:.845,j?.279:.18,u,54,[0,4,6],31);
    }
  }else if(id==='qixi'||id==='newyear'){
    for(const k of [-1,1]){
      const x=.5+k*(.295+.026*sin(t+k)),y=.181+.024*sin(1.8*t+k);
      const wing=.5+.5*cos(t*5.5+k);
      p.object(motif.up,x,y,64,.07*k,wing,-k);
      p.object(motif.down,x,y,64,.07*k,1-wing,-k);
    }
  }
}
