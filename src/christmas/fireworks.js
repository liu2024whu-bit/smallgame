// The same clock drives live snow, still prints and the card movie. Keep
// positions in scene units so turning a phone doesn't cut a shell in half.
import {visibility} from './sky-paper.js';
import {CAROL_BEAT} from './sound.js';
import {countdown} from './midnight.js';

const {sin,cos,exp,PI,min,max}=Math;
const tail=3.45,ascent=.74,period=10.8;
const blooms=[
  // time, wide x/y, portrait x/y, scale, shell
  [0, .877,.276, .855,.51,1.08,0],
  [1.18,.111,.364, .131,.436,.87,1],
  [2.58,.566,.221, .149,.585,.68,2],
  [4.10,.898,.405, .89,.468,.81,1],
  [5.76,.107,.236, .14,.51,1.07,0],
  [6.23,.565,.337, .87,.535,.52,2],
  [7.31,.863,.211, .806,.534,.95,2],
  [8.63,.142,.461, .116,.4,.70,1],
  [9.46,.568,.207, .17,.566,.73,0],
];

// During the carol the regular sky gives way to one score. An upbeat
// sparks the fuse, the downbeat opens the flower. Leave a rest before
// the two last chimes, and let the tails finish after the last note.
const measures=[[0,7],[4,0],[8,1],[12,6],[16,4],[20,2],[24,3],[28,7],[30,0]];
const ending=30*CAROL_BEAT+tail;
// Time, landscape centre, upright centre, radius and colour.
const finale=[
  [0,.115,.18,.085,.151,.82,0],[.16,.855,.242,.91,.139,1.06,1],
  [1.42,.535,.138,.712,.435,.71,2],[2.57,.087,.452,.087,.46,.93,1],
  [3.77,.913,.383,.913,.46,.78,0],[5.2,.41,.16,.41,.12,.56,2],
];

// The first pair shares the sky between the controls and the top of the
// numerals. Limit both axes, including on short, nearly square phones.
export function firstShell(w,h,right,radius){
  if(h>w)return {
    x:right?.827:.17,y:right?.144:.151,
    radius:Math.min(radius,w*.154,h*(right?.066:.059)),
  };
  return right?{x:.867,y:.245,radius:Math.min(radius,w*.121)}:
    {x:.098,y:.184,radius:Math.min(radius,w*.089,h*.096)};
}

// A willow of paired gold and coral, a cool double peony, a ring of
// little florets. Keep the variations fixed across frames and exports.
function petals(kind){
  const n=[68,86,70][kind];
  const points=[];
  for(let i=0;i<n;i++){
    const phase=(i*.75487766)%1;
    const depth=(i*.56984029)%1;
    const inner=kind===1?i%3===2:i%4===3;
    const a=i*2.399963+.08*sin(i*8.53)+kind*.8;
    const length=(.82+sin(i*29.42)*.095+phase*.11)*(inner?.33+depth*.39:1);
    const curve=kind===0?.38+.17*depth:.17+.07*phase;
    points.push({dx:cos(a)*length,dy:sin(a)*length*.95,
      life:(.81+.19*depth)*(inner?.81:1),phase,curve,
      i:inner?[1,3,0][kind]:[0,2,1][kind],inner,dust:sin(i*56.89)});
  }
  return points;
}
const sprays=[0,1,2].map(petals);

