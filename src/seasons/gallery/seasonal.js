import {cycle,fade,seed,motif as m} from './pigment.js';
import {shine,chase,gleam,petal,plume} from './moments.js';
import {festivalNights} from './festival-nights.js';
import {atTable} from './at-table.js';
import {dawn} from './dawn.js';
import {openAir} from './open-air.js';

const {sin,cos,PI}=Math;
// Measured on the full plate. Only light and loose material move; the pictures
// stay intact when shown as a thumbnail, an enlarged card or a film frame.
function eaves(p,u){
  gleam(p,[.92,.176],[.642,.238],u/.57,0,.057,29);
  chase(p,[[.442,.355],[.521,.355],[.639,.35]],u/.6,4,52);
  if(u>.14&&u<.7)shine(p,.325,.381,28,fade((u-.14)/.56),4);
  if(u>.38){
    const v=(u-.38)/.62;
    chase(p,[[.565,.775],[.6,.693],[.648,.744],[.874,.839],[.904,.78]],v,5,72);
    for(let j=0;j<7;j++){
      const t=(v-j*.039)/.76;
      if(t>0&&t<1)p.point(0,.552+.273*seed(j)+.065*t,.798-.126*t-.068*seed(j+40),15,fade(t));
    }
  }
}
function paperCut(p,u){
  gleam(p,[.329,.15],[.187,.454],u/.39,0,.009,34);
  // Light falls through the paper cut-out, then runs off the open blades.
  if(u>.3){
    const sun=(u-.3)/.7;
    for(let j=0;j<(p.small?5:11);j++){
      const q=(sun-.24*seed(14+j))/.76;
      if(q<0||q>1)continue;
      p.point(j%4?0:4,.222+q*.221+.115*seed(j+1),.413+.346*q+.092*seed(j),10+7*seed(2*j),.82*fade(q));
    }
    gleam(p,[.19,.803],[.285,.844],(sun-.18)/.82,4,.003,35);
    chase(p,[[.143,.835],[.288,.846],[.424,.892],[.544,.92]],sun,0,59);
  }
}
function bead(p,x,y,water,u){
  if(u<.44){
    const v=u/.44;
    p.point(4,x,y+(water-y)*v*v,20,fade(v),1+v);
    p.star(2,x,y,26,fade(u*2));
  }else{
    const v=(u-.44)/.56;
    p.wave(x,water,67,v,4);
    if(v>.17)p.wave(x,water,49,(v-.17)/.83,2,.75);
  }
}
// A short breeze turns a few illuminated flecks, never the painted fan or blade.
function breeze(p,x,y,u,span,ink){
  const dx=p.look.wind===1?-x*span:(1-x)*span;
  for(let i=0;i<10;i++){
    const v=(u-.29*seed(i))/.71;
    if(v<=0||v>=1)continue;
    const r=seed(i+2);
    p.point(ink,x+dx*v,y+(.16*r-.08)*sin(PI*v)+.046*sin(v*6+i)*v,9+12*r,fade(v),.67);
  }
}
function fan(p,u){
  const v=u*u*(3-2*u);
  // The axle sits to the right of the cage centre. The grille is seen obliquely.
  for(let j=0;j<6;j++){
    const a=j*PI/3+v*PI*6,r=.079+.021*sin(a);
    p.point(j%2?2:4,.291+r*cos(a),.384+.158*sin(a),22,.79*fade(u),1.41);
  }
  if(u>.12)breeze(p,.291,.384,(u-.12)/.88,.84,2);
}
function note(p,x,y,u,travel){
  const direction=x>.5?-1:1;
  for(let i=0;i<9;i++){
    const v=(u-i*.022)/.82;
    if(v<=0||v>=1)continue;
    const px=x+direction*v*travel,py=y-.22*v+.063*sin(PI*2*v);
    if(!i)p.star(4,px,py,32,fade(v));
    else p.point(0,px,py,15-i,fade(v)*(1-i/10));
  }
}

