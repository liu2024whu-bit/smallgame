import {rise} from '../../christmas/growth.js';
import {seed,fade,motif,layer} from '../gallery/pigment.js';
import {contactSpace} from './resonance.js';
import {plumBud,stemLean,twigWind} from './movement.js';

const {sin,cos,PI,abs}=Math;
const mix=(a,b,f)=>a+(b-a)*f;

// The speck of light comes into focus first. The paper catches the wind a
// little later and goes edge-on twice before leaving the plane of focus.
function flutter(p,i,x,y,u,cell,hue,size,spin){
  const a=fade(u)*rise(Math.min(x,y,1-x,1-y)*12);
  if(!a)return;
  const turn=i*2.4+u*spin,depth=sin(PI*u)*cos(i*2.4+3*u);
  const d=size*(1+.28*depth);
  p.point(hue,x,y,d*1.94,.44*a,1,1);
  p.object(cell,x,y,d,turn,.93*a,.22+.78*abs(cos(1.39*turn)));
  p.point(4,x,y,9,.89*a*(1-u));
}

// Day and night trade places. Gold pollen and pink petals take different
// arcs between the two actual stamens, then land on the opposite flower.
function equinox(p,t,{surface,ink}){
  const a=surface()(.51,.512,ink(-.108,.081,.004));
  const b=surface(1)(.501,.594,ink(.136,.14,.088));
  const n=p.small?14:23;
  for(let side=0;side<2;side++){
    const [x,y]=side?b:a,[dx,dy]=side?a:b;
    const hue=side?6:0;
    const age=t-.19*side;
    const glow=fade(age/1.27)+fade((age-2.04)/1.18);
    p.point(hue,x,y,116,glow*.59,1,1);
    p.star(hue,x,y,32,glow);
    for(let i=0;i<n;i++){
      const u=(age-.94*seed(i+39))/2.34;
      if(u<=0||u>=1)continue;
      const s=sin(PI*u),f=rise(u);
      const off=(seed(i+252)-.5)*.145;
      const px=mix(x,dx,f)+s*((side?1:-1)*.209*cos(PI*u)+off);
      const py=mix(y,dy,f)-s*((side?.235:.402)+off+.021*sin(9*u+i));
      if(i%6===0)flutter(p,i,px,py,u,side?motif.blush:motif.gold,hue,side?31:19,side?3.7:-3.7);
      else p.point(hue,px,py,7+seed(i)*11,fade(u)*.91);
    }
  }
}

// Measured endpoints, clockwise from the left. Gold runs out through the
// fan of veins. A maple has fewer, longer lobes and releases red leaves.
const ginkgo=[[.076,.539],[.082,.242],[.218,.114],[.409,.053],[.64,.062],[.793,.129],[.892,.256],[.943,.532]];
const maple=[[.061,.691],[.067,.29],[.389,.213],[.497,.033],[.607,.223],[.932,.288],[.952,.698]];
function veins(p,t,{surface,ink},pose){
  const red=pose.id==='national',tips=red?maple:ginkgo;
  const leaf=surface(),wind=p.look.wind===1?-1:1;
  const n=tips.length;
  for(let i=0;i<n;i++){
    const [u,v]=tips[i],angle=(i/(n-1)-.5)*(red?4.08:2.79)+.208;
    const age=t-.13*(wind>0?i:n-1-i);
    if(age<=0)continue;
    const hue=red?1:0;
    for(let j=0;j<(p.small?4:7);j++){
      const q=(age-.048*j)/1.17;
      if(q<=0||q>=1)continue;
      const r=rise(q);
      const [x,y]=leaf(mix(.508,u,r),mix(.652,v,r)-.048*sin(PI*r),
        ink(-.025+.363*r*sin(angle),.107-.363*r*cos(angle),.043*r));
      const a=fade(q)*(1-.123*j);
      p.point(hue,x,y,35,a*.44,1,1);
      p.point(4,x,y,15,a);
    }
    const q=(age-.86)/1.88;
    if(q<=0||q>=1)continue;
    const [x,y]=leaf(u,v,ink(-.025+.363*sin(angle),.107-.363*cos(angle),.043));
    const s=sin(PI*q),side=u<.5?-1:1;
    p.star(hue,x,y,38,fade(q*3.3));
    flutter(p,i,x+side*s*(.074+.042*sin(i+8*q))+wind*.066*q,
      y-.108*s+.436*q*q,q,red?motif.maple:motif.ginkgo,hue,32+21*seed(i),side*(red?3.2:5.7));
  }
}

