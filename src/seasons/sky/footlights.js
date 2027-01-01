import {swatch} from '../../christmas/sky-paper.js';
import {firefly} from '../../christmas/firefly.js';
import {motionOf} from '../reel/motion.js';
import {rise} from '../../christmas/growth.js';
import {setting,riverBank,waterLevel} from './places.js';
import {seed,cycle,fade} from '../gallery/pigment.js';

const {sin,cos,max}=Math;
const objects=[
  [77,75,338,325],[510,31,233,373],[846,82,365,312],
  [28,456,402,353],[469,448,312,330],[807,461,435,338],
  [8,830,415,413],[432,879,383,274],[838,871,391,286],
];
const vases=new Map([['valentine',0],['mothers-day',1],['teachers-day',0],['equinox',0],['chongyang',1],['womens-day',1],['arbor',2]]);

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
  const water=riverBank(name);
  for(let i=0;i<lamps.length;i++){
    const [u,v]=lamps[i],x=X+u*W,y=Y+v*H;
    if(x<-.078*H||x>width+.078*H||y>height+.078*H)continue;
    const distance=Math.abs(u-.7);
    const wave=rise(1-Math.abs(showAt-.24-distance*1.37)*1.91);
    const phase=clock*(look.pulse===3?0:1.41+.51*seed(i))+i*2.473;
    const flicker=.56+.18*sin(phase)+.094*cos(phase*2.2)+.67*(pose.sound||0);
    const room=poem?readable(x/width,y/height):1;
    const lamp=(.16+.36*flicker+.52*wave)*(.45+.55*grows)*room;
    const near=pose.fill*(look.palette?0:.61);
    const ink=inks[0],span=Math.min(H*1.03,W);
    light(ink[1],x,y,span*(i?.069:.119),lamp*.83);
    light(ink[0],x,y,span*(i?.027:.04),lamp*(1-near));
    if(wave)star(x,y,span*.041,wave*.69*room*(1-near));
    if(water){
      // The distant windows already have a reflection in the wash.
      // A few moving flecks suffice, and none land on the rocks.
      const n=pose.small?5:9;
      for(let j=0;j<n;j++){
        const q=(j+seed(7*i+j))/n,a=j*7.3+phase;
        const px=x+.008*W*(sin(a)+.27*sin(j*3.2));
        const py=max(y+.044*H,horizon)+(.013+.146*q)*H;
        const bank=clearWater(name,(px-X)/W,(py-Y)/H);
        const gain=name==='milkyway'?.41:name==='canal'?.33:.76;
        light(ink[0],px,py,span*(.009+.03*q),
          (1-q)*(.21+.28*cos(a))*lamp*bank*gain,.127);
      }
    }
  }
}

// Shore profiles measured in the six original washes. Calculate before
// cropping, since a steep portrait view can put a lantern over a rock.
function leftBank(name,v){
  switch(name){
    case 'osmanthus':return .293-.135*rise((v-.862)/.055);
    case 'crossing':return .284-.177*rise((v-.913)/.047);
    case 'estuary':return .19*(1-rise((v-.862)/.056));
    case 'dawn':return .172*(1-rise((v-.82)/.047));
    case 'milkyway':return .324*(1-rise((v-.785)/.043))+.174*rise((v-.885)/.046);
    case 'canal':return .134*(1-rise((v-.83)/.126));
    default:return 0;
  }
}
function rightBank(name,v){
  if(name==='milkyway')return 1-.169*rise((v-.878)/.067);
  if(name==='canal')return .938-.173*rise((v-.571)/.087);
  return 1;
}
export function clearWater(name,u,v){
  const line=waterLevel(name);
  if(!line)return 1;
  return rise((u-leftBank(name,v))/.046)*rise((rightBank(name,v)-u)/.046)*rise((v-line)*22);
}
export function floatingLight(pose,j){
  const {id,X,Y,S,clock,place}=pose,moon=id==='mid-autumn';
  const u=cycle(clock*.023+.383*j+.19);
  const y=(moon?.312:.24)+j*(moon?.039:.059),w=(moon?.059:.073)+.016*j;
  let left=-.478,right=.478;
  if(place){
    // Include the upper edge of the blossom and the highest swell.
    // Route it around the bank instead of fading the flower over a rock.
    const name=setting(id).name;
    const v=(Y+S*y-place.Y)/place.H,dy=(.009+w*.43)*S/place.H;
    const bank=max(leftBank(name,v-dy),leftBank(name,v+dy));
    left=max(left,(place.X+place.W*bank-X)/S+w*.52);
    right=Math.min(right,(place.X+place.W*rightBank(name,v+dy)-X)/S-w*.52);
  }
  const x=left+(right-left)*u;
  return {x,y:y+.009*sin(2*clock+j),w,k:fade(u)*rise((right-left)/.33)};
}

