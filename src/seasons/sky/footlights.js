import {firefly} from '../../christmas/firefly.js';
import {motionOf} from '../reel/motion.js';
import {rise} from '../../christmas/growth.js';
import {setting} from './places.js';
import {seed,cycle,fade} from '../gallery/pigment.js';

const {sin,cos,max}=Math;
const objects=[
  [77,75,338,325],[510,31,233,373],[846,82,365,312],
  [28,456,402,353],[469,448,312,330],[807,461,435,338],
  [8,830,415,413],[432,879,383,274],[838,871,391,286],
];
const vases=new Map([['valentine',0],['mothers-day',1],['teachers-day',0],['chongyang',1],['womens-day',1],['arbor',2]]);

// The opening begins with a light already painted into the setting.
// On a tap the route runs back and the far windows answer in turn.
export function sendLight(pose,elapsed,w,h){
  const {place,id,X,Y,S,small,light,star,inks,look,showAt}=pose;
  if(!place||look.flow===4||look.pulse===3)return;
  const reply=showAt>=0;
  const age=reply?showAt-.18:elapsed;
  if(age<0||age>2.01)return;
  const {lamps}=setting(id),kind=motionOf(id);
  const twin=id==='qixi',water=kind==='tide';
  const blossom=kind==='flower',snow=kind==='frost';
  const ink=inks[water||snow?3:blossom?6:0];
  const stop=id==='birthday'?-.315:twin?-.131:id==='lantern'?-.031:
    water?.18:blossom?.173:kind==='ember'?.058:kind==='breeze'?-.09:0;
  for(let side=-1;side<=(twin?1:-1);side+=2){
    let x,y;
    for(let j=0;j<lamps.length;j++){
      const [u,v]=lamps[side<0?j:lamps.length-j-1];
      x=place.X+u*place.W;y=place.Y+v*place.H;
      if(x>0&&x<w&&y>0&&y<h&&(!twin||(x-X)*side>S*.24))break;
      x=null;
    }
    if(x===null){
      if(!water)return;
      x=X+side*.447*S;y=Y+.246*S;
    }
    const endX=X+(twin?.025*side:id==='newyear'?-.17:0)*S,endY=Y+stop*S;
    const t=(age-(side>0?.089:0))/(reply?1.42:1.16);
    const lift=twin?.16:water?.069:snow?.116:blossom?.17:.14;
    const hue=side>0?inks[0]:ink;
    const stamp=pose.poem?(tile,x,y,d,a)=>light(tile,x,y,d,a*readable(x/w,y/h)):light;
    firefly(stamp,hue[0],hue[1],x,y,endX,endY,S,reply?1-t:t,lift,blossom?.16:.065,
      reply?.85:1,small);
    const beat=rise(1-Math.abs(t-1)*5);
    if(beat>.01)star(reply?x:endX,reply?y:endY,S*.11,beat*.84*(pose.poem&&reply?readable(x/w,y/h):1));
  }
}

// Dampen the effect only under the invitation. A print or a clean
// full-screen view has no copy and keeps all of the painted lanterns.
export function readable(x,y){
  const across=rise((x-.075)/.094)*(1-rise((x-.408)/.11));
  const down=rise((y-.118)/.125)*(1-rise((y-.691)/.133));
  return 1-.934*across*down;
}

// Pin the dust to the actual cone between the projection window and
// the spindle. The centre goes dark for a moment between the two frames.
function cinema(pose,width,height){
  const {place,id,clock,look,inks,showAt,X,Y,S,small,light,poem,fill}=pose;
  const [u,v]=setting(id).lamps[0];
  const x=place.X+place.W*u,y=place.Y+place.H*v;
  if(y<0||x<0||x>=width||y>=height)return;
  const at=showAt<0?0:rise(showAt*2.8)*(1-rise((showAt-2.11)*.78));
  const spin=look.pulse===3?0:clock;
  const arc=fill*(.28+.72*at)*(.93+.07*sin(6.7*spin));
  if(arc<.012)return;
  const tx=X-.054*S,ty=Y-.051*S;
  light(inks[1][1],x,y,.21*S,arc*.59);
  // Feather the edges of the light with overlapping, translucent washes.
  const count=small?19:28;
  for(let i=0;i<count;i++){
    const t=i/count,b=1-t;
    const px=x+(tx-x)*t,py=y+(ty-y)*t;
    const shade=poem?readable(px/width,py/height):1;
    light(inks[1][1],px,py,(.096+.53*t)*S,arc*b*shade*.127*28/count);
  }
  const grains=small?54:94;
  for(let i=0;i<grains;i++){
    const t=cycle(seed(i+230)+spin*(.018+.037*seed(i+13)));
    const a=spin*.86+3.1*i;
    const px=x+(tx-x)*t+S*t*.17*sin(a),py=y+(ty-y)*t+S*t*.204*cos(a*.63);
    const shade=poem?readable(px/width,py/height):1;
    light(inks[i%4?1:0][0],px,py,(.004+.011*seed(i))*S,shade*arc*fade(t)*(.68+.31*sin(a*1.3)));
  }
}

