import {glimmer} from '../../christmas/lustre.js';
import {rise} from '../../christmas/growth.js';
import {seed} from '../gallery/pigment.js';
import {motionOf} from '../reel/motion.js';
import {meetingAt} from './cues.js';
import {foil} from './goldleaf.js';
import {pieces} from './marionette.js';
import {frameBounds} from './pigments.js';
import {framesFor} from './plates.js';

const {min,max,sin,cos,PI}=Math;
const tempo={tide:.52,flower:.74,ember:.43,breeze:.53,frost:.62,comet:.48};
const cue={qixi:meetingAt,graduation:.92,birthday:.7,'dragon-boat':.26,hello:.54,'fathers-day':1.53};
export const releaseAt=id=>cue[id]??tempo[motionOf(id)];
// Use the same moving part, pivot and camera as the painting. The postmark
// is relative to the printed area (not the centre of a transparent sheet).
const marks={
  graduation:[0,.4,.57],reading:[0,.5,.44],arbor:[0,.5,.29],
  solstice:[0,.5,.27],lantern:[0,.5,.46],hello:[0,.62,.28],
  eve:[1],chongyang:[1],qingming:[1,.5,.8],'white-dew':[1,.49,.21],
  'start-autumn':[2,.55,.28],'start-spring':[3],'winter-solstice':[1],
  'mothers-day':[-1],'teachers-day':[-3],valentine:[-1],'womens-day':[-1],
  'christmas-eve':[0,.48,.19],thanks:[0,.43,.32],laba:[0,.5,.29],
};
export function dispatchPoint(pose){
  const {id,clock,showAt,open,meadow,X,Y,S}=pose;
  if(id==='qixi')return [X+.011*S*sin(clock),Y+(-.384+.011*sin(clock))*S];
  if(id==='birthday')return [X,Y-.306*S];
  if(id==='ordinary')return [X,Y-.09*S];
  const [index=0,u=.5,v=.5]=marks[id]||[];
  const part=pieces(id,clock,showAt,open,meadow).at(index);
  if(!part)return [X,Y];
  const {x,y,l,top,w,h,angle,flat}=frameBounds(part,framesFor(id)[part.cell],pose);
  const dx=l+w*u,dy=top+h*v;
  return [x+flat*(part.flip?-1:1)*(dx*cos(angle)-dy*sin(angle)),y+dx*sin(angle)+dy*cos(angle)];
}

const duration=1.17;
// In portrait the arc goes around the row of switches. In landscape it
// approaches from below the verse. Reuse the curve for the light's afterimage.
export function envelopeAt(route,fraction){
  const {x,y,destX,destY,w,h,seal,span}=route;
  const r=rise(fraction),lift=sin(PI*r),rock=sin(2*PI*r);
  const size=seal+(span-seal)*lift**.65;
  const tall=w<=h*1.1;
  const across=tall?-.32*w*lift*(1-.54*rock):.041*w*rock;
  const along=tall?-.11*h*lift:.115*h*lift*(1-.73*rock);
  const bound=(n,extent)=>max(.53*size,min(extent-.53*size,n));
  return {
    x:bound(x+(destX-x)*r+across,w),y:bound(y+(destY-y)*r+along,h),
    size,angle:-.14+.29*rock-.32*lift,
  };
}
function light(ctx,brush,x,y,d,alpha){
  if(d<.5||alpha<.02)return;
  ctx.globalAlpha=min(1,alpha);
  ctx.drawImage(brush,x-d/2,y-d/2,d,d);
}
function trail(ctx,pose,route,u){
  const {small,inks,id}=pose;
  const count=small?34:64,span=route.span;
  const kind=motionOf(id),cool=kind==='frost'||kind==='tide',petals=kind==='flower';
  for(let i=0;i<count;i++){
    const age=i/count,recent=u-.32*age;
    if(recent<=0||recent>1)continue;
    const {x,y}=envelopeAt(route,recent);
    const a=seed(i+13),b=seed(i+212),j=sin(6*u+i*1.49);
    const d=span*age*(.27+.52*a),k=span*(.041+.13*b*b);
    const X=x+d*cos(i*5.25+u*3.15),Y=y+d*(j+.21);
    const brightness=rise(recent*8)*(1-age)**1.65;
    const tint=cool&&i%3?3:petals&&i%2?6:0;
    light(ctx,inks[tint][1],X,Y,k*3.2,brightness*.71);
    light(ctx,foil(tint),X,Y,k,brightness*1.32);
    if(i%7===1)light(ctx,glimmer(),X,Y,k*2.6,brightness);
  }
}

// A letter is a transient hand-off to the reading control. Only the live
// stage calls this, leaving the full-size artwork and exports untouched.
export function createDelivery($,air){
  const seal=$('post-seal'),button=$('scene-letter');
  const paper=new Image();
  paper.src='assets/illustrations/winter-envelope.webp';
  let pending=null;
  function end(){
    if(!pending)return;
    pending=null;
    delete button.dataset.flying;
  }
  function send(id){
    end();
    pending={id,at:releaseAt(id)};
    button.dataset.flying='';
  }
  function draw(ctx,pose){
    if(!pending)return;
    const {id,at}=pending;
    const u=(pose.showAt-at)/duration;
    if(id!==pose.id||u>1.27||pose.showAt<0||button.hidden)return end();
    if(u<0)return;
    const w=air.width,h=air.height;
    if(!pending.route){
      const box=air.getBoundingClientRect(),target=seal.getBoundingClientRect();
      if(!box.width||!box.height||!target.width||!paper.naturalWidth)return end();
      const sx=w/box.width,sy=h/box.height;
      const [x,y]=dispatchPoint(pose);
      pending.route={x,y,w,h,span:min(132*sx,max(74*sx,.093*w)),seal:target.width*sx,
        destX:(target.left+target.width/2-box.left)*sx,destY:(target.top+target.height/2-box.top)*sy};
    }
    const route=pending.route;
    if(w!==route.w||h!==route.h)return end();
    const {x,y,size,angle}=envelopeAt(route,u);
    const pulse=rise((u-.72)*4)*(1-rise((u-1)*4));
    ctx.save();
    trail(ctx,pose,route,u);
    light(ctx,pose.inks[0][1],x,y,size*2,.64);
    if(u<1){
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);
      const height=size*paper.naturalHeight/paper.naturalWidth;
      ctx.globalAlpha=rise(u*6)*(1-rise((u-.85)*7));
      ctx.drawImage(paper,-size/2,-height/2,size,height);
      ctx.restore();
    }
    light(ctx,glimmer(),x-size*.24,y-size*.11,size*.84,.87*pulse);
    ctx.restore();
    if(u>=.86&&button.hasAttribute('data-flying')){
      delete button.dataset.flying;
      seal.animate([{transform:'scale(.63) rotate(-16deg)'},{transform:'scale(1.19)'},{transform:'none'}],{duration:370});
    }
  }
  return {send,end,draw};
}