const cherries=[[.205,.514],[.26,.602],[.315,.48],[.423,.737],[.503,.731]];
const knots=[[.751,.21],[.709,.331],[.794,.342],[.754,.489],[.752,.565]];
const windows=[[.2,.294],[.269,.365],[.459,.314],[.509,.342],[.778,.343],[.876,.279]];
const snowPrints=[[.578,.958],[.529,.909],[.477,.875],[.433,.836],[.394,.808]];
const hull=[[.659,.6],[.713,.691],[.882,.659],[.901,.531],[.832,.277],[.837,.15],[.911,.197]];
// The shot starts on the bench, rises above the board and falls through the rim.
// The ball stays in the painting; its reflection carries the motion.
function shot(p,u){
  for(let i=0;i<(p.small?10:14);i++){
    const v=(u-.01*i)/.865;
    if(v<0||v>=1)continue;
    const x=Math.max(.303,.811-.548*v),y=.614-.339*v-1.31*v*(1-v);
    const a=(1-i/14)*fade(v);
    if(!i)shine(p,x,y,87,a,0);
    else p.point(i%3?0:4,x,y,25-i,a);
  }
  if(u>.79){
    const v=(u-.79)/.21;
    p.point(0,.303,.208,95,.88*fade(v),.31,1);
    for(let i=0;i<5;i++){
      p.point(4,.303+(i-2)*(.008+.019*v),.224+.102*v*v,18,fade(v));
    }
  }
}
const scalePetals=[[.918,.156],[.865,.194],[.815,.228],[.749,.237],[.672,.231],[.584,.203],[.423,.143]];
const paper=[[.31,.144],[.253,.263],[.184,.431],[.135,.263],[.19,.115],[.33,.345]];
const ice=[[.473,.606],[.541,.569],[.638,.563],[.673,.659],[.581,.682]];
const lamps=[[.425,.409],[.612,.408],[.302,.136]];

function grain(p,u){
  for(let i=0;i<12;i++){
    const v=(u-.027*i)/.68;
    if(v<=0||v>=1)continue;
    const x=.336+.354*(p.look.wind===1?1-v:v);
    const y=.661+.04*sin(7*v+i*.28)-.119*seed(i+49);
    p.point(0,x,y,29,.71*fade(v),.45);
  }
}
function evening(p,u,full=false){
  const dim=sin(PI*u)**2;
  // Falloff from the shade, then a softer echo from the desk below.
  p.point(0,.879,.342,226,.33*(1-dim)*fade(u),1,1);
  chase(p,lamps,u,4,68);
  p.point(2,.298,.119,139,.46*dim,1,1);
  if(!full)return;
  if(u<.462)gleam(p,[.84,.782],[.671,.881],u/.462,0,-.008,27);
  // As the lamp goes down only the night beyond the window responds.
  for(let j=0;j<10;j++){
    const q=(u-.163-.023*j)/.61;
    if(q<=0||q>=1)continue;
    const x=.26+.302*seed(j+311),y=.063+.161*seed(j+648);
    p.point(j%2?2:4,x,y,11+11*seed(j+51),fade(q)*(.66+.33*cos(q*10+j)));
  }
}