// Light travels away from the foreground tower, then down the ridge.
// The trail belongs to the painting, never to the floating maple leaf.
const walls=[[.83,.71],[.76,.68],[.727,.65],[.806,.609],[.90,.53],[.918,.456],
  [.864,.399],[.788,.343],[.739,.31],[.659,.286],[.584,.248],[.512,.218],
  [.457,.218],[.383,.3],[.349,.371],[.266,.444],[.213,.455]];
function watchtowers(pose,width,height){
  const {place,fill,look,inks,showAt,light,star,poem}=pose;
  if(showAt<0||showAt>3.65||fill<.01||look.pulse===3)return;
  const {X,Y,W,H}=place;
  for(let i=0;i<walls.length;i++){
    const age=showAt-.126*i;
    if(age<=0)break;
    const [u,v]=walls[i],x=X+u*W,y=Y+v*H;
    if(x<0||x>width||y<0||y>height)continue;
    const glow=rise(age*4)*(1-rise((age-.37)/1.11))*fill*(poem?readable(x/width,y/height):1);
    const lamp=i===7||i===15||i===11;
    light(inks[7][1],x,y,H*(lamp?.156:.069),glow*.7);
    light(inks[0][0],x,y,H*(lamp?.046:.023),glow);
    if(lamp)star(x,y,.051*H,glow*.88);
  }
}

// Each window is tied to its painted sill, including during the clean view
// and the portrait export. The light reaches the far bank after a touch.
export function glints(pose,width,height){
  const {place,id,light,star,inks,clock,showAt,grows,look,poem}=pose;
  if(!place)return;
  if(id==='may20')cinema(pose,width,height);
  if(id==='national')watchtowers(pose,width,height);
  const {X,Y,W,H,horizon}=place;
  const {name,lamps}=setting(id);
  const water=name==='crossing'||name==='osmanthus'||name==='estuary';
  for(let i=0;i<lamps.length;i++){
    const [u,v]=lamps[i],x=X+u*W,y=Y+v*H;
    if(x<-.078*H||x>width+.078*H||y>height+.078*H)continue;
    const distance=Math.abs(u-.7);
    const wave=rise(1-Math.abs(showAt-.24-distance*1.37)*1.91);
    const phase=clock*(look.pulse===3?0:1.41+.51*seed(i))+i*2.473;
    const flicker=.56+.18*sin(phase)+.094*cos(phase*2.2);
    const room=poem?readable(x/width,y/height):1;
    const lamp=(.16+.36*flicker+.52*wave)*(.45+.55*grows)*room;
    const ink=inks[0],span=Math.min(H*1.03,W);
    light(ink[1],x,y,span*(i?.069:.119),lamp*.83);
    light(ink[0],x,y,span*(i?.027:.04),lamp);
    if(wave)star(x,y,span*.041,wave*.69*room);
    if(water){
      for(let j=0;j<14;j++){
        const q=j/14,a=j*7.3+phase;
        const px=x+.008*W*(sin(a)+.27*sin(j*3.2));
        light(ink[0],px,max(y+.044*H,horizon)+(.013+.146*q)*H,span*(.018+.054*q),
          (1-q)*(.46+.36*cos(a))*lamp,.066);
      }
    }
  }
}
export function footlights({S,X,Y,id,open,clock,look,fill,light,inks},level,height=0){
  if(!fill)return;
  const y=Y+S*level;
  const width=vases.has(id)?.31:id==='reading'?.84:id==='youth'?.37:.68;
  const active=id==='youth'?.84-3*height:id==='birthday'?1-.82*open:id==='eve'?.34:.74+.26*open;
  const source=look.palette?0:id==='heavy-snow'?3:0;
  light(inks[source][1],X,y+.012*S,S*width*1.18,fill*active*(.53+.08*cos(clock*1.51)),.212);
  light(inks[1][0],X,y+.008*S,S*width*.77,fill*active*.29,.046);
}

