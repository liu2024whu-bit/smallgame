import {cycle,fade,limit,motif,seed} from './pigment.js';
import {shine,chase,glints,petal,flurry,gleam} from './moments.js';

const {sin,cos,PI}=Math;
const plum=[[.169,.532],[.251,.584],[.31,.545],[.463,.517]];
const quay=[[.621,.35],[.652,.347],[.682,.346],[.716,.345],[.742,.349],[.766,.351],[.803,.338],[.84,.294],[.936,.285]];
const riverLights=quay.slice(2);
const street=[[.695,.188],[.976,.295],[.792,.386],[.61,.47],[.541,.54],[.51,.502],[.466,.607]];
const rabbit=[[.231,.332],[.277,.451],[.281,.623],[.228,.66],[.27,.686]];
const stars=[[.641,.166],[.691,.206]];
const blossoms=[[.344,.875],[.45,.814]];
const branches=[[.395,.619],[.502,.53],[.461,.325],[.427,.069]];
const gate=[[.213,.446],[.223,.358],[.183,.287],[.126,.264],[.082,.303],[.05,.392]];
function ramLight(p,u){
  // The gold foil spirals inward. From there the light crosses to the bridge.
  for(let j=0;j<(p.small?11:19);j++){
    const q=(u-j*.007)/.392;
    if(q<=0||q>=1)continue;
    const a=q*9.66-1.03,r=.141*(1-q)+.008;
    const x=.35+r*.667*cos(a),y=.294+r*sin(a);
    if(!j)shine(p,x,y,93,fade(q));
    else p.point(j%4?0:4,x,y,19-.58*j,fade(q)*(1-j/19));
  }
  for(let j=0;j<4;j++){
    const v=(u-.09*j)/.73;
    petal(p,j===2?motif.rose:motif.blush,v,.202+.31*seed(21+j),.046,.19,.62+.21*seed(44+j),19+2*j,j,.017);
  }
  for(let i=0;i<6;i++){
    const v=(u-.378-i*.048)/.382;
    if(v<=0||v>=1)continue;
    const x=quay[i][0];
    for(let j=0;j<6;j++){
      const d=seed(21*i+j);
      p.point(0,x+.007*sin(18*v+j),.473+.16*d,29+34*d,fade(v)*(.57+.32*sin(j+15*v)),.118);
    }
  }
}
function wool(p,u){
  // A warm core appears under the translucent paper before touching the red knot.
  p.point(0,.31,.502,296,.56*fade(u),.79,1);
  p.point(4,.298,.553,159,.39*fade(u),1,1);
  p.point(0,.382,.275,169,.63*fade(u-.1),.86,1);
  chase(p,plum,u,0,68);
}
function windows(p,lamps,t){
  for(const [i,[x,y]] of lamps.entries()){
    const strength=.36+.37*(.5+.5*sin(t*1.8-i*.57))**3;
    p.point(0,x,y,i===0&&lamps===street?201:lamps===quay&&i<6?31:69,strength,1,1);
  }
}
function bunny(p,u){
  const a=fade(u);
  p.point(0,.299,.627,224,.57*a,.81,1);
  p.point(4,.303,.64,107,.37*a,.92,1);
  p.point(1,.298,.384,98,.52*a,.78,1);
  chase(p,rabbit,u,0,63);
}
function reflect(p,u,x,y,ink){
  p.wave(x,y,75,u,ink);
  if(u>.22)p.wave(x,y,56,(u-.22)/.78,ink,.74);
}
// Pass the shuttle in from opposite ends of the actual arch.
// The threads are independent flecks, with a little depth between crossings.
function weave(p,u,short=false){
  const theta=limit(u/.73),progress=theta*theta*(3-2*theta);
  const gain=fade(u),n=short?4:p.small?29:51;
  for(const hand of [-1,1]){
    for(let j=0;j<n;j++){
      const q=(1-j/n)*progress;
      const arch=sin(PI*.5*q),pass=sin(11.7*q)*sin(PI*q);
      const ink=hand<0?0:2;
      const x=.673+hand*.176*(1-q);
      const y=.614-.104*arch+.023*hand*pass;
      if(!j){
        p.star(ink,x,y,43,gain*(1-progress**8));
      }else if(p.look.flow!==4){
        const scatter=seed(j)-.5;
        p.point(j%5?ink:4,x+.009*scatter,y+.016*(seed(39+j)-.5),9+9*seed(j+1),
          (.61+.32*cos(j*2.4+u*6))*gain*limit(progress*6));
        if(!short&&j%4===1){
          // A second, intermittent filament crosses the first like woven silk.
          p.point(4,x,y-.045*hand*pass,8,.76*gain*limit(progress*6));
        }
      }
    }
  }
  const joined=fade((u-.56)/.44);
  shine(p,.673,.51,113,joined*.74,4);
  if(!short&&u>.61)reflect(p,(u-.61)/.39,.685,.711,4);
}
function descent(p,u){
  if(u<=0||u>=1)return;
  for(const [i,[x,y]] of stars.entries()){
    const side=i?1:-1;
    for(let j=0;j<(p.small?16:28);j++){
      const v=(u-j*.009)/.74;
      if(v<=0||v>=1)continue;
      const dx=(.673+.176*side-x)*v;
      const px=x+dx+.062*side*sin(PI*v);
      const py=y+(.614-y)*v*v;
      const a=fade(v)*(1-j/28);
      if(!j)p.star(i?2:0,px,py,39,a);
      else p.point(j%4?(i?2:0):4,px+.018*(seed(j)-.5),py,13-j*.25,a);
    }
  }
}
function twinLights(p,u){
  for(const [i,[x,y]] of stars.entries()){
    const v=sin(PI*u);
    p.star(i?2:0,x,y,58,fade(u));
    p.star(i?2:0,x+(.666-x)*v,y+(.187-y)*v-.014*sin(u*2*PI),37,fade(u));
  }
}
function bridgeReflected(p,u){
  if(u<=0||u>=1)return;
  // An inverted arch appears only after the threads meet. Short ripples
  // break up the reflection before reaching the two floating lights.
  const n=p.small?16:31;
  for(let i=0;i<n;i++){
    const d=2*i/(n-1)-1;
    const t=(u-.36*Math.abs(d))/.64;
    if(t<0||t>1)continue;
    const x=.673+.089*d+.003*sin(14*t+i);
    const y=.695+.122*(1-d*d)+.012*sin(11*t+3*i)+.04*t;
    p.point(i%2?0:2,x,y,21+23*seed(i+16),fade(t)*.95,.131);
  }
  if(u>.3)chase(p,blossoms,(u-.3)/.7,0,104);
}
function moonlight(p,t){
  glints(p,.345,.603,.095,.171,t,0,28);
  p.point(4,.332,.2,292,.24+.08*cos(1.1*t),.94,1);
}
function osmanthus(p,u){
  for(let j=0;j<9;j++){
    const v=limit((u-.033*j)/.736);
    const x=.573+.309*seed(j+5),y=.063+.174*seed(j+17);
    // The closest blossom comes to rest in the teacup.
    const cup=j===0;
    petal(p,motif.gold,v,x,y,(cup?.44:.32+.35*seed(j+4))-x,(cup?.775:.65)-y,
      cup?33:18+8*seed(j),j,.021);
  }
  p.point(0,.44,.778,113,.69*fade((u-.629)/.371),.24,1);
  if(u>.48)reflect(p,(u-.48)/.52,.343,.707,0);
}
function moonCup(p,u){
  const v=(u-.318)/.682;
  if(v<=0||v>=1)return;
  // Moonlight breaks on the lake in short horizontal strokes, then in the tea.
  for(let j=0;j<(p.small?18:31);j++){
    const q=(v-.26*seed(26+j))/.74;
    if(q<=0||q>=1)continue;
    const x=.34+.076*(seed(j)-.5)*q+.008*cos(8*q+j);
    p.point(j%4?0:4,x,.588+.2*q,33+23*q,fade(q)*.86,.108);
  }
  if(v>.53)p.wave(.437,.78,28,(v-.53)/.47,0,.88);
}
function trickOrTreat(p,u){
  // First the lantern, then two tiny catchlights. A last glint curls around
  // the striped sweet, leaving the facial features unpainted.
  chase(p,[[.913,.151],[.456,.22],[.329,.594],[.454,.598],[.379,.737]],u,0,146);
  if(u>.49)chase(p,[[.504,.49],[.551,.524],[.673,.691]],(u-.49)/.51,5,38);
  if(u>.61){
    for(let i=0;i<13;i++){
      const v=(u-.61-.008*i)/.294;
      if(v<=0||v>=1)continue;
      const a=PI*v*3.68,r=.023*v;
      p.point(i%3?0:4,.691+r*cos(a),.688+1.5*r*sin(a),15-i*.45,fade(v));
    }
  }
}
function wick(p,x,y,t){
  const flicker=.82+.096*sin(7*t)+.063*sin(17*t+.32);
  p.point(0,x,y,156,flicker*.81,.96,1);
  p.point(4,x+.0017*sin(t*5),y,22,flicker,2.4);
}
function starTree(p,t){
  // The illustrated ornaments are stationary. Follow both turns of the ribbon.
  for(let j=0;j<32;j++){
    const q=j/31;
    const x=.426+(.038+.132*q)*sin(q*13-.5);
    const y=.139+.583*q;
    const a=(.53+.47*cos(t*2.5-j*.6))**2;
    p.point(j%3?0:4,x,y,13+seed(j)*9,.18+.72*a);
  }
  chase(p,gate,cycle(t*.118),0,40);
  for(const [i,[x,y]] of branches.entries()){
    shine(p,x,y,i===3?99:70,.27+.12*cos(t*1.73+i),0);
  }
}
function snowPath(p,u){
  if(u<=0||u>=1)return;
  // Warm pools under the garden lanterns show through the falling snow.
  const pins=[[.94,.785],[.735,.652],[.576,.787],[.129,.625],[.393,.621]];
  chase(p,pins,u,0,83);
  for(let i=0;i<pins.length-1;i++){
    const [x,y]=pins[i],a=fade((u-.12*i)/.64);
    p.point(0,x,y+.058,92,.63*a,.25,1);
    p.point(4,x,y,21,a);
  }
}
function ribbon(p,u){
  if(u<.27)return;
  const q=(u-.27)/.73;
  gleam(p,[.608,.532],[.799,.715],q/.64,1,.089,34);
  if(q>.44){
    const t=(q-.44)/.56;
    shine(p,.796,.703,85,.92*fade(t));
    chase(p,[[.789,.638],[.834,.57],[.894,.583],[.847,.776],[.865,.887]],t,1,51);
    p.point(0,.474,.704,127,.69*fade(t),.23,1);
  }
}
function treeTop(p,u){
  snowPath(p,u/.68);
  chase(p,branches,u,0,106);
  const a=sin(PI*limit((u-.49)/.51));
  p.point(0,.427,.069,191,.41*a*a,1,1);
  p.star(4,.427,.069,81,.38*a*a);
  if(u<.54)return;
  for(let i=0;i<(p.small?15:29);i++){
    const v=limit((u-.54-seed(i)*.103)/.357);
    const x=.427+(seed(i+5)-.5)*.59*v;
    const y=.071+v*v*(.228+.33*seed(i+23))-.047*sin(v*PI);
    p.point(i%3?0:4,x,y,10+4*seed(i),fade(v),1+v*.7);
  }
}
export const festivalNights={
  spring:{
    idle(p,t){
      glints(p,.68,.456,.074,.141,t,0);
      glints(p,.844,.485,.109,.214,t,0);
      windows(p,quay,t);
      p.point(0,.312,.518,251,.28+.061*cos(t*1.4),.87,1);
    },
    play(p,u){
      wool(p,u);
      ramLight(p,u);
      chase(p,quay,(u-.29)/.71,0,77);
      if(u>.47)reflect(p,(u-.47)/.53,.681,.545,0);
    },
    touch(p,x,y,u){
      if(x<.17||y<.128&&x<.52)return 'flower';
      if(x<.55)wool(p,u);
      else if(y>.433&&y<.709&&x>.725)return 'reflection';
      else chase(p,riverLights,u,0,71);
    },
  },
  lantern:{
    idle(p,t){
      windows(p,street,t);
      p.point(0,.304,.637,212,.24+.079*cos(t*1.82),.79,1);
    },
    play(p,u){
      chase(p,street,u/.77,0,128);
      if(u>.34)bunny(p,(u-.34)/.66);
      if(u>.45){
        gleam(p,[.701,.81],[.536,.879],(u-.45)/.29,0,-.02,33);
        chase(p,[[.703,.807],[.55,.877],[.455,.786],[.392,.869],[.209,.847]],(u-.45)/.55,0,73);
        petal(p,motif.blush,(u-.54)/.46,.12,.435,.177,.499,31,.3,.012);
      }
      shine(p,.695,.188,252,.63*fade(u/.6));
    },
    touch(p,x,y,u){
      if(x<.159||y>.795)return 'flower';
      if(x<.461)bunny(p,u);
      else chase(p,street,u,0,155);
    },
  },
  qixi:{
    idle(p,t){
      for(const [i,[x,y]] of stars.entries())p.star(i?2:0,x,y,49+9*cos(2*t+i*3),.86);
      for(const [i,[x,y]] of blossoms.entries()){
        p.point(0,x,y,83,.47+.15*cos(t*2+i),1,1);
        p.wave(x,y+.035,54,cycle(t*.271+i*.51),0,.66);
      }
      glints(p,.685,.663,.055,.328,t,2);
    },
    play(p,u){
      descent(p,u/.43);
      if(u>.259)weave(p,(u-.259)/.741);
      bridgeReflected(p,(u-.708)/.292);
    },
    touch(p,x,y,u){
      if(y<.41)twinLights(p,u);
      else if(y<.712)weave(p,u,true);
      else if(x>.195){
        reflect(p,u,x,y,2);
        if(x<.57)chase(p,blossoms,u,0,102);
      }else return 'leaf';
    },
  },
  'mid-autumn':{
    idle:moonlight,
    play(p,u){
      p.point(0,.338,.198,322,.48*fade(u),1,1);
      osmanthus(p,u);
      moonCup(p,u);
    },
    touch(p,x,y,u){
      if(y>.754&&x>.348&&x<.533)return 'steam';
      if(y>.575&&y<.784&&x>.12)return 'reflection';
      if(y>.782)chase(p,[[.63,.779],[.727,.732],[.521,.759]],u,0,79);
      else return 'moon';
    },
  },
  'christmas-eve':{
    idle(p,t){
      wick(p,.484,.428,t);
      p.point(0,.591,.578,76,.23+.106*cos(3*t),1,1);
    },
    play(p,u){
      ribbon(p,u);
      flurry(p,u,0,.279,.949);
      shine(p,.484,.423,137,.92*fade(u));
      chase(p,[[.578,.573],[.671,.634],[.802,.638],[.794,.842]],u,0,81);
      p.point(0,.107,.573,116,fade((u-.39)/.61),1,1);
    },
    touch(p,x,y,u){
      if(x<.3||y<.25)return 'snow';
      if(x<.54)shine(p,.484,.421,168,fade(u));
      else chase(p,[[.586,.591],[.66,.622],[.797,.631]],u,0,121);
    },
  },
  christmas:{
    idle:starTree,play:treeTop,
    touch(p,x,y,u){
      if(x>.715)return chase(p,[[.817,.399],[.738,.638],[.882,.787]],u,0,153);
      if(x<.202)return chase(p,gate,u,0,94);
      chase(p,branches,u,0,131);
    },
  },
  halloween:{
    idle(p,t){
      const a=.51+.15*sin(3.7*t)+.077*cos(11*t);
      for(const x of [.318,.451])p.point(0,x,.591,106,a,.88,1);
      p.point(0,.381,.739,175,a,.401,1);
    },
    play:trickOrTreat,
    touch(p,x,y,u){
      if(x<.149)return 'maple';
      if(x>.455&&x<.664&&y<.602)chase(p,[[.509,.494],[.55,.523]],u,5,39);
      else if(x>.55)chase(p,[[.633,.71],[.682,.693],[.713,.724]],u,6,64);
      else return 'wisp';
    },
  },
};
