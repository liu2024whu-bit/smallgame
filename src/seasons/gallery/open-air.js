import {cycle,fade,limit,motif as m,seed,tau} from './pigment.js';
import {shine,chase,gleam,glints,petal} from './moments.js';

const {sin,cos,PI}=Math;
const young=[[.465,.406],[.405,.335],[.548,.335],[.481,.245],[.536,.185],[.429,.145],[.476,.112]];
const wall=[[.849,.871],[.735,.711],[.828,.606],[.894,.523],[.854,.425],[.786,.354],[.534,.269],[.455,.213]];
const stairs=[[.687,.908],[.774,.806],[.706,.702],[.749,.634],[.803,.567],[.871,.47],[.844,.374],[.788,.208]];
const lamps=[[.799,.454],[.822,.394],[.552,.383],[.526,.392],[.473,.284]];
const rotors=[[.456,.691,.047],[.567,.787,.024]];
const raindrops=[[.231,.702,.852],[.13,.806,.963],[.296,.552,.824]];
function canopy(p,u){
  // The water reaches the soil first. Catch the light on each new leaf
  // in turn, starting at the branch nearest the soil.
  if(u<.44)waterCan(p,u/.44);
  if(u>.18){
    const t=(u-.18)/.82;
    breeze(p,t);
    gleam(p,[.469,.49],[.477,.107],t,5,.008,28);
  }
  if(u>.49)gleam(p,[.704,.835],[.561,.838],(u-.49)/.51,4,-.013,37);
}
function field(p,u){
  birds(p,u);
  // A gust crosses the yellow field from the path to the nearer flowers.
  for(let i=0;i<(p.small?21:39);i++){
    const z=seed(i+9),q=(u-.13-.45*z)/.42;
    if(q<=0||q>=1)continue;
    const x=.366+.582*z,y=.47+.083*z+.216*seed(i+14);
    p.point(i%3?0:4,x,y-.022*sin(PI*q),14+9*z,fade(q)*.86,1.25);
  }
  if(u>.3)chase(p,[[.796,.507],[.859,.574]],(u-.3)/.7,4,61);
  for(let i=0;i<4;i++)petal(p,m.blush,(u-i*.08)/.76,.236+.29*seed(i),.135,.148,.287,19+6*seed(i),i,.034);
}
function breeze(p,u){
  for(let i=0;i<11;i++){
    const [x,y]=young[i%young.length];
    const v=(u-.29*seed(i))/.71;
    if(v<=0||v>=1)continue;
    const dx=v*(p.look.wind===1?-.35:.31);
    p.point(i%3?5:0,x+dx,y+.091*sin(5*v+i)*v,8+9*seed(i),fade(v),.66);
  }
  chase(p,young,u,4,65);
}
// The waterline ends under the boat. Keep impact rings out of the far bank.
function drop(p,[x,y,floor],u){
  if(u<=0||u>=1)return;
  if(u<.428){
    const t=u/.428;
    p.point(4,x,y+(floor-y)*t*t,15,fade(t),1.7);
  }else{
    const t=(u-.428)/.572;
    p.wave(x,floor,69,t,4);
    if(t>.205)p.wave(x,floor,48,(t-.205)/.795,4,.7);
  }
}
function stroke(p,u,count){
  if(u<=0||u>=1)return;
  const v=1-(1-u)**2;
  for(let j=0;j<count;j++){
    const x=.812+.029*j-.037*v,y=.338+.035*v;
    p.wave(x,y,22,u,4,.82);
    for(let i=0;i<3;i++){
      const r=seed(j*3+i);
      p.point(4,x-.04*r*v,y-(.027+.028*r)*sin(PI*u),8+r*5,fade(u),1.63);
    }
  }
}
// Spiral light around the painted axles, then let the gust reach the yellow plane.
function turn(p,[x,y,r],u){
  if(u<=0||u>=1)return;
  const a=(p.look.wind===1?-1:1)*tau*2.6*(.5-.5*cos(PI*u));
  for(let i=0;i<5;i++){
    const theta=a+i*tau/5,k=.48+.5*sin(theta+1);
    const px=x+r*cos(theta),py=y+r*1.5*sin(theta);
    p.point([0,1,3,5,4][i],px,py,r*740,(.51+.39*k)*fade(u));
    p.point(4,px,py,r*287,fade(u));
  }
  p.star(0,x,y,35,fade(u));
}
function tailwind(p,u){
  // Follow the yellow plane's painted loop, passing behind its wing.
  if(u<=0||u>=1)return;
  const t=u*tau;
  for(let i=0;i<(p.small?9:18);i++){
    const q=u-i*.026;
    if(q<=0||q>=1)continue;
    const rad=q*tau;
    const x=.544+.26*q+.062*sin(rad+.86)*sin(PI*q);
    const y=.337-.109*q+.033*sin(1.35*rad+1);
    p.point(i%3?4:2,x,y,13+4*cos(t),fade(q)*(1-i/18));
  }
}
function longDay(p,u){
  tune(p,u);
  chase(p,[[.286,.472],[.319,.309],[.333,.115]],u/.63,4,91);
  const v=(u-.271)/.729;
  if(v<=0||v>=1)return;
  // Reflections from the glass cross the plate, ending on the ice.
  for(let i=0;i<12;i++){
    const q=(v-.023*i)/.73;
    if(q<=0||q>=1)continue;
    const a=PI*q,x=.314+.371*q+.026*cos(i);
    p.point(i%3?2:4,x,.181+.53*q-.119*sin(a)+.021*sin(i),9+10*seed(177+i),
      fade(q)*(.5+.47*cos(i+v*11)**2));
  }
  if(v>.34)gleam(p,[.31,.819],[.651,.844],(v-.34)/.66,4,-.102,33);
}
function tune(p,u){
  const swing=sin(PI*4*u)*fade(u);
  p.point(2,.32+.037*swing,.173,105,fade(u),1,1);
  for(let i=0;i<3;i++){
    const v=limit((u-.125*i)/.75);
    if(!v||v===1)continue;
    const x=.319+(.329+.131*i)*v;
    const y=.183+.126*v+.054*sin(9*v+i);
    p.star(i?4:2,x,y,29,fade(v));
    p.point(2,x-.018,y,18,fade(v));
  }
}
// Water curves from the tilted spout to the soil. There is no pond on the table.
function waterCan(p,u){
  const a=fade(u);
  for(let i=0;i<7;i++){
    const v=cycle(2.3*u-.097*i);
    const x=.664-.166*v+.006*sin(i*2.1);
    const y=.432-.073*sin(PI*v)+.064*v*v;
    p.point(2,x,y,11,fade(v)*a,1.4);
  }
  p.point(4,.516,.492,43,a,.32,1);
}
function birds(p,u){
  for(let j=0;j<2;j++){
    const v=(u-j*.081)/.914;
    if(v<=0||v>=1)continue;
    const angle=v*PI*11+j;
    const x=.189+.753*v,y=.242+j*.054+.051*sin(v*6+j);
    const d=(34+j*9)*(1-.33*v);
    p.object(cos(angle)>0?m.up:m.down,x,y,d,.102*cos(v*6),fade(v),.92+.079*sin(angle));
  }
}
function lastPage(p,u){
  paperPlane(p,u);
  // A narrow sunbeam crosses the old desks after the plane has passed.
  chase(p,[[.346,.649],[.475,.709],[.422,.521],[.381,.337],[.284,.273]],u,0,65);
  if(u>.24)gleam(p,[.832,.713],[.932,.783],(u-.24)/.76,3,.072,29);
  const n=p.small?13:22;
  for(let i=0;i<n;i++){
    const q=(u-.29*seed(i+127))/.71;
    if(q<=0||q>=1)continue;
    p.point(4,.39-.161*q+.065*seed(i),.72-.39*q+.043*cos(5*q+i),8+9*seed(i+33),fade(q));
  }
}
function paperPlane(p,u){
  if(p.look.sky===8)return gleam(p,[.398,.68],[.195,.259],u,4,.13);
  const wave=PI*u;
  // The first frame starts at the desk. The plane banks into the open left pane.
  const x=.426-.239*u+.143*sin(wave),y=.71-.53*u-.101*sin(4.7*u);
  const angle=Math.atan2(.53+.4747*cos(4.7*u),1.5*(.239-.143*PI*cos(wave)));
  const size=138-114*u;
  p.object(m.plane,x,y,size,angle-.39,fade(u),-1);
  p.point(0,x,y,size*1.59,.38*fade(u),1,1);
}
function butterfly(p,u){
  if(p.look.sky===7)return chase(p,[[.083,.551],[.292,.49],[.469,.745]],u,4,81);
  const x=.12+.391*u+.051*sin(8*u),y=.566-.114*sin(PI*u)+.15*u+.031*cos(6*u);
  const width=.64+.33*cos(29*u+.38*sin(7*u));
  p.object(m.blue,x,y,52+12*sin(PI*u),.24*sin(u*9),fade(u),width);
}
function park(p,u){
  fall(p,m.ginkgo,u,[.169,.083],[.289,.768],6);
  chase(p,lamps,u,0,124);
  // One near leaf turns edge-on and settles just above the bench plank.
  const v=limit(u/.784),angle=PI*v;
  const x=.488-.168*v+.084*sin(2*angle)*(1-v);
  const y=.152+.597*v*v+.031*sin(4*angle);
  p.object(m.ginkgo,x,y,37+19*v,angle*1.45,fade(u),.64+.32*cos(5*angle));
  if(v>.86)p.point(0,x,.754,74,.49*fade(u),.17,1);
}
function fall(p,kind,u,start,end,count){
  for(let i=0;i<count;i++){
    const x=start[0]+.139*seed(i),y=start[1]+.085*seed(i+7);
    const dx=end[0]+.11*seed(i+49)-x,dy=end[1]-y;
    petal(p,kind,(u-.295*seed(i+1))/.705,x,y,dx,dy,26+21*seed(i+3),i,.029);
  }
}
export const openAir={
  arbor:{
    idle(p,t){chase(p,young,cycle(t*.125),4,35);},
    play:canopy,
    touch(p,x,y,u){
      if(x>.585&&y>.285)return gleam(p,[.827,.427],[.665,.43],u,2,-.019,43);
      if(y>.468)chase(p,young,u,5,83);
      else return 'leaf';
    },
  },
  equinox:{
    idle(p,t){p.point(4,.787,.248,129,.21+.102*cos(t*.85),.8,1);},
    play:field,
    touch(p,x,y){return y>.429?'butterfly':x<.29?'flower':'swallow';},
  },
  qingming:{
    idle(p,t){glints(p,.48,.776,.396,.19,t,4,10);},
    play(p,u){
      for(const [i,bead] of raindrops.entries())drop(p,bead,(u-i*.123)/.754);
      if(u>.319)p.wave(.707,.746,82,(u-.319)/.681,4,.58);
      // Only wet highlights on the willow and the quiet water below the bow.
      chase(p,[[.339,.233],[.258,.304],[.16,.424],[.074,.503]],u/.68,4,37);
      if(u>.435){
        const v=(u-.435)/.565;
        p.point(4,.657,.784,96,.43*fade(v),.105,1);
        p.wave(.624,.777,36,v,2,.43);
      }
    },
    touch(p,x,y,u){
      if(x<.348&&y<.824||y<.58)drop(p,[x,y,Math.max(y+.058,.875)],u);
      else if(y<.746&&x>.626)gleam(p,[.63,.572],[.81,.667],u,4,-.057);
      else return 'rain';
    },
  },
  'dragon-boat':{
    window:true,
    idle(p,t){
      glints(p,.735,.344,.423,.061,t,4,23);
      for(let i=0;i<7;i++){
        const v=cycle(t*.63+seed(i));
        p.point(4,.788-.191*v,.337+.013*sin(v*8+i),21,fade(v),.16);
      }
    },
    play(p,u){
      for(let j=0;j<3;j++)stroke(p,(u-j*.28)/.43,5);
      if(u>.53)gleam(p,[.607,.527],[.33,.512],(u-.53)/.47,0,.073);
      for(let i=0;i<3;i++){
        const v=(u-.27*i)/.44;
        if(v<=0||v>=1)continue;
        // Each stroke sheds a shallow V in the narrowing reach of water.
        for(let j=0;j<7;j++){
          const t=v*j/6;
          p.point(4,.797-.222*t,.33-.026*t,22,fade(v),.129);
          p.point(2,.797-.222*t,.331+.043*t,29,fade(v),.095);
        }
      }
    },
    touch(p,x,y,u){
      if(y>.43||x<.48)return 'bamboo';
      if(y<.252)return 'swallow';
      stroke(p,u,3);
    },
  },
  'childrens-day':{
    idle(p,t){p.star(4,.827,.211,32,.57+.26*cos(2.4*t));},
    play(p,u){
      turn(p,rotors[1],u/.49);
      turn(p,rotors[0],(u-.176)/.527);
      if(u>.393)gleam(p,[.456,.691],[.649,.33],(u-.393)/.421,4,.059);
      tailwind(p,(u-.545)/.455);
    },
    touch(p,x,y,u){
      if(y>.538)turn(p,rotors[x>.524?1:0],u);
      else gleam(p,[.592,.378],[.829,.213],u,0,.067);
    },
  },
  solstice:{
    window:true,
    idle(p,t){
      p.point(2,.31,.161,75,.34+.138*sin(t*1.91),1,1);
      p.star(4,.331,.097,23,.563+.32*cos(t*1.91));
    },
    play:longDay,
    touch(p,x,y,u){
      if(y>.576)chase(p,[[.374,.736],[.491,.708],[.707,.659]],u,4,101);
      else tune(p,u);
    },
  },
  autumn:{
    idle(p,t){p.point(0,.472,.283,92,.29+.17*sin(t*2),1,1);},
    play:park,
    touch(p,x,y,u){
      if(y>.25&&y<.592&&x>.419)chase(p,lamps,u,0,92);
      else return 'ginkgo';
    },
  },
  national:{
    idle(p,t){p.point(0,.786,.316,144,.23+.075*sin(t),1,1);},
    play(p,u){
      chase(p,wall,u,0,88);
      // The nearest tower is in full sun; successive ridges soften into blue.
      for(let j=0;j<3;j++){
        const q=(u-.11*j)/.77;
        if(q>0&&q<1)p.point(j===2?4:0,.781-.114*j,.322-.057*j,153-29*j,.51*fade(q),.47,1);
      }
      if(u>.47)gleam(p,[.531,.278],[.452,.199],(u-.47)/.53,4,.016,27);
      if(u>.19)fall(p,m.maple,(u-.19)/.81,[.039,.105],[.413,.791],4);
    },
    touch(p,x,y,u){if(x<.359)return 'maple';chase(p,wall,u,0,101);},
  },
  chongyang:{
    idle(p,t){p.point(0,.285,.209,191,.41+.083*sin(t*1.7),.71,1);},
    play(p,u){
      chase(p,stairs,u,0,81);
      if(u>.47){
        const q=(u-.47)/.53;
        gleam(p,[.881,.158],[.667,.164],q,0,.083,27);
        p.point(0,.785,.266,131,.57*fade(q),.68,1);
      }
      for(let i=0;i<6;i++){
        const q=(u-i*.09)/.47;
        if(q>0&&q<1)p.point(0,stairs[i][0],stairs[i][1]-.018,66-4*i,.84*fade(q),.19);
      }
      for(let i=0;i<9;i++)petal(p,m.gold,(u-.029*i)/.769,.145,.689,.327+.189*seed(i),-.123,12+10*seed(i),i,.183);
    },
    touch(p,x,y,u){
      if(x>.544)chase(p,stairs,u,0,81);
      else if(y>.384)return 'gold';
      else shine(p,.29,.216,208,.71*fade(u));
    },
  },
  graduation:{
    window:true,
    idle(p,t){p.point(0,.369,.738,246,.216+.041*cos(1.7*t),.5,1);},
    play:lastPage,
    touch(p,x,y,u){
      if(x>.734&&y>.512)return 'flower';
      if(y>.512)return gleam(p,[.317,.727],[.446,.674],u,0,-.031,61);
      paperPlane(p,u);
    },
  },
  journey:{
    window:true,
    idle(p,t){glints(p,.732,.419,.423,.073,t,4);},
    play(p,u){
      const x=.874-.124*u;
      p.wave(x,.422,47,u,4);
      for(let i=0;i<15;i++){
        const q=limit(u*1.46-i*.031);
        p.point(4,.859-.345*q,.427+.028*sin(i*2.4+q*6),17+seed(i)*13,fade(q),.173);
      }
      shine(p,.872,.371,86,fade(u),4);
      // A passing patch of sunlight moves over the bench in the opposite
      // direction to the water, leaving the sea behind the window frame.
      for(let j=0;j<7;j++){
        const q=(u-.049*j)/.704;
        if(q<=0||q>=1)continue;
        const y=.829+.081*seed(j);
        p.point(0,.348+.081*seed(j)+.426*q,y,86,.5*fade(q),.64,1);
      }
      if(u>.36)gleam(p,[.315,.598],[.358,.657],(u-.36)/.64,0,.021,39);
    },
    touch(p,x,y,u){
      if(y<.324&&x>.433)return 'swallow';
      if(y>.324&&y<.512&&x>.411)return 'wake';
      chase(p,[[.174,.781],[.287,.627],[.865,.381]],u,0,97);
    },
  },
  ordinary:{
    idle(p,t){p.point(0,.363,.408,133,.29+.084*cos(t*1.45),.94,1);},
    play(p,u){
      butterfly(p,u);
      if(u<.62)chase(p,[[.069,.522],[.164,.519],[.215,.462],[.306,.594]],u/.62,4,58);
      if(u>.381){
        const q=(u-.381)/.619;
        gleam(p,[.611,.792],[.7,.791],q,0,.134,25);
        p.point(0,.435,.759,138,.48*fade(q),.26,1);
      }
      petal(p,m.blush,(u-.206)/.794,.596,.471,-.071,.319,24,.8,.011);
    },
    touch(p,x,y,u){
      if(x>.325&&x<.582&&y>.602)shine(p,.472,.756,101,.63*fade(u));
      else return x<.285?'flower':'butterfly';
    },
  },
};