// Slots are cropped inside each fully transparent gutter. Invisible supports
// such as the back of the vase never cover a leaf in front of its mouth.
export function keepsakes(ctx,pose,behind=false){
  const {id,S,X,Y,open,clock,fill,art,star,light,inks,look}=pose;
  if(!art||fill<.013)return;
  const ink=inks[0];
  function draw(index,x,y,w,angle=0,op=1,flat=1){
    if(op<=0)return;
    const [a,b,c,d]=objects[index],h=w*d/c;
    ctx.save();
    ctx.translate(X+S*x,Y+S*y);ctx.rotate(angle);
    ctx.scale(flat,1);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=fill*op;
    ctx.drawImage(art,a,b,c,d,-.5*S*w,-.5*S*h,w*S,h*S);ctx.restore();
  }
  if(vases.has(id)){
    const type=vases.get(id),bud=type===1;
    const w=bud?.106:type===2?.233:.188;
    const y=type===2?.307:bud?.329:.323;
    if(behind===(type===2))draw(type,0,y,w);
    if(behind)return;
    const shimmer=.45+.17*cos(clock*1.78)+.28*open;
    light(ink[1],X,Y+S*y,S*w*1.7,fill*shimmer*.38);
    star(X-S*w*.205,Y+S*(y-.014),S*.029,fill*shimmer);
  }
  if(id==='birthday'){
    draw(3,.007,.241,.138,.013*sin(clock*2));
    for(let j=-1;j<2;j++){
      const x=X+S*j*.105,y=Y-S*(.325-j*j*.016);
      light(ink[1],x,y,S*.237,fill*(1-open)*(.8+.19*sin(7*clock+j)));
    }
  }else if(id==='reading'){
    draw(8,.229,.261,.219,-.138+.014*open);
  }else if(id==='goodnight'||id==='exam'){
    const tilt=.143*sin(clock*1.6)+.13*open;
    const x=id==='goodnight'?.179:.27;
    const y=id==='goodnight'?-.074:.187;
    const dx=-.051*sin(tilt);
    draw(4,x+dx,y,.11,tilt);
    star(X+S*(x+dx),Y+S*(y+.006),S*.084,fill*(.55+.31*cos(clock*2)));
  }
  if(look.flow===4)return;
  if(id==='qixi'||id==='mid-autumn'){
    for(let j=0;j<3;j++){
      const u=cycle(clock*.023+.383*j+.19);
      const x=(u-.5)*.957;
      const moon=id==='mid-autumn';
      const y=(moon?.312:.24)+j*(moon?.039:.059)+.009*sin(2*clock+j);
      const w=(moon?.059:.073)+.016*j;
      let k=fade(u);
      if(pose.frames)for(const frame of pose.frames){
        const gap=Math.hypot(x-frame.x,y-frame.y)-frame.r;
        k*=rise((gap-.05*w)/(.83*w));
      }
      if(k<.012)continue;
      const glow=fill*k*(.65+.27*sin(clock*2.74+j));
      light(ink[1],X+x*S,Y+(y+.007)*S,S*w*1.77,glow*.68);
      draw(7,x,y,w,.052*sin(clock*1.93+j),k);
      light(ink[0],X+x*S,Y+(y-.005)*S,w*S*.65,glow);
      for(let p=0;p<8;p++){
        light(ink[0],X+S*(x+.005*sin(p+clock*2)),Y+S*(y+w*.31+p*.005),S*w*(1-p*.072),
          glow*(1-p/8)*.67,.054);
      }
    }
  }
  if(id==='equinox'||id==='start-spring'){
    const u=cycle(clock*.061+.21),a=u*6.283;
    const x=.375*cos(a),y=-.173+.19*sin(2*a)+.016*sin(13*a);
    draw(5,x,y,.105,.58*sin(a),.92,.724+.266*sin(9.4*clock));
  }
}
