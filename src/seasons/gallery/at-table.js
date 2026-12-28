import {cycle,fade,limit,motif as m,seed} from './pigment.js';
import {shine,chase,gleam,plume,petal,flurry} from './moments.js';

const {sin,cos,PI}=Math;
const dates=[[.698,.488],[.6,.448],[.465,.405],[.336,.44],[.38,.531],[.58,.604]];
const windows=[[.581,.154],[.63,.129],[.655,.141],[.805,.066]];
const oranges=[[.666,.615],[.714,.697],[.761,.717]];
const iris=[[.347,.367],[.207,.232],[.138,.442],[.124,.754]];
function frost(p,u){
  for(let j=0;j<(p.small?15:29);j++){
    const v=(u-.383*seed(j+89))/.617;
    if(v<=0||v>=1)continue;
    const a=(.246+1.46*seed(j+53))*PI;
    const x=.533+.221*cos(a),y=.278+.269*sin(a);
    // Keep each bead above the sill, with a brighter lower edge as it falls.
    const bottom=.603-y;
    const drop=Math.min(bottom,.037+.304*seed(j+47))*v*v;
    p.point(j%3?4:2,x,y+drop,12+8*seed(j),fade(v)*.78,1+.86*v);
  }
}
function lattice(p,u){
  // Follow the diagonal strips of pastry without tracing over the painted rim.
  const ribs=[[[.351,.487],[.576,.257]],[[.474,.613],[.683,.403]],
    [[.392,.324],[.594,.532]],[[.511,.244],[.725,.445]]];
  for(let i=0;i<ribs.length;i++){
    const v=(u-.127*i)/.613;
    if(v>0&&v<1)gleam(p,...ribs[i],v,0,.018,26);
  }
  if(u>.51)shine(p,.361,.269,89,.63*fade((u-.51)/.49));
}
function curtain(p,u){
  gleam(p,[.94,.268],[.723,.59],u/.68,0,.015,31);
  for(let j=0;j<(p.small?12:21);j++){
    const q=(u-.34*seed(534+j))/.66;
    if(q<=0||q>=1)continue;
    const x=.737-.46*q+.11*seed(j+445);
    const y=.409+.112*seed(j+13)+.226*q*q+.035*cos(7*q+j);
    p.point(j%3?0:4,x,y,8+11*seed(j),fade(q)*(.79+.19*sin(18*q+j)));
  }
  if(u>.48)gleam(p,[.195,.809],[.038,.831],(u-.48)/.52,0,.012,32);
}
function leavesOfLight(p,u){
  const q=sin(PI*u);
  for(let j=0;j<6;j++){
    const z=seed(j+299);
    p.point(0,.177+z*.185+.073*q,.445+.225*seed(j+9)-.051*q,48+z*53,fade(u)*.36,.46,1);
  }
  if(u<.53)gleam(p,[.638,.422],[.777,.569],u/.53,0,.086,26);
  if(u>.638)chase(p,[[.295,.644],[.328,.666],[.351,.621]],(u-.638)/.362,4,69);
}
const carnations=[[.103,.334],[.14,.122],[.242,.259],[.322,.093],[.447,.208]];
const daisies=[[.772,.519],[.706,.436],[.653,.597],[.56,.54],[.484,.616]];
const petals=[m.blush,m.rose,m.blush];
const flames=[[.464,.107],[.538,.069],[.611,.098]];
const green=[[.725,.692],[.746,.67],[.77,.708],[.744,.733]];
const clove=[[.665,.315],[.627,.368],[.597,.47],[.688,.579],[.767,.639]];
const radio=[[.232,.614],[.291,.617],[.37,.599],[.43,.584],[.49,.574]];
const tickets=[[.194,.622],[.232,.777],[.438,.563]];
const buds=[[.583,.52],[.677,.631]];
const rose=[...buds,[.819,.777]];
const snowHouses=[[.401,.321],[.471,.323],[.556,.393],[.675,.372]];
function ladle(p,u){
  gleam(p,[.949,.211],[.688,.49],u/.48,0,.009,39);
  if(u>.26){
    const v=(u-.26)/.74;
    // The ripple stops at the porcelain rim; a second glint reaches its glaze.
    p.wave(.644,.503,47,v,0,.91);
    if(v>.16)p.wave(.644,.503,39,(v-.16)/.84,4,.78);
    chase(p,[[.65,.719],[.5,.789],[.462,.742],[.372,.715]],v,0,56);
  }
}
function reunion(p,u){
  // The firework stays behind the centre pane. Warm light catches the pleats.
  for(let i=0;i<(p.small?18:32);i++){
    const v=(u-.17*seed(i+19))/.57;
    if(v<0||v>1)continue;
    const a=2.4*i,r=(.026+.036*seed(i+11))*(1-(1-v)**3);
    const x=.569+.66*r*cos(a),y=.112+r*sin(a)+.043*v*v;
    p.point(i%3===0?1:0,x,y,12,fade(v)*.94);
    if(i%3===0)p.point(4,x,y,21,.59*fade(v),1.13,1);
  }
  if(u>.24){
    const v=(u-.24)/.76;
    chase(p,[[.332,.401],[.44,.329],[.566,.355],[.709,.414],[.628,.47],[.471,.479]],v,0,80);
    gleam(p,[.255,.426],[.797,.468],v,4,-.169,29);
  }
}
function florist(p,u){
  // Warm light comes in through the shop door; a petal lands in the sun.
  const v=limit(u/.77);
  p.point(0,.351,.761,243,.46*fade(v),.34,1);
  for(let i=0;i<(p.small?12:22);i++){
    const q=(u-.23*seed(i+38))/.77;
    if(q<=0||q>=1)continue;
    const x=.348+.136*seed(i*2)+.061*q;
    const y=.686-.36*seed(i*2+1)-.111*q+.033*cos(q*5+i);
    p.point(i%2?4:0,x,y,7+seed(i+12)*13,fade(q)*(.61+.25*cos(13*q+i)));
  }
  gleam(p,[.363,.385],[.426,.371],u/.48,0,.043,29);
  petal(p,m.rose,u,.551,.496,-.222,.337,36,1,.054);
}
function warm(p,x,y,t,h){
  plume(p,x,y,cycle(t*.173),h,.029);
  plume(p,x+.041,y-.019,cycle(t*.173+.49),h*.76,-.023);
}
function flamesAt(p,t){
  for(const [i,[x,y]] of flames.entries()){
    const wavering=.72+.13*sin(i*3+t*5.8)+.08*sin(12*t+i);
    p.point(0,x,y,97,wavering,1,1);
    p.point(4,x+.0019*sin(i+t*5),y,19,wavering,2.37);
  }
}
// A few petals leave the flower heads at different times. Only a fold
// or the edge of the ribbon sparkles, never an unrelated floating shape.
function flowers(p,heads,u,count=10){
  for(let i=0;i<count;i++){
    const [x,y]=heads[i%heads.length],v=(u-.32*seed(i))/.68;
    const dx=(x>.5?-1:1)*(.149+.19*seed(i+27));
    petal(p,petals[i%3],v,x,y,dx,.235+.096*seed(i+1),20+28*seed(i+7),i,.143);
  }
}
function leafInBook(p,u){
  // The ticket stubs stay put. A second ginkgo turns over, carried out of the page.
  const v=limit(u/.88),x=.443+.111*sin(v*PI)+.383*v;
  const y=.551-.303*v-.19*sin(PI*v);
  p.object(m.ginkgo,x,y,69-51*v,1.4*v+sin(7*v),fade(v),.69+.288*cos(8*v));
  p.point(0,x,y,82,.45*fade(v),.72,1);
  p.point(0,.907,.211,97,fade((u-.56)/.44),.49,1);
}
function scan(p,u){
  // The cursor follows the tilted dial, between the two brass knobs.
  const v=limit(u/.75),run=v+.08*sin(3*PI*v);
  const x=.286+.145*run,y=.618-.034*run;
  p.point(0,x,y,67,fade(v),.8,1);
  p.point(4,x,y,7,fade(v),4.1);
  if(u>.25)gleam(p,[.312,.424],[.686,.273],(u-.25)/.75,0,.062);
}
function broadcast(p,u){
  scan(p,u);
  chase(p,radio,u/.77,0,41);
  // A tuning lamp settles as a patterned highlight crosses the woven grille.
  for(let i=0;i<13;i++){
    const q=(u-.27-.017*i)/.5;
    if(q<=0||q>=1)continue;
    const x=.204+.022*i,y=.456-.067*(x-.2);
    const life=fade(q)*(.48+.52*sin(i*1.53+q*10)**4);
    p.point(i%5?0:4,x,y,11,life,1+4*life);
  }
  if(u>.56)gleam(p,[.575,.542],[.712,.509],(u-.56)/.44,4,-.031,27);
}
function cinema(p,u){
  const light=fade(u)*(.89+.073*sin(83*u));
  p.point(4,.479,.172,146,light,.83,1);
  for(let i=0;i<32;i++){
    const z=seed(i),r=limit((u-.17*seed(i+28))/.83);
    const y=.173+(.23*z-.126)*r;
    p.point(i%2?3:4,.479+.508*r,y,13+z*18,fade(r)*.76,1,1);
  }
  if(u<.61)chase(p,[[.242,.088],[.883,.275],[.479,.17]],u/.61,0,72);
  if(u>.31){
    const t=(u-.31)/.69;
    gleam(p,[.299,.687],[.482,.632],t/.66,0,.007,36);
    if(t>.38)gleam(p,[.363,.755],[.563,.784],(t-.38)/.62,0,.006,38);
    chase(p,[[.407,.713],[.46,.806]],t,0,95);
  }
}
function wishes(p,u){
  // Light catches the pleats of the cream and the bow on the parcel.
  if(u>.274){
    const v=(u-.274)/.726;
    for(let j=0;j<13;j++){
      const q=(v-j*.034)/.59;
      if(q<=0||q>=1)continue;
      const a=PI*j/12;
      p.point(j%3?0:6,.525-.176*cos(a),.384+.058*sin(a),32,.87*fade(q),.89);
    }
    if(v>.41)chase(p,[[.852,.564],[.904,.624],[.945,.581],[.91,.745]],(v-.41)/.59,0,86);
  }
}
function pencils(p,u){
  gleam(p,[.45,.819],[.213,.868],u/.48,0,.005,24);
  if(u>.34)gleam(p,[.233,.809],[.483,.649],(u-.34)/.66,0,-.009,31);
  // A separate catch on the pull chain reaches the bulb before the page.
  if(u<.411)chase(p,[[.553,.41],[.553,.299],[.553,.231],[.639,.21]],u/.411,0,52);
}
function lesson(p,u){
  chase(p,daisies,u/.69,0,78);
  bloomInBook(p,u,true);
  // Chalk dust is visible only in the slant of sunlight on the board.
  for(let i=0;i<(p.small?13:22);i++){
    const q=(u-.3*seed(71+i))/.7;
    if(q<=0||q>=1)continue;
    const x=.393+.103*seed(i+3)+.056*q;
    const y=.054+.144*q+.054*seed(i+17);
    p.point(4,x,y,6+11*seed(i+21),fade(q)*(.74+.24*cos(q*9+i)));
  }
  if(u>.56)gleam(p,[.443,.715],[.195,.644],(u-.56)/.44,0,.002,36);
}
function bloomInBook(p,u,teachers){
  const start=teachers?[.56,.543]:[.629,.504],target=teachers?[.31,.753]:[.323,.638];
  const q=.5-.5*cos(PI*limit(u/.78));
  const x=start[0]+(target[0]-start[0])*q,y=start[1]+(target[1]-start[1])*q-.19*sin(PI*q);
  const k=fade(u);
  // A daisy on the page is assembled from small, hand-painted petals.
  const n=teachers?9:7;
  for(let i=0;i<n;i++){
    const a=i*2*PI/n+2.6*q,r=.014+.002*cos(4*a);
    p.object(m.blush,x+r*sin(a),y-r*1.5*cos(a),26+9*q,a+.65,k,.68);
  }
  p.point(0,x,y,27,k);
  p.point(0,x,y,76,k*.41,.66,1);
}
export const atTable={
  laba:{
    window:true,
    idle(p,t){warm(p,.47,.393,t,.268);},
    play(p,u){
      ladle(p,u);
      chase(p,dates,u,0,55);
      plume(p,.52,.389,u,.337,.084);
      p.point(4,.761,.377,139,.44*fade(u),.62,1);
    },
    touch(p,x,y,u){
      if(x<.21)return chase(p,[[.123,.123],[.185,.151],[.107,.841]],u,0,67);
      if(y<.234)return 'snow';
      if(x>.687||y<.48)return 'steam';
      chase(p,dates,u,0,78);
    },
  },
  eve:{
    window:true,
    idle(p,t){
      warm(p,.512,.356,t,.367);
      p.point(0,.803,.067,191,.38+.09*cos(2.2*t),.91,1);
    },
    play(p,u){
      reunion(p,u);
      chase(p,windows,u,0,98);
      plume(p,.504,.386,u,.36,.069);
      for(const x of [.319,.722])p.point(0,x,.64,211,.46*fade(u),.92,1);
    },
    touch(p,x,y,u){
      if(x<.271&&y<.554)chase(p,[[.095,.1],[.211,.189],[.129,.481]],u,0,72);
      else if(y<.245)chase(p,windows,u,0,131);
      else return 'steam';
    },
  },
  'winter-solstice':{
    window:true,
    idle(p,t){warm(p,.685,.295,t,.28);},
    play(p,u){
      for(let i=0;i<6;i++){
        const r=seed(i);
        petal(p,m.gold,(u-.061*i)/.61,.166,.854,.273+r*.39,-.258-.09*r,16+11*r,i,.167);
      }
      if(u>.21)plume(p,.663,.325,(u-.21)/.79,.308,.058);
      gleam(p,[.912,.144],[.713,.473],u/.71,4,-.014,28);
      if(u>.469){
        const v=(u-.469)/.531;
        p.wave(.652,.565,38,v,0,.69);
        chase(p,[[.586,.582],[.532,.652],[.442,.507],[.691,.666]],v,0,55);
      }
    },
    touch(p,x,y,u){
      if(x<.34&&y>.653)return 'gold';
      if(x>.587&&y<.49)return 'steam';
      chase(p,[[.427,.547],[.537,.682],[.741,.699],[.818,.594]],u,0,81);
    },
  },
  thanks:{
    window:true,
    idle(p,t){warm(p,.472,.4,t,.239);},
    play(p,u){
      lattice(p,u);
      chase(p,clove,u,0,85);
      plume(p,.497,.46,u,.319,.083);
      for(let j=0;j<17;j++){
        const v=(u-seed(j+75)*.31)/.69;
        if(v>0&&v<1)p.point(4,.304+.384*seed(j),.31+.28*v,11,fade(v));
      }
    },
    touch(p,x,y,u){
      if(x<.277)return 'maple';
      if(x>.653)chase(p,clove,u,0,97);
      else return 'steam';
    },
  },
  'start-winter':{
    window:true,
    idle(p,t){warm(p,.807,.48,t,.35);},
    play(p,u){
      frost(p,u);
      flurry(p,u,.342,.732,.477);
      chase(p,snowHouses,u,0,97);
      p.point(0,.736,.841,289,.39*fade(u),.62,1);
    },
    touch(p,x,y,u){
      if(x>.68&&y>.45)return 'steam';
      if(y>.577)gleam(p,[.161,.614],[.573,.83],u,0,.079);
      else if(y<.547&&x>.33&&x<.72)chase(p,snowHouses,u,0,121);
      else return 'snow';
    },
  },
  birthday:{
    window:true,
    idle:flamesAt,
    play(p,u){
      for(const [j,[x,y]] of flames.entries()){
        const v=(u-.085*j)/.83;
        if(v<=0||v>=1)continue;
        p.point(0,x,y,179,.77*fade(v/.46),1,1);
        for(let i=0;i<12;i++){
          const q=limit((v-.16*seed(i))/.84);
          const r=(.114+.126*seed(i+2))*sin(q*1.82);
          const px=x+r*cos(i*2.4+j),py=y+.55*q*q-.05*sin(PI*q)+.11*r*sin(i*2.4+j);
          if(i%4)p.point(i%3?0:4,px,py,12+9*seed(i),fade(q));
          else p.star(j*2,px,py,25,fade(q));
        }
      }
      wishes(p,u);
    },
    touch(p,x,y,u){
      if(x<.25&&y>.36)return 'steam';
      if(x>.756)return 'flower';
      chase(p,flames,u,0,115);
    },
  },
  'mothers-day':{
    window:true,
    idle(p,t){p.point(0,.66,.625,103,.29+.105*cos(t*1.72),.84,1);},
    play(p,u){
      chase(p,oranges,u/.52,0,72);
      gleam(p,[.581,.624],[.708,.554],u/.52,4,.026,32);
      if(u>.38)chase(p,[[.378,.486],[.26,.546],[.35,.676],[.289,.765]],(u-.38)/.62,0,66);
      if(u>.16)gleam(p,oranges[0],carnations[4],(u-.16)/.51,0,.112);
      if(u>.31)flowers(p,carnations,(u-.31)/.69,8);
    },
    touch(p,x,y,u){
      if(x<.546)return 'rose';
      if(y<.532)shine(p,.823,.328,91,fade(u),4);
      else chase(p,oranges,u,0,99);
    },
  },
  'fathers-day':{
    window:true,
    idle(p,t){
      warm(p,.64,.538,t,.155);
      p.point(0,.355,.604,119,.32+.07*cos(t*1.7),.41,1);
    },
    play:broadcast,
    touch(p,x,y,u){
      if(x>.543&&y>.405)return 'steam';
      if(y>.52)scan(p,u);
      else return 'radio';
    },
  },
  'teachers-day':{
    window:true,
    idle(p,t){p.point(4,.191,.758,103,.222+.111*cos(t*1.6),.46,1);},
    play:lesson,
    touch(p,x,y,u){
      if(x>.472)return 'flower';
      gleam(p,[.443,.715],[.195,.644],u,0,.003);
    },
  },
  reading:{
    window:true,
    idle(p,t){warm(p,.843,.221,t,.181);},
    play(p,u){
      bloomInBook(p,u,false);
      leavesOfLight(p,u);
      p.point(0,.316,.643,254,.46*fade(u-.11),.75,1);
    },
    touch(p,x,y,u){
      if(x>.748&&y<.477)return 'steam';
      if(x<.464)return 'flower';
      bloomInBook(p,u,false);
    },
  },
  exam:{
    window:true,
    idle(p,t){p.point(0,.525,.367,327,.384+.036*sin(t*1.9),.97,1);},
    play(p,u){
      pencils(p,u);
      if(u>.149)gleam(p,[.637,.212],[.744,.704],(u-.149)/.64,0,.094);
      if(u>.33)chase(p,green,(u-.33)/.67,5,79);
    },
    touch(p,x,y,u){
      if(x>.602&&y>.521)chase(p,green,u,5,89);
      else shine(p,.553,.401,145,fade(u));
    },
  },
  meeting:{
    window:true,
    idle(p,t){p.point(0,.45,.548,133,.267+.061*cos(t*1.56),.81,1);},
    play(p,u){
      chase(p,tickets,u/.618,0,94);
      leafInBook(p,u);
      if(u>.17)gleam(p,[.433,.844],[.299,.473],(u-.17)/.53,0,-.013,25);
      if(u>.51){
        const v=(u-.51)/.49;
        p.point(1,.861,.284,49,.79*fade(v),.76,1);
        p.point(1,.942,.284,48,.77*fade(v),.72,1);
        chase(p,[[.729,.331],[.681,.416],[.519,.556]],v,0,64);
      }
    },
    touch(p,x,y,u){
      if(y>.512&&x<.357)chase(p,tickets,u,0,113);
      else leafInBook(p,u);
    },
  },
  may20:{
    window:true,
    idle(p,t){
      const strength=.41+.043*sin(t*19);
      p.point(4,.478,.17,110,strength,1,1);
      for(let i=0;i<(p.small?25:44);i++){
        const f=cycle(seed(i)+t*.046);
        p.point(4,.478+f*.515,.17+(seed(i+14)-.5)*.28*f,5+seed(i*3)*6,.63*fade(f));
      }
    },
    play:cinema,
    touch(p,x,y,u){
      if(y>.63&&x>.32)chase(p,[[.398,.709],[.46,.815]],u,0,112);
      else return 'projector';
    },
  },
  'womens-day':{
    window:true,
    idle(p,t){p.point(4,.818,.436,222,.36+.1*cos(t*1.3),1.4,1);},
    play(p,u){
      p.point(4,.807+.094*cos(u*6),.46,264,.64*fade(u),1.66,1);
      chase(p,iris,u,3,97);
      curtain(p,u);
      for(let i=0;i<7;i++)petal(p,m.gold,(u-.045*i)/.7,.33,.41,-.144,.378,12+7*seed(i),i);
    },
    touch(p,x,y,u){
      if(x<.443)return 'gold';
      p.point(4,.808+.089*cos(u*6),.48,237,.71*fade(u),1.72,1);
    },
  },
  valentine:{
    window:true,
    idle(p,t){p.point(1,.657,.604,177,.16+.114*cos(t*1.4),1,1);},
    play(p,u){
      chase(p,rose,u,1,123);
      florist(p,u);
      flowers(p,buds,u,7);
      if(u>.39)gleam(p,[.682,.642],[.816,.775],(u-.39)/.61,0,.035);
    },
    touch(p,x,y,u){
      if(x<.49&&y>.231)return gleam(p,[.363,.385],[.426,.371],u,0,.043,31);
      if(x>.704&&y>.707)chase(p,rose,u,0,114);
      else return 'rose';
    },
  },
};