// Width of the object and width of the actual contact are different. The
// porcelain foot, for example, is considerably narrower than the rim.
const supports={
  equinox:[.205,.082,.411],valentine:[.24,.108,.402], 'mothers-day':[.177,.065,.408], 'teachers-day':[.226,.106,.403],
  'womens-day':[.177,.065,.408], chongyang:[.16,.062,.408], arbor:[.289,.153,.396],
  birthday:[.724,.457,.314],eve:[.795,.431,.302],thanks:[.691,.39,.225],
  'winter-solstice':[.605,.251,.306],laba:[.603,.268,.308],
  'minor-heat':[.358,.225,.327],halloween:[.604,.33,.284],'heavy-snow':[.513,.293,.358],
};
let umber,indigo;
export function footlights(ctx,pose,level,height=0){
  const {S,X,Y,id,open,clock,look,fill,light,inks,grows,yaw,tilt}=pose;
  const fallback=grows*(1-fill);
  if(fallback>.02){
    light(inks[0][1],X,Y+level*S,S*.71,.32*fallback,.159);
    light(inks[0][0],X,Y+level*S,S*.398,.18*fallback,.079);
  }
  if(fill<.012)return;
  umber??=swatch([[0,'#231021ff'],[.39,'#321423c2'],[.76,'#3213213b'],[1,'#31101900']]);
  indigo??=swatch([[0,'#130e21f9'],[.43,'#1d152dbb'],[1,'#15133100']]);
  const outside=id==='hello'||id==='youth'||id==='heavy-snow'||id==='chongyang';
  const shadow=outside?indigo:umber;
  const flat=.38+.62*cos(yaw);
  const plate=supports[id];
  const side=id==='birthday'||id==='reading'||id==='arbor'||id==='minor-heat'||id==='womens-day'?-1:1;
  function rest(x,y,span,foot,amount=1){
    const cx=X+S*x,cy=Y+S*y,a=amount*fill;
    light(shadow,cx+S*span*.184*side,cy-.004*S,S*span*1.48,a*.46,.196);
    light(shadow,cx,cy-.008*S,S*foot*1.55,a*.84,.196);
    light(shadow,cx,cy,S*foot*1.1,a*.95,.099);
  }
  ctx.globalCompositeOperation='source-over';
  if(id==='youth'){
    // The penumbra broadens as the ball leaves the ground.
    const q=rise(height/.192);
    light(shadow,X+S*.072*height,Y+S*.295,S*(.482+.132*q),fill*(.89-.55*q),.208);
    light(shadow,X,Y+S*.295,S*.211,fill*(1-rise(height/.03)),.151);
  }else if(id==='hello'||id==='fathers-day'){
    const wheels=id==='hello',x=wheels?.012*sin(clock)*cos(yaw):0;
    const y=wheels?.304:.241,dx=wheels?.23:.226;
    const angle=wheels?-.006+.011*open*sin(clock*1.7):0;
    for(const k of [-1,1]){
      rest(x+k*dx*flat,y+k*dx*angle,wheels?.222:.162,wheels?.094:.078);
    }
    light(shadow,X+S*x,Y+S*(y-.008),.79*S*flat,fill*(wheels?.31:.69),.119);
  }else if(id==='reading'){
    for(const k of [-1,1])rest(.184*k*flat,.238,.45*flat,.391*flat,.86);
    rest(0,.254,.184,.106);
  }else if(id==='christmas-eve'){
    rest(-.061*cos(yaw),.305,.485*flat,.279*flat);
    const depth=.113*cos(yaw)-.184*sin(yaw),scale=1/(1-.46*depth);
    rest((.184*cos(yaw)+.113*sin(yaw))*scale,(.183*cos(tilt)-depth*sin(tilt)+.116)*scale,.224,.115);
  }else if(id==='may20'){
    rest(-.054*cos(yaw),.244,.49,.215);
  }else if(plate){
    rest(id==='equinox'?.033:0,plate[2],plate[0],plate[1]);
  }
  ctx.globalCompositeOperation='lighter';
  if(outside||id==='fathers-day'||id==='reading')return;
  // A candle tints the desk at its near edge and dims when blown out.
  const warm=id==='birthday'?1-.82*open:id==='christmas-eve'?1:id==='halloween'?.71:.17;
  const pulse=look.pulse===3?1:.88+.12*cos(clock*1.51)+.27*(pose.sound||0);
  const width=plate?.[0]??.4,base=plate?.[2]??level;
  const x=X-S*(id==='christmas-eve'?.061:.012);
  light(inks[0][1],x,Y+S*(base+.018),S*width*1.07,fill*warm*pulse*.58,.243);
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
  if(vases.has(id)&&!pose.meadow){
    const type=vases.get(id),bud=type===1;
    const w=bud?.106:type===2?.233:.188;
    const y=type===2?.307:bud?.329:.323;
    const spring=id==='equinox';
    if(behind===(type===2))draw(type,spring?.033:0,spring?.348:y,spring?.144:w);
    if(behind)return;
    const shimmer=.45+.17*cos(clock*1.78)+.28*open;
    const x=X+(spring?.033:0)*S,level=Y+(spring?.348:y)*S;
    light(ink[1],x,level,S*w*1.7,fill*shimmer*.14);
    if(type===0)star(x-S*w*.205,level-S*.014,S*.021,fill*shimmer*.71);
  }
  if(id==='birthday'){
    draw(3,.007,.241,.138,.013*sin(clock*2));
    for(let j=-1;j<2;j++){
      const x=X+S*j*.105,y=Y-S*(.325-j*j*.016);
      light(ink[1],x,y,S*.183,fill*(1-open)*(.39+.09*sin(7*clock+j)));
    }
  }else if(id==='reading'){
    if(umber){
      ctx.save();ctx.translate(X+.232*S,Y+.319*S);ctx.rotate(-.138+.014*open);
      ctx.globalCompositeOperation='source-over';
      light(umber,0,0,S*.247,fill*.84,.161);
      ctx.restore();
    }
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
      const {x,y,w,k:opacity}=floatingLight(pose,j);
      let k=opacity;
      if(pose.frames)for(const frame of pose.frames){
        const gap=Math.hypot(x-frame.x,y-frame.y)-frame.r;
        k*=rise((gap-.05*w)/(.83*w));
      }
      if(k<.012)continue;
      const glow=fill*k*(.65+.27*sin(clock*2.74+j)+.44*(pose.sound||0));
      light(ink[1],X+x*S,Y+(y+.007)*S,S*w*1.77,glow*.68);
      draw(7,x,y,w,.052*sin(clock*1.93+j),k);
      light(ink[0],X+x*S,Y+(y-.005)*S,w*S*.65,glow);
      for(let p=0;p<6;p++){
        const f=(p+seed(p+j*12))/6,drift=.079*sin(p+clock*2+j);
        light(ink[0],X+S*(x+w*drift),Y+S*(y+w*(.297+.483*f)),S*w*(.31+.46*seed(p+193)),
          glow*(1-f)*.62,.136);
      }
    }
  }
  if(id==='equinox'||id==='start-spring'){
    const u=cycle(clock*.061+.21),a=u*6.283;
    const x=.375*cos(a),y=-.173+.19*sin(2*a)+.016*sin(13*a);
    draw(5,x,y,.105,.58*sin(a),.92,.724+.266*sin(9.4*clock));
  }
}
