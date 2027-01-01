import {daylight,subjectFrame} from './daylight.js';
import {suspension} from './marionette.js';
import {position,setting} from './places.js';
import {daybreak} from './morning.js';
import {sampling} from './budget.js';
import {footlights,glints,keepsakes,sendLight,clearWater} from './footlights.js';
import {paintScene,dissolve,inFront} from './pigments.js';
import {foil} from './goldleaf.js';
import {fittings,inlaid,stainsFor,pageFlower} from './brushwork.js';
import {magpies} from './magpies.js';
import {orbit} from './orbit.js';
import {frontAngle,spinRate} from './turn.js';
import {wisps} from './wisps.js';
import {loosen} from './press.js';
import {rise} from '../../christmas/growth.js';
import {starRiver} from '../../christmas/galaxy.js';
import {glimmer} from '../../christmas/lustre.js';
import {swatch} from '../../christmas/sky-paper.js';
import {seed,cycle,fade,layer} from '../gallery/pigment.js';
import {scenery,writing} from '../gallery/light.js';
import {defaults,timeRate,inPicture} from '../studio/design.js';
import {drawPendants,pendantPoses} from '../photos/pendants.js';
import {responses} from '../gallery/responses.js';
import {afterlight,pool} from './afterlight.js';
import {canopy,scatter} from './canopy.js';
import {exposure} from './exposure.js';
import {pivot} from './play.js';
import {starfall} from './starfall.js';
import {meetingAt,splashAt} from './cues.js';
import {dewTip} from './garden.js';
import {contactSpace} from './resonance.js';
import {arrival,arrive} from './entrance.js';
import {glide,leafLight,rebound,station,steamAt,helpYourself,scoop,reedTip,twigWind,stemLean} from './movement.js';
import {sceneOf} from '../scenes.js';
import {sculpture} from './subjects.js';
import {frameFor,water,camera,mountFrame,atmosphere,tone} from './view.js';
import {TAU} from './grains.js';

const {sin,cos,min,max,abs}=Math;
const lamps=new Map();
const tints=['#ffbd4f','#fff5d7','#ff7771','#7abcdc','#7de0af','#b19afa','#ffa9cd','#ff843d'];
const accents=[null,'#a1e6ff','#ff96bd','#c2acff','#92efba','#ffcf72','#ffbde1','#ff6d42','#ffa856'];
function brushes(palette){
  if(!lamps.has(palette)){
    const swatches=tints.map((base,i)=>{
      const ink=palette===6?tints[(i+3)%8]:i===0||i===3?accents[palette]||base:base;
      return [swatch([[0,'#ffffed'],[.169,ink],[.32,ink+'c3'],[.58,ink+'44'],[1,ink+'00']]),
        swatch([[0,ink+'e6'],[.16,ink+'a0'],[.44,ink+'30'],[1,ink+'00']])];
    });
    lamps.set(palette,swatches);
  }
  return lamps.get(palette);
}
let galaxy;
const shadows=new Map();
function twilight(fold){
  if(shadows.has(fold))return shadows.get(fold);
  const shadow=swatch([[0,'#213353f8'],[.32,'#27395ce8'],[.59,'#3b507cb1'],[.81,'#4a5b844a'],[1,'#695e8600']]);
  // Fade out before reaching the inscription. Cache the three washes
  // so a rotation never needs a full-size mask or a readback.
  if(fold){
    const c=shadow.getContext('2d'),n=shadow.width;
    const fade=c.createLinearGradient(0,0,fold==='left'?n:0,fold==='top'?n:0);
    fade.addColorStop(.234,'#0000');fade.addColorStop(.28,'#0001');
    fade.addColorStop(.35,'#000e');fade.addColorStop(.4,'#000');
    c.globalCompositeOperation='destination-in';
    c.fillStyle=fade;c.fillRect(0,0,n,n);
  }
  shadows.set(fold,shadow);
  return shadow;
}