// An action is played on demand or, more quietly, with the changing daylight.
// Touch callbacks may borrow a material from the usual palette instead.
const plates={
  ...atTable,...openAir,...festivalNights,
  newyear:dawn,
  'start-spring':{
    idle(p,t){p.star(4,.518,.613,32,.57+.39*cos(t*2.15));},
    play(p,u){
      p.point(0,.507,.207,136,.47*fade(u),1,1);
      eaves(p,u);
      bead(p,.516,.628,.846,u);
      if(u>.25)petal(p,m.blush,(u-.25)/.75,.24,.177,.201,.624,27,1,.023);
    },
    touch(p,x,y,u){
      if(x<.44&&x>.18&&y>.31&&y<.601)return chase(p,[[.325,.381],[.279,.557],[.208,.607]],u,0,45);
      if(x<.44)return 'flower';
      if(x>.625)return 'leaf';
      bead(p,.516,.628,.846,u);
    },
  },
  'start-summer':{
    window:true,
    idle(p,t){chase(p,cherries,cycle(t*.114),4,26);},
    play(p,u){
      breeze(p,.23,.279,u,.71,4);
      const swing=sin(PI*u*3)*fade(u);
      p.point(4,.754+.027*swing,.395,67,.74*fade(u),1.54,1);
      if(u<.5)p.point(0,.754+.039*swing,.565,26,.91*fade(2*u));
      chase(p,knots,u,0,41);
      if(u>.501)chase(p,cherries,(u-.501)/.499,4,46);
    },
    touch(p,x,y,u){
      if(x>.76&&y>.6)return 'steam';
      if(x>.62)chase(p,knots,u,0,57);
      else if(y>.36)chase(p,cherries,u,4,41);
      else return 'leaf';
    },
  },
  'start-autumn':{
    idle(p,t){p.point(0,.203,.295,152,.24+.08*sin(t*1.18),1,1);},
    play(p,u){
      shine(p,.428,.241,67,fade(u),4);
      grain(p,u);
      // A glint passes along the blue band, ending at its knot.
      if(u>.32)gleam(p,[.759,.49],[.899,.589],(u-.32)/.68,2,.012,36);
      if(u<.56)chase(p,[[.18,.16],[.253,.191],[.289,.313],[.213,.483]],u/.56,0,55);
      p.point(0,.77,.512,174,.49*fade(u-.17),.74,1);
    },
    touch(p,x,y,u){
      if(x<.33)return 'gold';
      if(y>.47)grain(p,u);
      else return 'butterfly';
    },
  },
  'heavy-snow':{
    idle(p,t){p.point(0,.845,.314,228,.27+.09*sin(t*1.7),1,1);},
    play(p,u){
      chase(p,windows,u,0,120);
      p.point(0,.847,.3,247,.47*fade(u),1,1);
      if(u>.334)chase(p,snowPrints,(u-.334)/.666,2,42);
      if(u<.46)gleam(p,[.744,.087],[.753,.213],u/.46,4,.015,26);
      else{
        const v=(u-.46)/.54;
        chase(p,[[.855,.49],[.821,.642],[.902,.716]],v,0,69);
        p.point(4,.841,.737,141,.64*fade(v),.233,1);
      }
    },
    touch(p,x,y,u){
      if(x>.69&&y<.55)shine(p,x,y,213,fade(u));
      else if(y>.79&&x>.31)chase(p,snowPrints,u,2,37);
      else if(y>.45&&y<.627&&x>.296&&x<.456)return 'reflection';
      else return 'snow';
    },
  },
  labour:{
    window:true,
    idle(p,t){p.point(0,.813,.443,167,.29+.08*cos(t*1.7),1,1);},
    play(p,u){
      p.point(4,.758,.457,164,.59*fade(u),.82,1);
      chase(p,hull,u,0,83);
      if(u<.546)gleam(p,[.187,.531],[.219,.66],u/.546,4,.009,27);
      else gleam(p,[.826,.154],[.918,.214],(u-.546)/.454,0,.009,39);
      if(u>.147)plume(p,.538,.398,(u-.147)/.853,.183);
    },
    touch(p,x,y,u){
      if(x>.659)chase(p,hull,u,0,71);
      else if(x>.48&&y>.334&&y<.586)return 'steam';
      else return y<.36?'leaf':'wisp';
    },
  },
  youth:{
    idle(p,t){p.point(4,.304,.21,65,.37+.15*sin(t*2),1,1);},
    play(p,u){
      note(p,.289,.651,u,.483);
      shot(p,u);
    },
    touch(p,x,y,u){
      if(x>.7&&y>.43){
        shine(p,.81-.02*sin(PI*u),.614-.04*sin(PI*u),66,fade(u));
      }else if(y>.55)note(p,.289,.651,u,.483);
      else return 'leaf';
    },
  },
  'dragon-head':{
    idle(p,t){p.wave(.884,.766,64,cycle(t*.3),4,.7);},
    play(p,u){
      chase(p,scalePetals,u,0,72);
      if(u>.41){
        const v=(u-.41)/.59;
        gleam(p,[.407,.249],[.207,.713],v,4,.019);
        p.wave(.611,.712,51,v,4,.68);
      }
      for(let i=0;i<4;i++){
        const t=(u-.103*i)/.68;
        if(t>0&&t<1)p.point(1,.581+.093*i+.026*t,.314+.081*t-.026*i,27,fade(t),1.8);
      }
    },
    touch(p,x,y,u){
      if(y<.43&&x>.25)chase(p,scalePetals,u,0,72);
      else return y>.65&&x>.38?'wake':'gold';
    },
  },
  'little-year':{
    window:true,
    idle(p,t){p.point(0,.666,.21,119,.38+.13*sin(t*1.5),1,1);},
    play(p,u){
      paperCut(p,u);
      chase(p,paper,u,0,64);
      p.point(1,.239,.268,231,.32*fade(u),1,1);
      if(u>.57)shine(p,.674,.682,75,.76*fade((u-.57)/.43));
    },
    touch(p,x,y,u){
      if(x<.42&&y<.58)chase(p,paper,u,0,65);
      else if(y<.51)return 'flower';
      else if(x<.535)gleam(p,[.14,.836],[.286,.848],u,0,.008,37);
      else chase(p,[[.688,.633],[.737,.676],[.611,.705]],u,0,76);
    },
  },
  'minor-heat':{
    idle(p,t){chase(p,ice,cycle(t*.138),2,33);},
    play(p,u){fan(p,u);chase(p,ice,u,4,49);},
    touch(p,x,y,u){
      if(x<.414)fan(p,u);
      else if(x>.76&&y<.59)return 'flower';
      else chase(p,ice,u,2,38);
    },
  },
  'white-dew':{
    idle(p,t){
      p.star(4,.481,.672,31,.66+.27*sin(t*1.77));
      p.wave(.852,.657,75,cycle(t*.21),0,.63);
    },
    play(p,u){
      bead(p,.471,.687,.776,u);
      p.point(0,.681,.655,154,.58*fade(u),.22,1);
      // The egret's reflection breaks twice, avoiding the bank and reeds.
      if(u<.39)gleam(p,[.166,.699],[.471,.656],u/.39,4,.083,25);
      if(u>.44){
        const v=(u-.44)/.56;
        p.wave(.849,.658,49,v,4,.66);
        for(let j=0;j<9;j++){
          const a=j/9;
          p.point(4,.865-.057*a+.014*sin(19*v+j),.682+.189*a,34-23*a,fade(v)*.67,.139);
        }
      }
    },
    touch(p,x,y,u){
      if(x<.34||y<.4)return 'gold';
      if(x<.56&&y<.736)bead(p,.471,.687,.776,u);
      else p.wave(x,Math.max(.66,y),72,u,4);
    },
  },
  hello:{
    idle(p,t){p.star(0,.711,.417,29,.51+.4*sin(t*2.3));},
    play(p,u){
      note(p,.713,.428,u,.364);
      if(u>.31)petal(p,m.ginkgo,(u-.31)/.69,.422,.123,.022,.57,37,1,.017);
      chase(p,[[.714,.426],[.626,.481],[.583,.473],[.336,.417]],u,0,76);
      if(u>.385){
        const v=(u-.385)/.615;
        gleam(p,[.583,.477],[.346,.408],v,0,.151,36);
        p.point(0,.237,.699,58,fade(v),.81,1);
      }
    },
    touch(p,x,y,u){
      if(x<.396&&y>.293&&y<.646)gleam(p,[.36,.413],[.272,.41],u,0,.007,33);
      else if(x>.63&&y>.314&&y<.627)note(p,.713,.428,u,.364);
      else return 'ginkgo';
    },
  },
  goodnight:{
    window:true,
    idle(p,t,u){
      const light=1-sin(PI*u)**2;
      p.point(0,.879,.34,299,(.51+.075*cos(t*1.43))*light,1,1);
      p.point(0,.803,.819,243,.31*light,.38,1);
    },
    play(p,u){evening(p,u,true);},
    touch(p,x,y,u){
      if(x>.73&&y<.73)evening(p,u);
      else if(y<.46)return 'bridge';
      else shine(p,x,y,83,fade(u)*.69);
    },
  },
};

export const seasonal=id=>Object.hasOwn(plates,id)?plates[id]:null;