export function createFireworks(swatch){
  // Soft coloured tails, hot white tips. No strokes or per-frame gradients.
  const inks=['#ffc05d','#ff846f','#65ead9','#ba96ff'].map(color=>[
    swatch([[0,'#fffce5'],[.11,'#ffedc0'],[.24,color],[.5,color+'55'],[1,color+'00']]),
    swatch([[0,color],[.43,color+'55'],[1,color+'00']])
  ]);
  const gold=inks[0][0];
  let serial=0,extra=[];

  function release(x,y,time,moving){
    if(!moving)extra=[];
    extra=extra.slice(-2);
    extra.push({x,y,start:time-(moving?.06:.65),kind:serial++%3});
    return (serial-1)%3;
  }
  function draw(w,h,time,dot,wind,card,writing,automatic,score=-1,year=-1,stationery=false){
    const tall=h>w,clock=time+.78;
    const base=min(w,h)*(tall?.299:.187);
    const size=max(.69,min(w,h)/716);
    function bloom(x,y,r,kind,t,hand=false,volume=1){
      const quiet=hand?1:volume*visibility({x,y},tall,card,writing);
      if(quiet<.01||t>=tail||t< -ascent)return;
      const side=x>.5?-1:1;
      x*=w;y*=h;
      const color=inks[kind===1?2:kind===2?1:0];
      // A comet coasts to a stop at the burst. Each fading dot samples
      // the same flight at an earlier instant, including the breeze.
      if(t<.14&&!hand){
        for(let j=0;j<46;j++){
          const d=(j*.006-t)/ascent;
          if(d<0||d>1)continue;
          const q=1-j/46,scatter=sin(17*j)*(1-q)*size*4;
          dot(gold,x+d*r*side*(.32+.07*wind)+scatter,y+r*(d*1.46+d*d*.58),
            (j?2+q*5:18)*size,q*(1-d*d)*quiet);
        }
      }
      if(t<=0)return;
      const opening=.34+.66*min(t/.28,1);
      const a=t/tail,breeze=wind*.23*a*a;
      const light=quiet*min(1,.33+t*6)*exp(-t*.67);
      dot(color[1],x,y,r*3.2,.53*light);
      dot(gold,x,y,r*(.92+.95*t),.92*light*exp(-t*4));
      // The snow picks up a little colour as the blossom opens.
      if(!hand)dot(color[1],x,h*1.04,r*2.5,.25*light);
      for(const p of sprays[kind]){
        const u=a/p.life;
        if(u>=1)continue;
        const fade=quiet*opening*min(1,(1-u)*1.68);
        const speed=kind===0?3.65:5.2;
        const flicker=.79+.21*sin(p.phase*37+t*11);
        const scale=(.83+.34*p.phase)*size;
        const count=kind===0&&!p.inner?19:12;
        const pigment=inks[p.i];
        for(let j=0;j<count;j++){
          const k=j/count;
          const f=a-k*(.156+.134*a)*(.63+p.phase*.58);
          if(f<0)break;
          const distance=1-exp(-speed*f);
          const fall=f*f*p.curve*2.3;
          const px=x+r*(distance*p.dx+breeze+f*f*.08*(p.phase-.5)+p.dust*k*k*.019);
          const py=y+r*(distance*p.dy+fall);
          if(!j){
            dot(pigment[0],px,py,scale*(10-4*u),fade*flicker);
            if(p.phase>.82)dot(pigment[1],px,py,scale*21,.36*fade*flicker);
            if(kind===2&&!p.inner&&p.phase>.66&&t>1){
              const v=(t-1)*.72;
              if(v<1)for(let l=0;l<7;l++){
                const angle=l*(2*PI/7)+p.phase;
                dot(gold,px+r*.117*v*cos(angle),py+r*.117*v*sin(angle),
                  6*scale,fade*sin(v*PI));
              }
            }
          }else{
            const grain=sin(21*j+p.phase*41);
            const opacity=fade*(1-k)*(.81+.16*grain);
            dot(pigment[j%4===1?0:1],px+grain*k*scale,py,scale*(6.2-k*2.7),opacity);
          }
        }
      }
    }
    function launch(index,t,weight){
      if(t< -ascent||t>=tail)return;
      const [,x,y,px,py,radius,kind]=blooms[index];
      bloom(tall?px:x,tall?py:y,base*radius,kind,t,false,weight);
    }
    if(stationery){
      // Two shells from the midnight show, scaled to the lakeshore on the paper.
      const scale=min(h,w)*.315;
      bloom(.69,.50,scale,0,1.56,true);
      bloom(.445,.63,scale*.58,1,1.04,true);
      return;
    }
    if(year>=0){
      // Leave the sky behind the numerals quiet. The first pair blooms
      // on midnight, the next cascades land on opposite sides of the year.
      const local=year-countdown;
      for(const [start,x,y,px,py,r,kind] of finale){
        const at=local<0?local-start:(local-start+ascent+7.85)%7.85-ascent;
        if(at>=-ascent&&at<tail){
          // On a card the text sits high and the lights replace the tree.
          // Keep the two opening shells just beyond the handwriting.
          const edge=card&&start<.3;
          const radius=base*r*(tall?.739:.96);
          if(!card&&start<.3){
            const spot=firstShell(w,h,x>.5,radius);
            bloom(spot.x,spot.y,spot.radius,kind,at,false,.96);
          }else bloom(tall?px:x,edge?(tall?.36:.21):tall?py:y,radius,kind,at,edge,.9);
        }
      }
    }else if(automatic){
      const playing=score>=0&&score<ending;
      const idle=playing?max(0,1-score*3,1-(ending-score)/1.5):1;
      if(idle>0)blooms.forEach(([start],index)=>{
        launch(index,(clock+period-start+ascent)%period-ascent,idle);
      });
      if(playing)for(const [beat,index] of measures){
        launch(index,score-beat*CAROL_BEAT,1);
      }
    }
    extra=extra.filter(item=>time-item.start<tail);
    for(const item of extra)bloom(item.x,item.y,base*.86,item.kind,time-item.start,true);
  }
  return {draw,release,get active(){return extra.length>0;},clear(){extra=[];serial=0;}};
}
