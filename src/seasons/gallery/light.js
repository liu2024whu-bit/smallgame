import {cycle,fade,limit,seed,motif as m} from './pigment.js';
import {drift,snow,skyLamps} from './paintings.js';
import {strokes} from '../studio/signature.js';
import {inkTargets} from '../../christmas/hand-light.js';
import {inPicture} from '../studio/design.js';
import {pendantPins} from '../photos/pendants.js';
import {chimeLights} from '../../christmas/sound.js';

const {sin,cos,PI}=Math;
const colors=[0,4,3,2,6,5];
const petals=[null,[m.blush,m.rose,m.blush],null,[m.gold],[m.ginkgo],[m.maple],[m.bamboo],[m.star]];

// Use the light entering the actual window. On the outer sheet this spans
// the full sky. The centre of the card stays clear for ink and keepsakes.
function northern(p,t,left,w,h){
  for(let i=0;i<72;i++){
    const u=i/72,x=left+u*w;
    const y=h*(.42+.18*sin(6*u+t*.31)+.12*sin(12*u-t*.23));
    const edge=sin(PI*u),d=p.w*w*.095;
    const length=h*600*(.79+.28*sin(7*u+t*.36));
    p.point(5,x,y,d,.172*edge,length/d,1);
    p.point(3,x,y+h*.14,d*1.3,.152*edge,length*.59/d,1);
  }
}
function meteors(p,t,left,w,h){
  for(let i=0;i<3;i++){
    const phase=cycle(t*.18+i/3);
    if(phase>.21)continue;
    const u=phase/.21;
    for(let j=0;j<16;j++){
      const q=u-.018*j;
      const x=left+w*(.36+.55*seed(i+7)-.29*q),y=h*(.08+.27*seed(i)+q*.45);
      p.point(i%2?4:2,x,y,10-j*.45,fade(u)*(1-j/16));
      if(!j)p.star(2,x,y,24,fade(u));
    }
  }
}
// The butterflies approach the painted flowers at different heights and wing speeds.
function butterflies(p,t,outside){
  const {left,right,horizon,scene:s}=p.air;
  const flowers=['flower','rose','leaf','gold','butterfly'].includes(s.kind);
  const focus=flowers?.18+.64*s.x:(left+right)/2;
  const cx=Math.max(.24,Math.min(.76,focus)),cy=flowers?s.y-.03:horizon*.76;
  const direction=p.look.wind===1?-1:1;
  for(let j=0;j<2;j++){
    const a=t*(j?.63:.84)+j*2.74;
    const x=outside?(j?.85:.15)+.062*cos(a):cx+direction*((j?.121:.164)*cos(a)+.035*sin(a*2.8));
    const y=(outside?.43:cy)+.091*sin(a*1.7+j)+.024*sin(4*a)+j*.069;
    const d=p.miniature?(j?121:171):Math.min(p.w*.15,(j?46:69)+5*cos(a));
    const wing=.72+.27*cos((j?10.7:12.6)*t+3*j+.83*sin(2*a));
    p.point(4,x,y,d*1.27,.27,1,1);
    p.object(m.blue,x,y,d,.34*sin(a)+.11*sin(3*a),j?.78:.95,wing);
  }
}
function paperPlane(p,t,outside){
  const {left,right,horizon,scene:s,cue=t}=p.air;
  const direction=p.look.wind===1?-1:1;
  const desk=!outside&&s.id==='graduation';
  const start=desk?s.x:direction>0?.042:.958,end=direction>0?right:left;
  const height=desk?s.y:Math.min(.58,horizon+.14);
  const u=cycle(.16+cue/9.4);
  const rise=height-.085;
  const x=start+(end-start)*u,y=height-rise*u-.075*sin(u*2*PI);
  const slope=(-rise-.15*PI*cos(u*2*PI))*600/Math.max(1,Math.abs(end-start)*p.w);
  const d=p.miniature?222:Math.min(p.w*.22,116-58*u);
  if(!p.look.flow)for(let i=1;i<=18;i++){
    const q=u-i*.012;
    if(q<0)break;
    const weight=(1-i/19)*fade(u);
    const py=height-rise*q-.075*sin(q*2*PI)+.01*sin(i+t*2);
    p.point(i%3?4:2,start+(end-start)*q,py,5+9*weight,.82*weight);
  }
  p.object(m.plane,x,y,d,direction*(.38+Math.atan(slope)),fade(u),direction);
}
// Reserve the painted maple, pavilion, apple, fireworks and other opening
// clues. The small lantern sits higher on its own, shorter cord.
const hangLeft=new Set(['lantern','halloween','eve','equinox','chongyang','year-end']);
function eaves(p,t,outside){
  const {scene:s}=p.air;
  const left=hangLeft.has(s.id)||s.x>.5&&s.id!=='national'&&s.id!=='thanks';
  const side=left?1:-1,wind=p.look.wind===1?-1:p.look.wind===2?1:0;
  const ctx=p.ctx;
  for(let j=0;j<2;j++){
    const d=p.miniature?(j?122:188):Math.min(p.w*.21,j?67:105);
    const pivot=outside?(j?.86:.14):(left?.105:.895)+j*side*.112;
    const angle=.067*wind+.088*sin((j?2.2:1.69)*t+j)+.025*sin(t*.76);
    const length=d*(j?.77:1.04);
    const x=pivot+length*sin(angle)/p.w,y=length*cos(angle)/600;
    ctx.save();
    ctx.strokeStyle='#7e422d';ctx.lineWidth=j?1:1.5;ctx.globalAlpha=.68;
    ctx.beginPath();ctx.moveTo(pivot*p.w,-1);ctx.lineTo(x*p.w,600*y);ctx.stroke();
    ctx.restore();
    const glow=.34+.059*cos(t*2.53+j);
    p.point(0,x,y,d*1.81,glow,1,1);
    p.object(m.lantern,x,y,d,-angle,j?.91:1);
    p.point(0,x,y-d*.00019,d*.69,glow,.86,1);
  }
}