export function project(x,y,z,yaw,tilt){
  const u=x*cos(yaw)+z*sin(yaw),v=z*cos(yaw)-x*sin(yaw);
  const depth=v*cos(tilt)+y*sin(tilt),scale=1/(1-depth*.61);
  return [u*scale,(y*cos(tilt)-v*sin(tilt))*scale,depth];
}
// The particle tide and its reflection use the same sampled depths and
// perspective. Only the reflection is stretched by the moving water.
export function renderSky(ctx,w,h,card,t,props={}){
  const {small=false,photos=[],atlas,arrange,print=false,turn,events=[],still=false}=props;
  const {id}=card,field=props.view||frameFor(w,h,arrange,print);
  const slow=props.live&&props.slow,compact=small||slow;
  const look=defaults(card),reduced=still||card.motion==='still',soft=card.motion==='soft';
  const clock=reduced?3.6:t*timeRate(card);
  const elapsed=reduced?3.9:t-(props.start||0);
  const showAt=reduced?-1:props.beat??-1;
  const open=showAt<0?0:rise(showAt/meetingAt)*(1-rise((showAt-2.49)/1.21));
  const lit=clampLamp(look.glow)*(soft?.82:1);
  const inks=brushes(look.palette);
  const grains=card.motion==='ink';
  const twist=frontAngle(props.bearing??camera(turn,t));
  const day=daylight(card),view=subjectFrame(card,field,twist);
  const {size:S,x:X,y:Y,tall}=view;
  // Keep all coats of paint facing forward. Past the edge of the wash,
  // the volume consists solely of particles with their own depths.
  const peel=rise((abs(twist)-.117)/.485);
  const yaw=twist+(grains?0:1-peel)*(sin(clock*.462)*.16+.078+open*.12*sin(showAt*1.64));
  const tilt=-.116+.043*cos(clock*.653);
  const ca=cos(yaw),sa=sin(yaw),ct=cos(tilt),st=sin(tilt);
  const grows=rise(elapsed/2.31);
  const factor=S/650;
  const hasWords=Boolean(card.sketch||card.lights);
  const wordTime=cycle((showAt>=0?showAt:clock)/9);
  const shimmer=hasWords?1-.7*(reduced?1:fade(wordTime)*rise((.74-wordTime)*9)):1;
  const ripple=water(id),waterline=.219;
  const points=sculpture(id);
  const press=!soft&&!reduced&&props.press;
  const solid=!!props.art&&card.motion!=='ink';
  // A still may only be drawn once after the sheet decodes.
  const loaded=props.loaded&&!reduced?rise((t-props.loaded)/.61):1;
  const unbound=1-(1-peel)*(1-dissolve(press,t));
  const fill=solid?loaded*rise((elapsed-(soft?.21:1.31))/(soft?.94:1.11))*(1-unbound):0;
  const focus=soft||look.pulse===3||look.path?0:open*shimmer;
  const paper=fill*(look.palette||look.pulse||look.glow===2?.39:1);
  const track=cycle(clock/7.35);
  ctx.save();
  // Keep the weather in the picture as the camera travels. Uniform scaling
  // keeps petals, snow and independent tap targets round on portrait screens.
  // A pressed or turned watercolour dissolves into stars. Let a pool of blue
  // gather underneath the stars while the page and the writing stay sunlit.
  if(day&&unbound>.01){
    ctx.save();
    ctx.translate(X,Y);
    ctx.scale(field.size,field.size);
    ctx.globalAlpha=unbound;
    const fold=print||arrange?'':tall&&Y>h*.6?'top':!tall&&X>w*.6?'left':'';
    ctx.drawImage(twilight(fold),-1.14,-1.14,2.28,2.28);
    ctx.restore();
  }
  const weather=atmosphere(card),gain=soft?.52:.88-.19*focus;
  const skyHeight=tall&&!print?min(h*.56,field.size*1.23):h;
  if(tall&&!print)ctx.translate(0,field.y-skyHeight/2);
  const air=layer(ctx,w,skyHeight,atlas,gain,weather,clock,compact);
  // Custom ribbons are rendered around the subject here. The gallery
  // renderer still supplies the weather, horizon and distant fireworks.
  air.spatial=true;
  air.air={left:tall||print?.06:.444,right:.964,horizon:.66,scene:sceneOf(id),rain:weather.fall===8};
  scenery(air,clock,true);
  ctx.restore();
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  function light(tile,x,y,d,a,k=1){
    if(a<.024||d<.27)return;
    ctx.globalAlpha=min(1,a);ctx.drawImage(tile,x-d*.5,y-d*k*.5,d,d*k);
  }
  function star(x,y,d,a,c=0){
    light(inks[c][1],x,y,d*1.89,a*.59);
    light(inks[c][0],x,y,d*.46,a*.89);
    light(glimmer(),x,y,d,a);
  }
  // A faint continuation of the Christmas sky reaches above the fold.
  // Keep its brightest stars off the lettering, even on a narrow screen.
  if(id==='qixi'&&look.dust&&!look.sky&&!look.view&&!look.palette){
    galaxy??=starRiver(swatch,[inks[0][0],inks[1][0],inks[3][0],inks[5][0]]);
    ctx.save();ctx.globalAlpha=.33;
    galaxy(ctx,w,h,clock,(brush,x,y,d,a)=>{if(!slow||a>.22)light(brush,x,y,d,a*.61);});
    ctx.restore();
  }
  if(look.dust){
    const dust=look.dust*(compact?74:137),rich=look.dust>1;
    const unit=min(w,h)/520;
    const spin=twist+(grains?0:spinRate(card)*clock*.54),dc=cos(spin),ds=sin(spin);
    if(day)ctx.globalCompositeOperation='source-over';
    for(let i=0;i<dust;i++){
      const n=seed(i+81),u=cycle(seed(i+163)+clock*(.011+.023*n)),a=2.3*i+clock*.8;
      const dx=seed(i+206)-.5,dz=seed(i+475)-.5,depth=dz*dc-dx*ds;
      const x=w*(.5+dx*dc+dz*ds+.012*sin(a)),y=h*(1-u+.04*depth);
      if(x<0||x>w)continue;
      const onPaper=!print&&(tall?y<h*.47:x<w*.49&&y<h*.7);
      const quiet=onPaper&&(!tall||abs(x/w-.5)<.36)?.16:1;
      const opacity=quiet*fade(u)*(.19+.6*cos(a)**6)*(1-.54*focus)*(rich?1:.78);
      const size=(2.6+5.4*n*n)*unit*(1+.54*depth);
      const c=i%5===0?3:i%3?1:0;
      light(day?foil(c):inks[c][0],x,y,size*(day?1.6:1),opacity*(day?.61:1));
      if(i%11===0)star(x,y,18*unit,opacity*.81,c);
      else if(i%7===0)light(inks[c][1],x,y,size*5,opacity*.4);
    }
    if(day)ctx.globalCompositeOperation='lighter';
  }
  const place=look.view||props.painted===false||!props.art?null:position(id,w,h,props.groundView||field);
  const bank=ripple&&place?setting(id).name:null;
  if(ripple)for(let i=0;i<(compact?48:93);i++){
    const u=seed(i+122),v=seed(i+520),a=clock*(.78+v)+v*12;
    const x=(u-.5)*(.88-v*.23)+.022*sin(a),y=.222+.241*v*v;
    const clear=bank?clearWater(bank,(X+x*S-place.X)/place.W,(Y+y*S-place.Y)/place.H):1;
    const opacity=(1-v)*(.07+.42*sin(a)**4)*grows*(1-.52*fill)*clear;
    light(inks[i%3?3:0][0],X+x*S,Y+y*S,S*(.016+.047*seed(i+270)),opacity,.107);
  }
  const height=id==='youth'?rebound(showAt):0;
  const below=pool(id);
  const sound=soft||reduced||look.pulse===3||!props.live?0:props.pulse||0;
  const glow=lit*shimmer*(1+.23*sound);
  const meadow=day&&(id==='equinox'||id==='chongyang');
  const cues={meadow,sound,day:!!day,twist,S,X,Y,yaw,tilt,id,open,clock,t,showAt,poem:!tall&&!print&&!arrange,small:compact,look,fill:fill*shimmer,grows,wind:look.wind===1?-1:1,
    art:props.art?.props,light,star,inks,place};
  if(focus)exposure(ctx,cues,tone(id)[0],focus*lit*grows);
  if(!look.view){
    if(!day||id==='newyear'||id==='birthday')glints(cues,w,h);
    if(!soft&&!reduced&&id!=='may20'&&id!=='national')sendLight(cues,elapsed,w,h);
  }
  if(below&&!meadow)footlights(ctx,cues,below,height);
  const flock=id==='qixi',wind=look.wind===1?-1:1;
  const wave=turn&&t>turn.time&&turn.speed?rise(1-abs(t-turn.time-.33)/.66):0;
  const edge=sa**4;
  const orbitLight=shimmer*(soft?.23:grains?1:look.flow?.94:.69+.31*unbound)*(1-.28*focus);
  orbit(cues,'back',orbitLight);
  const entry=card.motion==='ink'?1.28:1;
  const incoming=elapsed<3.1&&!soft?arrival(id):null,flight={};
  const size=small?6.6:5.44;
  const swing=suspension(id,clock,open);
  const hingeY=swing?.pin,hinge=swing?.angle??0;
  const hc=cos(hinge),hs=sin(hinge);
  const vessel=id==='journey'||id==='labour'||id==='dragon-boat'||id==='newyear';
  const skyBoat=id==='graduation'||id==='dragon-head';
  const plane=id==='graduation'&&open?glide(showAt):null;
  const spin=id==='minor-heat'?.618:id==='may20'?.109:.34;
  const rotation=clock*spin+TAU*(id==='minor-heat'?3:1)*rise(showAt/3.1);
  const rc=cos(rotation),rs=sin(rotation),[cx,cy]=pivot(id);
  const wing=.32+.24*sin(clock*2.98)+open*.38;
  const inside=id==='lantern'||id==='halloween',winter=id==='christmas-eve';
  const plum=id==='start-spring'?twigWind(clock,open):0;
  const flowers=['valentine','mothers-day','teachers-day','womens-day','equinox','chongyang','start-spring'].includes(id);
  const season=['start-autumn','white-dew','qingming','arbor','autumn','national','meeting','exam'].includes(id);
  if(swing){
    const root=Y+hingeY*S;
    const from=print||!tall?0:max(0,root-S*.245);
    // The last stitch always touches the clasp. Stagger soft grains on
    // either side of the thread, tapering into the shade above the poem.
    const length=root-from+S*swing.drop;
    const stitches=min(168,max(54,Math.ceil(length/(S*.0027))));
    const k=id==='solstice'?1:0;
    for(let i=0;i<=stitches;i++){
      const f=i/stitches,d=f*length;
      const belowPin=Math.max(0,d-(root-from));
      const local=-hs*belowPin/S;
      const [u,v]=project(local,(from+d-(1-hc)*belowPin-Y)/S,0,twist,tilt*peel);
      const x=X+S*(u+.0012*sin(i*1.8)+.0024*sin(6.28*f));
      const y=Y+S*v;
      const sheen=.53+.42*cos(d*171/S+clock*.5);
      const strength=grows*rise(f*3.6)*(.62+.32*sheen);
      light(inks[k][0],x,y,S*.0063,strength*.76);
      if(i%11===0)light(inks[0][1],x,y,S*.014,strength*sheen*.7);
    }
  }
  const serving=id==='eve'?helpYourself(showAt):null;
  const page=id==='reading'?pageFlower(showAt,open):null;
  const spoon=id==='winter-solstice'?scoop(showAt):null;
  const dew=id==='qingming'||id==='white-dew';
  const sway=y=>(.052*sin(clock*1.39+2*y)+open*.052)*(.335-y);
  const falling=dew?Math.min(1,Math.max(0,(showAt-.23)/(splashAt-.23))):0;
  let dropX=0,dropY=0;
  let twig,dropCenter;
  if(id==='qingming'&&fill){
    // Follow the six cut stem ends and the lowest leaf in the actual wash.
    // The far end of the branch disappears into the canopy above.
    const {surface}=contactSpace({id,clock,open,yaw,tilt,painted:fill,project},showAt);
    twig=[];
    dropCenter=project(dewTip[0]+sway(dewTip[1]),dewTip[1]+(showAt>2.83?0:.122*falling*falling),dewTip[2],yaw,tilt);
    for(let i=0;i<3;i++){
      const branch=surface(i);
      twig.push(branch(.361,.015),branch(.589,.015));
      if(i===2){
        const [tx,ty]=branch(.601,.967);
        const [mx,my]=project(dewTip[0]+sway(dewTip[1]),dewTip[1],dewTip[2],yaw,tilt);
        dropX=(tx-.5-mx)*fill;
        dropY=(ty-.5-my+.011)*fill;
      }
    }
    const [x,y]=twig[5];
    twig.push([x+.079,y-.048],[x+.127,y-.13]);
  }
  if(id==='white-dew'&&fill){
    const [mx,my]=project(dewTip[0]+sway(dewTip[1]),dewTip[1],dewTip[2],yaw,tilt);
    const [tx,ty]=reedTip(clock,showAt,open);
    dropX=(tx-mx)*fill;dropY=(ty-my)*fill;
  }
  const dial=id==='fathers-day'?station(showAt)-1:0;
  const leafLevels=id==='exam'?[0,1,2,3].map(i=>leafLight(i,showAt)):null;
  const sun=id==='newyear'?daybreak(cues,elapsed,yaw,glow):null;
  // A thin wash underneath the point field gives the paper, moon and glass
  // some substance. It is lit by the same source as their moving surface.
  function underpaint(x,y,z,width,ink,opacity,aspect=1){
    const [u,v,d]=project(x,y,z,yaw,tilt);
    const through=1-paper*(inside||winter||id==='mid-autumn'?.4:.77);
    light(inks[ink][1],X+S*u,Y+S*v,width*S/(1-d*.61),through*opacity*grows*shimmer,aspect);
  }
  if(id==='fathers-day'){
    underpaint(.08+.017*dial,-.071,.095,.164,2,.75+.25*open,.8);
    underpaint(-.133,0,.09,.36,0,.19+open*.39*(.5+.5*cos(14*showAt)));
  }else if(id==='eve'){
    underpaint(0,.131,0,.93,2,.79,.487);
    underpaint(.062+serving.x,.026+serving.y,.06+serving.z,.271,0,.56,.714);
  }else if(id==='winter-solstice'){
    underpaint(.034+spoon.x,-.169+spoon.y,.08,.314,1,.92);
    underpaint(0,.051,0,.88,3,.51,.52);
  }else if(id==='laba')underpaint(0,.007,0,.82,7,.64,.43);
  else if(id==='thanks')underpaint(0,.037,0,.92,7,.52,.41);
  else if(inside){
    const cx=swing?-.374*hs:0;
    underpaint(cx,-.048,0,.88,id==='lantern'?2:7,.85+open*.15,.89);
    underpaint(cx,-.04,0,.48,0,.48+open*.36);
  }else if(id==='mid-autumn')underpaint(-.07,-.03,0,.84,0,.84);
  else if(winter)underpaint(-.06,-.243,0,.52,0,.89);
  else if(id==='solstice')underpaint(-.209*hs,-.132,0,.586,3,.45);
  else if(id==='valentine')underpaint(.014,-.133,.084,.64,2,.54);
  else if(id==='start-summer')underpaint(-.374*hs,-.048,0,.51,1,.58,1.26);
  else if(id==='birthday')for(let k=-1;k<=1;k++)underpaint(.105*k,-.325+.016*k*k,0,.249,0,.84*(1-open));
  else if(id==='youth')underpaint(0,-height,0,.812,7,.59);
  else if(id==='meeting'){
    underpaint(-.125,.065,-.094,.545,2,.62,.41);
    underpaint(-.068,.234,-.138,.517,4,.52,.4);
  }else if(id==='heavy-snow')underpaint(0,.067,0,.7,1,.48,1.28);
  function paint(){
    if(fill>0)paintScene(ctx,props.art.paint,id,{S,X,Y,time:clock,age:showAt,open,yaw,tilt,look,small:compact,
      opacity:fill*shimmer,lit,meadow,day:!!day,ambientOnly:soft,landing:props.landing},{star,light,inks});
  }
  const trailLight=lit*grows*(1-.55*orbitLight)*(1-.31*focus)*(1-paper*(day?.18:flock?.27:.38))*(1+sound*.44);
  const trail=!look.flow&&!soft&&wisps(id,{S,X,Y,time:clock,wind,open,lit:trailLight,small:compact,yaw,tilt},
    {light,star,inks,day,ctx});
  if(trail)trail(false);
  const foreground=inFront(id);
  if(id==='arbor')keepsakes(ctx,cues,true);
  if(flock&&!soft&&!look.path)starfall(cues,glow*grows);
  if(!foreground)paint();
  if(fill&&(id==='birthday'||id==='minor-heat'||id==='meeting'))fittings(ctx,cues,project);
  const accent=(page||id==='equinox'||id==='mid-autumn')&&atlas?.naturalWidth;
  if(accent)inlaid(ctx,cues,atlas,project,page);
  const stains=stainsFor(id,fill);
  const glowPhase=clock*1.7;
  const softness=flowers||id==='goodnight'?.75:id==='mid-autumn'?.81:id==='qixi'?.88:1;
  const pulseAt=showAt>=0&&showAt<2.56?showAt*.595-.069:-1;
  // Two banks: the distant sparkle is smaller and cooler than the foreground.
  const {samples,boost,detail}=sampling(points,id,small,print&&!props.live,fill>=.999,slow);
  // Give the assembling grains a painted edge against the pale sky.
  // Switch the whole bank together instead of changing blend mode per dot.
  const sunlit=day&&incoming&&fill<.995;
  if(sunlit)ctx.globalCompositeOperation='source-over';
  for(let j=0;j<samples.length;j++){
    const {index:i,p,persistent,priority,delay}=samples[j];
    const a=p.angle,v=p.s;
    const leafPage=p.part===17;
    const keep=leafPage?open>0:persistent;
    if(!keep&&fill>=.995)continue;
    let {x,y,z}=p,opacity=leafPage&&keep?1-fill*(1-.51*open):1;
    if(swing){
      const h=y-hingeY;
      y=h*hc+x*hs+hingeY;x=x*hc-h*hs;
      if(y>.201&&id!=='solstice')x+=(y-.201)*.21*sin(clock*1.82-.92);
    }
    if(vessel&&p.part!==4){
      x+=.014*sin(clock*.796)+open*.015;
      y+=.008*sin(glowPhase+x*4);
    }
    if(skyBoat){
      y+=.029*sin(clock*1.6+x*2);
      x+=.013*cos(clock*1.2+y*2);
      if(plane){
        const u=x*plane.c-y*plane.s;
        y=plane.y+(x*plane.s+y*plane.c)*plane.scale;
        x=plane.x+u*plane.scale;
        z=z*plane.scale+plane.z;
      }else if(id==='dragon-head'){y-=open*.057;x+=open*.039;}
    }
    if(season&&!(id==='meeting'&&p.z<-.08))x+=sway(y);
    if(flowers&&p.part===35){
      if(id==='start-spring')x+=stemLean(y,plum);
      else{
        x+=.32*stemLean(y,twigWind(clock,open));
        // Gather the stems above the vase mouth. Let them fan back out
        // into the full wire-free sculpture as the paint dissolves.
        const spring=id==='equinox',neck=meadow?.414:spring?.294:.247;
        const taper=fill*rise((y-neck+.162)/.167);
        x+=(spring?.033-x:-x)*taper;
        if(y>neck+.027)opacity*=1-fill*rise((y-neck-.027)/.035);
      }
    }else if(flowers&&y<.04){
      const f=rise((.04-y)*5);
      x*=1+f*(.021*sin(clock*1.32)+.083*open);
      y-=f*.031*open;
      if(open&&v<.17){
        x+=open*(cos(a)*.144+.101*wind);
        y+=open*(sin(a)*.164+.096*showAt);opacity=1-.54*open;
      }
    }
    if(height)y-=height;
    let sparkle=0;
    if(leafLevels&&p.part>=18&&p.part<=21){
      const lit=leafLevels[p.part-18];
      sparkle=lit*(.13+.84*p.phase)*(.5+.5*p.phase);
      opacity=.76+.24*lit;
      z+=.042*p.phase*lit;
    }else if(p.part===22&&open){
      const f=(x+.112)/.54-cycle(showAt*.92);
      sparkle=open*2.7*Math.exp(-71*f*f);
    }else if(p.part===23){
      x+=.017*dial;sparkle=1.34*open;
    }else if(p.part===24){
      const a=dial*.33,d=y-.084;
      x-=d*sin(a);y=.084+d*cos(a);
    }
    if(p.part===17&&open){
      // One page turns on the binding and settles before the flower lands.
      const f=rise((showAt-.12)/1.23)*(1-rise((showAt-2.49)/1.18));
      const lift=sin(Math.PI*f)*x;
      x*=cos(Math.PI*f);y-=lift*.84;z+=lift*.15;
    }
    if(id==='dragon-head'){
      const line=(.31-x)*1.41;
      y+=line*(.014+.063*open)*sin(10*line+clock*3.86);
      z+=line*.046*cos(8*line+clock*2.4);
    }
    if(id==='ordinary'&&open){
      const path=TAU*rise(showAt/3.7);
      x+=.153*open*sin(path);y-=.107*open*(1-.45*cos(path*2));z-=.091*open;
    }
    if(p.part===14&&page){
      y+=page.y;x+=page.x;z+=page.z;
    }
    if(p.part===15){
      y+=.122*falling*falling;
      opacity=1-rise((falling-.89)/.11);
      if(showAt>2.83){
        const bead=rise((showAt-2.83)/.84);
        y=dewTip[1]+(p.y-dewTip[1])*bead;
        opacity=bead;
      }
    }
    if(p.part===16&&serving){
      const a=x-.062,b=y+.078;
      x=.062+serving.x+a*cos(serving.angle)-b*sin(serving.angle);
      y=.026+serving.y+b*cos(serving.angle)+a*sin(serving.angle);
      z+=serving.z;
    }else if(p.part===16&&spoon){y+=spoon.y;x+=spoon.x;}
    if(p.part===3){
      x+=.041*cos(2.5*clock)*(y-.05)*4;
      y+=.018*sin(2.5*clock);
    }else if(p.part===4&&sun){
      const xx=sun.x+S*x,yy=sun.y+S*y;
      if(yy<sun.edge){
        const a=.24+.63*cos(clock*1.61+p.angle)**6;
        light(inks[p.ink][0],xx,yy,S*.011*p.size,glow*a*grows*(.41+.39*sun.visible)*(1-.81*paper));
      }
      continue;
    }else if(p.part===6){
      z+=sin(wing)*abs(x);x*=cos(wing);
    }else if(p.part===7&&id==='laba'){
      opacity=steamAt(flight,p,clock,showAt,wind);
      x=flight.x;y=flight.y;z=flight.z;
    }else if(p.part===7){
      const steam=cycle(p.phase+clock*.241+open*.15);
      x+=.044*(cos(steam*6+clock*.97)-cos(p.phase*6))+steam*.092*open*wind;
      y+=.224*(p.phase-steam)+(id==='eve'?.103:0);opacity=fade(steam)*(.81+.17*open);
      if(spoon&&abs(p.x-.034)<.094){
        y+=spoon.y*(1-.68*steam);
        x+=spoon.x*(1-.56*steam);
      }
      if(serving&&p.x>.045){
        y+=serving.y*(1-.55*steam);
        x+=serving.x*(1-.43*steam);opacity*=.58;
      }
    }else if(p.part===8||p.part===9){
      const ox=p.part===9?x<0?-.222:.192:cx,oy=p.part===9?.121:cy;
      const dx=x-ox,dy=y-oy;
      x=ox+dx*rc-dy*rs;y=oy+dx*rs+dy*rc;
    }else if(p.part===10){
      x+=p.phase*(.009*sin(clock*7.53+x*31)+.008*cos(clock*4.1)+open*.052);
      y+=p.phase*.01*cos(clock*5.71);opacity=winter?1:1-open;
    }else if(p.part===12&&open){
      y+=open*(.22+.14*v)*showAt*.55;
      x-=open*(.24+.165*cos(a)+.115*wind);
      opacity=1-.65*open;
    }else if(p.part===11){
      const trail=y-.09;
      x+=trail*(.145+.196*open)*sin(clock*1.81-p.phase);
      z+=.066*sin(5*x+clock*1.5)*p.phase;
    }
    let grow=soft?rise(elapsed/1.21):1;
    if(incoming){
      arrive(flight,incoming,p,x,y,z,elapsed,entry,wind);
      x=flight.x;y=flight.y;z=flight.z;grow=flight.amount;
    }
    const loose=loosen(flight,press,x,y,z,a,v,t);
    if(loose){x=flight.x;y=flight.y;z=flight.z;}
    // At the edge a paper sheet has several lit fibres through its
    // thickness. Keep their positions deterministic as the camera turns.
    z+=(flock?.103:.084)*edge*(v-.5)*sin(a);
    const depth=z*ca-x*sa,d=depth*ct+y*st,s=1/(1-.61*d);
    let u=(x*ca+z*sa)*s,b=(y*ct-depth*st)*s;
    if(p.part===39&&twig){
      const at=7*p.phase,k=min(6,Math.floor(at)),f=at-k;
      const [x1,y1]=twig[k],[x2,y2]=twig[k+1];
      const tx=x1+(x2-x1)*f-.5+.005*(v-.5);
      const ty=y1+(y2-y1)*f-.5-.009*sin(Math.PI*f)+.003*cos(a);
      u+=(tx-u)*fill;b+=(ty-b)*fill;
      const tip=1-rise((at-5.64)/1.36);
      opacity*=1-fill+fill*.128*tip;
    }
    if(p.part===15){
      if(dropCenter){
        const [cx,cy]=dropCenter;
        u+=(cx-u)*.27*fill;
        b+=(cy-b)*.26*fill;
      }
      u+=dropX;
      b+=dropY*(showAt>2.83?1:1-falling*falling);
      opacity*=1-(id==='qingming'?.62:.28)*fill;
    }
    const pulse=cos(a+clock*(1.27+v*1.84));
    const square=pulse*pulse,blink=square*square*square;
    const pass=look.pulse===3||soft?0:rise(1-abs(delay-(track*2.13-.34))*8);
    const echo=pulseAt<0?0:rise(1-abs(delay-pulseAt)*6);
    const gleam=look.pulse===1?.29+.28*cos(clock*1.5+u*3+b)
      :look.pulse===2?(.5+.5*cos(11*u-4*b-clock*2.5))**3
      :look.pulse===3?.12:look.pulse===4?.32+.32*cos(22*Math.hypot(u,b)-clock*3):blink;
    const settling=incoming?rise(1-abs(grow-.824)*5.68):0;
    const flash=echo+.51*pass+.55*loose+(day?1.2:.73)*settling;
    let alpha=(1-(flock?.47:id==='mid-autumn'?.12:.38)*edge)*softness*(.38+gleam*.45+flash*.491+wave*.18)*(.91+.81*d)*opacity*glow*(.09+.91*grow)*(keep?1:1-fill);
    const xx=X+u*S,yy=Y+b*S;
    const radius=(size+gleam*1.35+flash*1.68)*factor*p.size*s*(priority?persistent?detail:boost:1);
    if(alpha<.032)continue;
    const color=inks[p.ink];
    if(stains&&(p.part===35||stains.stand&&persistent)){
      const frame=id==='minor-heat'&&p.z>0;
      const foot=id==='minor-heat'&&p.y>.279&&p.z<0;
      const tint=frame?p.s>.57:p.s>.83;
      ctx.globalCompositeOperation='source-over';
      const strength=meadow?1-rise((y-.28)/.133):foot?.08:id==='minor-heat'&&!frame?.13:1;
      light(tint?stains.light:stains.dark,xx,yy,radius*(frame?1.43:1.64),fill*shimmer*(.48+.29*p.s)*strength);
      if(!sunlit)ctx.globalCompositeOperation='lighter';
      alpha*=1-fill*(.94-.24*echo);
    }else if(p.part===38||id==='meeting'&&p.z<-.08){
      alpha*=1-fill*(.927-.31*echo);
    }else if(p.part===7&&fill){
      // Diffuse the warm vapour as it rises. A few bright beads remain
      // in the cloud while the grains are changing into paint.
      if(i%3===0)light(inks[1][1],xx,yy,S*(.051+.051*v),alpha*fill*(id==='laba'?.35:.192),1.33);
      alpha*=1-.91*fill;
    }else if(p.part===10&&fill){
      if(i%7===0)light(inks[look.palette?0:7][1],xx,yy,S*(winter?.073:.052),alpha*fill*.46,1.65);
      alpha*=1-.63*fill;
    }else if(accent&&(p.part===14||p.part===36||id==='mid-autumn'&&persistent)){
      alpha*=1-fill*(p.part===12?.91-.75*open:.95);
    }else if(p.part===30||p.part===17||p.part===6||p.part===15){
      alpha*=1-.48*paper;
    }
    if(alpha<.032)continue;
    if(sparkle>.02){
      light(inks[p.part===23?2:leafLevels?4:0][0],xx,yy,radius*(1.39+sparkle*.69),alpha*sparkle);
      if(i%41===0)star(xx,yy,22*factor,sparkle*alpha);
    }
    if(p.part===7&&id==='laba'&&fill<1){
      if(i%3===0)light(inks[1][1],xx,yy,S*(.051+.056*v),alpha*.57*(1-fill));
      if(i%37===0)star(xx,yy,S*.023,alpha*.86*(1-fill));
    }
    if(sunlit)light(foil(p.ink),xx,yy,radius*1.18,alpha*(1-fill)*.81);
    light(color[0],xx,yy,radius,alpha);
    if(i%7===0&&alpha>.152)light(color[1],xx,yy,radius*5.1,alpha*.32);
    else if(i%17===0)light(color[1],xx,yy,radius*5,alpha*.43);
    if(i%83===0||i%91===0)star(xx,yy,(17+23*min(1,alpha))*factor,alpha*.94*(1-.74*paper),p.ink);
    if(ripple&&fill<.995&&i%5===0&&b<.195){
      const v=waterline+(.193-b)*.41;
      const x=xx+S*.017*sin(clock*2.01+v*94+a),y=Y+v*S;
      const clear=bank?clearWater(bank,(x-place.X)/place.W,(y-place.Y)/place.H):1;
      light(color[0],x,y,radius*4,alpha*.34*clear*rise((.456-v)*6)*(keep?1-fill:1),.105);
    }
  }
  if(sunlit)ctx.globalCompositeOperation='lighter';
  if(foreground)paint();
  orbit(cues,'front',orbitLight);
  const hanging=photos.length&&inPicture(card);
  const span=min(S*1.04,w*.94);
  const mount=hanging&&mountFrame(card,twist,t);
  const poses=hanging&&pendantPoses(card,photos,props.mountClock??clock,twist,mount);
  if(cues.art){
    if(hanging&&(flock||id==='mid-autumn')){
      cues.frames=poses.filter(p=>!p.hidden).map(p=>({
        x:(p.x/900-.5+mount.x)*span/S,
        y:((p.y-300)/900+mount.y)*span/S,
        r:(p.radius+7)*span/(900*S),
      }));
    }
    keepsakes(ctx,cues);
  }
  if(trail)trail(true);
  if(flock)magpies(ctx,cues,props.art?.bird,atlas);
  ctx.restore();
  if(!soft&&open&&!look.path&&canopy[id]){
    scatter(ctx,view,atlas,look,showAt,compact,{meadow,id,clock,yaw,tilt,open,shimmer,project,painted:fill});
  }else if(!soft&&open&&!look.path){
    const landing=dew?project(dewTip[0]+sway(dewTip[1]),id==='qingming'?.173:.196,dewTip[2],yaw,tilt):null;
    if(landing)landing[0]+=dropX;
    afterlight(ctx,view,atlas,look,id,showAt,compact,landing,fill,{clock,yaw,tilt,open,shimmer,project});
  }
  if(events.length&&!reduced){
    ctx.save();
    const p=layer(ctx,S,S,atlas,1,look,clock,small);
    ctx.translate(600*(X/S-.5),600*(Y/S-.5));
    // Pointer coordinates stay in subject space across full view, print and resize.
    responses(p,air.air.scene,t,events.map(e=>({...e,x:e.x+.5,y:e.y+.5,contact:!look.path})),true);
    ctx.restore();
  }
  if(hasWords||hanging||card.tune&&showAt>0){
    ctx.save();
    ctx.translate(X-span/2,Y-span/3);
    const p=layer(ctx,span,span/1.5,atlas,1,look,clock,small);
    if(hasWords||card.tune)writing(p,card,clock,showAt,photos);
    if(hanging){
      ctx.translate(p.w*mount.x,p.w*mount.y);
      drawPendants(p,card,photos,clock,true,poses);
    }
    ctx.restore();
  }
  if(props.live&&!print&&!arrange)props.delivery?.draw(ctx,cues);
}
const clampLamp=n=>[.69,1,1.23][n]||1;