// The curve follows the bowed panicle on the wind sheet, including its
// mirrored twin. Light first bends with the grain, then lifts away as chaff.
function harvest(p,t,{surface,ink}){
  const wind=p.look.wind===1?-1:1;
  for(let j=0;j<4;j++){
    const stalk=surface(j),side=j%2?1:-1;
    const age=t-.33*(wind>0?[0,3,1,2][j]:[3,0,2,1][j]);
    for(let i=0;i<(p.small?10:17);i++){
      const f=seed(i+87),u=(age-.64*f)/2.01;
      if(u<=0||u>=1)continue;
      const dx=.348+f*.564,dy=.075+.51*f*f+.08*seed(i+2);
      const [x,y]=stalk(dx,dy,ink(side*(.067+f*.176),-.25+.186*f*f+.079*(j>>1),.036));
      const lift=rise((u-.19)/.81),gust=sin(PI*lift);
      const px=x+wind*.214*lift+.045*gust*sin(6*u+i);
      const py=y-(.061+.188*seed(i+43))*gust-.123*lift;
      const a=fade(u)*rise(Math.min(px,py,1-px)*12);
      if(!a)continue;
      p.point(0,px,py,37,.37*a,1,1);
      p.point(i%4?0:4,px,py,9+7*f,a,1.37);
      if(i%7===1)p.star(0,px,py,28,a*(1-lift));
    }
  }
}

const leaves=[[.622,.108],[.293,.248],[.855,.32],[.164,.472],[.764,.581],[.886,.655]];
function sapling(p,t,{surface,ink}){
  const tree=surface(),wind=p.look.wind===1?-1:1;
  for(const [i,[u,v]] of leaves.entries()){
    const age=t-.16*i;
    if(age<=0)continue;
    const [x,y]=tree(u,v,ink((u-.5)*.636,(v-.55)*.67,.045));
    const a=fade(age/1.39),q=(age-.145)/2.63;
    p.point(5,x,y,111,.51*a,1,1);
    p.star(0,x,y,41,a);
    if(q<=0||q>=1)continue;
    // A fleeting patch of sunshine reaches the desk under each branch.
    const s=sin(q*PI),px=x+.094*s*sin(q*9+i)+.063*wind*q;
    const py=mix(y,.874,q*q)-.054*s;
    p.point(0,px,.874,89,.54*fade(q),.221,1);
    flutter(p,i,px,py,q,motif.leaf,5,27+14*seed(i),wind*4.8);
  }
}

// Cell centres vary by species. Four green leaves precede the blossoms
// in the vase; the chrysanthemum and plum have their own stems.
const flowers={
  'mothers-day':[[.509,.47,-.16,-.126,.063],[.539,.518,.148,-.182,.066],[.509,.47,.028,-.037,.066]],
  'womens-day':[[.504,.588,-.168,-.174,.101],[.53,.355,.15,-.205,.097],[.51,.512,.03,-.033,.098]],
  'teachers-day':[[.51,.512,.02,-.179,.108],[.51,.512,-.2,-.052,.096],[.51,.512,.209,-.024,.096]],
  chongyang:[[.53,.355,0,-.064,.149]],
  'start-spring':Array.from({length:7},(_,i)=>[.504,.588,...plumBud(i)])
};
function pollen(p,t,{surface,ink},pose){
  const {id,clock,open}=pose,centres=flowers[id],wind=p.look.wind===1?-1:1;
  const plum=id==='start-spring',mum=id==='mothers-day',hill=id==='chongyang',daisy=id==='teachers-day';
  const n=plum?3:hill?18:7;
  for(const [i,[u,v,a,b,c]] of centres.entries()){
    const age=t-.157*i;
    if(age<=0)continue;
    const [x,y]=surface(i+(plum?0:hill?1:4))(u,v,ink(a+stemLean(b,twigWind(clock,open)),b,c));
    const gold=hill||daisy||(!plum&&!mum&&i===1);
    const hue=gold?0:6,cell=gold?motif.gold:mum?motif.rose:motif.blush;
    const glow=fade(age/1.44);
    p.point(hue,x,y,hill?169:plum?69:112,.52*glow,1,1);
    p.star(0,x,y,plum?23:37,glow);
    for(let j=0;j<n;j++){
      const k=j+n*i,r=seed(k+124);
      const f=(age-.19-r*.46)/(plum?2.09:2.72);
      if(f<=0||f>=1)continue;
      const s=sin(PI*f),angle=2.4*k+f*(hill?2.16:.94)*wind;
      const reach=s*(hill?.28+.14*r:plum?.072+.063*r:.137+.098*r);
      const px=x+reach*cos(angle)+wind*f*(hill?.104:plum?.131:.162);
      const py=y+reach*sin(angle)-s*(hill?0:daisy?.122:.085)+f*f*(plum?.395:mum?.472:.316);
      if(j%2===0)flutter(p,k,px,py,f,cell,hue,(gold?15:23)+13*r,wind*(3.3+2.9*r));
      else if(px>0&&px<1&&py>0&&py<1)p.point(hue,px,py,14,fade(f)*rise(Math.min(px,py,1-px,1-py)*12));
    }
  }
}

export const canopy={equinox,arbor:sapling,'start-autumn':harvest,autumn:veins,national:veins,
  'start-spring':pollen,'womens-day':pollen,'mothers-day':pollen,'teachers-day':pollen,chongyang:pollen};

export function scatter(ctx,view,atlas,look,t,small,pose){
  const {size,x,y}=view;
  ctx.save();
  ctx.translate(x-size/2,y-size/2);
  const p=layer(ctx,size,size,atlas,pose.shimmer,look,t,small);
  canopy[pose.id](p,t,contactSpace(pose,t),pose);
  ctx.restore();
}