// Little rings belong to a painted water surface. Where there is only a
// window, beads run down the pane and disappear before reaching its sill.
const water={
  newyear:[.72,.66],spring:[.73,.63],qingming:[.48,.76],'dragon-boat':[.75,.37],
  qixi:[.67,.82],'mid-autumn':[.61,.69],'year-end':[.38,.74],journey:[.69,.52],
};
function drizzle(p,t,outside){
  const {left,right,horizon,window,scene:s}=p.air;
  const {wind,density}=p.look,lean=[.022,-.082,.082][wind];
  const depth=window?horizon:1,x0=window?left:0,width=window?right-left:1;
  const n=density*(outside?39:window?18:32);
  for(let i=0;i<n;i++){
    const z=seed(i+203),u=cycle(seed(i*13)+t*(.51+.54*z));
    const x=x0+width*(.052+.895*seed(i+8)+lean*(u-.5));
    p.point(4,x,depth*u,(p.miniature?5:2.1)+2*z,fade(u)*(.37+.4*z),3.1+z*3.2);
  }
  const pond=outside?null:water[s.id];
  if(pond){
    p.wave(pond[0],pond[1],s.kind==='wake'||s.kind==='sail'?38:71,cycle(t*.53),4,.82);
  }else if(window){
    for(let i=0;i<6;i++){
      const u=cycle(t*(.16+.06*seed(i))+i*.618);
      const x=left+width*(.1+.78*seed(i+11)),y=horizon*(.16+.78*u*u);
      p.point(2,x,y,11,fade(u)*.68,1.54);
      p.point(4,x-.002,y-.004,6,fade(u));
    }
  }
}
export function scenery(p,t,outside){
  const {sky,fall,density,flow,flies,wind}=p.look;
  const shift=[0,-1,1][wind];
  const {left,right,horizon:h}=p.air,w=right-left;
  const skyPath=(q,y)=>[left+w*q,h*y];
  if(sky===1){
    // A separately chosen ribbon, including "hidden", must leave the stars.
    if(!flow)p.trail(q=>skyPath(q,.44+.26*sin(q*5+t*.22)),t,outside?300:135,colors,.8,1.54);
    else for(let i=0;i<(outside?46:27);i++){
      const q=seed(i+12),x=left+w*q,y=h*(.46+.22*sin(q*5+t*.18)+.35*(seed(i)-.5));
      const a=.61+.29*cos(1.7*t+i);
      p.point(colors[i%colors.length],x,y,5+10*seed(i+3),a);
      if(i%9===0)p.star(4,x,y,26,a);
    }
  }
  if(sky===2)meteors(p,t,left,w,h);
  if(sky===3)northern(p,t,left,w,h);
  if(sky===4){
    const d=outside?Math.min(106,p.w*.21):Math.min(85,240*h,w*p.w*.23);
    p.burst(left+w*(outside?.17:.28),h*.5,cycle(t*.21+.04),d,[0,1,4],52);
    p.burst(left+w*(outside?.83:.72),h*.36,cycle(t*.19+.64),d*.81,[5,2,3,6],38);
  }
  if(sky===5)skyLamps(p,t,outside?8:4,outside);
  if(sky===6){
    const x=left+w*(wind===1?.64:.36);
    p.point(1,x,h*.64,425,.23+.04*sin(t*.43),.68,1);
    p.point(0,x,h*.64,244,.25+.05*cos(t*.57),.71,1);
  }
  if(sky===7)butterflies(p,t,outside);
  if(sky===8)paperPlane(p,t,outside);
  if(sky===9)eaves(p,t,outside);
  if(fall===8&&density)drizzle(p,t,outside);
  if(fall===2)snow(p,t,density*(outside?98:50));
  if(petals[fall])drift(p,t,petals[fall],density*(outside?16:7));
  if(flow===1){
    for(let j=0;j<2;j++)p.trail(q=>skyPath(q,.54+.21*sin(q*8+t*.49+j*PI)),t,110,j?[5,0,2]:[0,3,4],.78,.76);
  }else if(flow===2){
    p.trail(q=>[q,.77+.05*cos(q*6-t*.75)+.034*sin(q*3+t*.26)],t,172,[0,2,4],.72,1.32);
  }else if(flow===3){
    p.trail(q=>skyPath(q,.94-.68*sin(q*PI)+.065*sin(5*q+t*.53)),t,164,[0,4],.8,.93);
  }
  for(let i=0;i<flies*(outside?15:8);i++){
    const v=cycle(seed(2*i)+t*(.041+seed(i)*.027));
    const x=seed(121+i)+.04*sin(t*.73+i)+(v-.5)*shift*.21;
    const y=.88-.48*v+.045*sin(t*1.4+i);
    const a=fade(v)*(.54+.39*cos(t*(1.4+seed(i))+i));
    const d=10+10*seed(93+i);
    p.point(i%3?0:5,x,y,d,a);
    p.point(0,x,y,d*3.2,a*.42,1,1);
  }
}
const washes=[null,['#9bd4e13d','#ffeede13','#ffd7ab2d'],['#ffa55c42','#ffe5a019','#a6543824'],
  ['#452c5368','#ef905b24','#431e3e44'],['#12255077','#5d83af2a','#12284454'],
  ['#31596766','#9fc4c139','#22464d46']];
export function tint(p){
  const wash=washes[p.look.vignette];
  if(!wash)return;
  const ctx=p.ctx,shade=ctx.createLinearGradient(p.w*.36,0,p.w*.64,600);
  shade.addColorStop(0,wash[0]);shade.addColorStop(.59,wash[1]);shade.addColorStop(1,wash[2]);
  ctx.globalAlpha=1;ctx.fillStyle=shade;ctx.fillRect(0,0,p.w,600);
}

// Build the dots from the actual handwriting. Retain only the current card.
let previous,dots;
function inscription(text){
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  canvas.width=560;canvas.height=106;
  ctx.font='84px SeasonNote,serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(text,280,53,542);
  const data=ctx.getImageData(0,0,560,106).data;
  const points=[];
  for(let x=0;x<560;x+=3)for(let y=0;y<106;y+=3)
    if(data[(y*560+x)*4+3]>81)points.push((x-280)/700,(y-53)/466,x/560);
  return points;
}
// Preserve a full line of light when a photo is moved over the middle.
// Use resting pins so the letters do not chase the swinging clasps.
let room;
export function spaceForInk(card,photos){
  const center=[.5,card.sketch?.48:.51,1];
  if(!photos.length||!inPicture(card))return center;
  const pins=pendantPins(card,photos);
  const key=[card.lights||'',!!card.sketch,...pins.flat(),...(card.mounts||[]).map(p=>p[2])].join('|');
  if(room?.key===key)return room.place;
  const w=card.sketch?322:Math.min(366,[...card.lights].length*56+13);
  const h=card.sketch?180:63;
  let best=center,least=Infinity;
  for(const scale of [1,.87,.72,.6]){
    const rw=w*scale,rh=h*scale;
    for(const y of [center[1],.36,.66,.24,.76,.16,.84,.43,.58]){
      if(600*Math.min(y,1-y)<rh+15)continue;
      for(const x of [.5,.38,.62,.27,.73]){
        if(900*Math.min(x,1-x)<rw+12)continue;
        const shift=Math.hypot(x-.5,y-center[1]);
        let cost=shift+1.1*(1-scale);
        for(const [i,[u,v]] of pins.entries()){
          const size=card.mounts?.[i]?.[2]??1;
          const gap=(pins.length<4?[54,68,82]:[45,56,66])[size]+7;
          const dx=Math.max(0,900*Math.abs(x-u/1000)-rw);
          const dy=Math.max(0,600*Math.abs(y-v/1000)-rh);
          cost+=Math.max(0,gap-Math.hypot(dx,dy));
        }
        if(cost<least){least=cost;best=[x,y,scale];}
        if(!cost){room={key,place:best};return best;}
      }
    }
  }
  room={key,place:best};
  return best;
}
export function writing(p,card,t,beat,photos){
  if(card.tune&&beat>0)
    for(const {height,power} of chimeLights(beat,card.tune))p.star(0,.15+.67*height,.87-.18*power,48,power);
  if(!card.lights&&!card.sketch)return;
  const key=card.sketch?'p'+card.sketch:'w'+card.lights;
  if(previous!==key){
    dots=card.sketch?inkTargets(strokes(card.sketch),465):inscription(card.lights);
    previous=key;
  }
  const phase=beat<0?t:beat;
  // Let the picture breathe between two appearances.
  const fixed=card.motion==='still',at=cycle(phase/9);
  const a=fixed?1:fade(at)*limit((.74-at)*9);
  if(!dots||!a)return;
  const [cx,cy,scale]=spaceForInk(card,photos);
  const power=fixed?1:limit(at*5.1);
  p.ctx.save();p.ctx.globalAlpha=.54*a;
  const field=p.ctx.createRadialGradient(cx*p.w,cy*600,12,cx*p.w,cy*600,caseRadius(card)*scale);
  field.addColorStop(0,'#22182a');field.addColorStop(.58,'#241d38c0');field.addColorStop(1,'#19132900');
  p.ctx.fillStyle=field;p.ctx.fillRect(0,0,p.w,600);p.ctx.restore();
  for(let i=0;i<dots.length;i+=3){
    const u=limit(power*1.46-dots[i+2]*.46);
    const scatter=(1-u)**2;
    const x=cx+dots[i]*scale+scatter*.21*sin(t+i);
    const y=cy+dots[i+1]*scale+scatter*.17*cos(t*.7+i);
    p.point(i%4?0:4,x,y,scale*(12+2.8*sin(t*2.1+i)),a*(.38+.6*u));
    if(i%57===0)p.star(4,x,y,21,a*(.56+.4*sin(t*2+i)));
  }
}
function caseRadius(card){return card.sketch?313:468;}
