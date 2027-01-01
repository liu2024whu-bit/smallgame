import {rise} from '../../christmas/growth.js';
import {fade,limit,motif,seed,tau} from '../gallery/pigment.js';
import {pieces} from './marionette.js';
import {framesFor} from './plates.js';
import {frameBounds} from './pigments.js';
import {rings} from './cues.js';
import {scoop} from './movement.js';

const {sin,cos,PI}=Math;
const blend=(a,b,u)=>a+(b-a)*u;

// The painted subjects and the cloud of grains have different depths.
// Keep the contact point on the visible surface through turns and dissolves.
export function contactSpace({id,clock,open,yaw,tilt,painted,project,meadow},t){
  const parts=pieces(id,clock,t,open,meadow),rects=framesFor(id);
  function ink(x,y,z=0){
    const [u,v]=project(x,y,z,yaw,tilt);
    return [.5+u,.5+v];
  }
  function surface(index=0){
    const part=parts[index];
    const {x,y,w,h,l,top,flat,angle}=frameBounds(part,rects[part.cell],{yaw,tilt});
    const c=cos(angle),s=sin(angle);
    return (u,v,model)=>{
      const a=l+w*u,b=top+h*v;
      const px=x+flat*(part.flip?-1:1)*(a*c-b*s)*(1+.45*(part.press||0));
      const py=y+(a*s+b*c)*(1-(part.press||0));
      return model?[blend(model[0],px,painted),blend(model[1],py,painted)]:[px,py];
    };
  }
  return {ink,surface};
}

function dumplings(p,t,pose){
  const {surface,ink}=contactSpace(pose,t);
  const bowl=surface(),spoon=surface(1),lift=scoop(t);
  // A few flowers leave the spoon on the upstroke. Each ripple starts at
  // the flower's own landing point, even when the camera is turning.
  for(const [i,[u,v,tx,ty]] of [[.112,.69,.178,.462],[.285,.868,.675,.547],[.186,.825,.41,.419]].entries()){
    const start=.76+.42*i,flight=.63+.037*i;
    const age=t-start;
    if(age<=0||age>flight+.97)continue;
    const q=limit(age/flight),s=sin(PI*q);
    const [sx,sy]=spoon(u,v,ink(.034+lift.x+(u-.19)*.35,-.121+lift.y,.089));
    const [dx,dy]=bowl(tx,ty,ink((tx-.5)*.64,-.05+(ty-.45)*.15,(ty-.45)*.51));
    const x=blend(sx,dx,q)+.018*s*sin(5*q+i),y=blend(sy,dy,q*q);
    const a=fade(age/(flight+.97));
    p.point(0,x,y,24,.68*a,1,1);
    p.object(motif.gold,x,y,15+3*s,i+q*4,a);
    if(age>flight)p.wave(dx,dy,43,(age-flight)/.97,0);
  }
}

function ember(p,t,pose){
  const {ink,surface}=contactSpace(pose,t);
  const [x,y]=ink(-.06+.028*pose.open,-.249);
  const [ax,ay]=surface(1)(.27,.339,ink(.084,.106,.212));
  const a=fade(t/3.54)*(.84+.13*sin(7*pose.clock));
  p.point(0,ax,ay,74,a*.65,1.21,1);
  p.point(4,ax,ay,15,a*.82,1.28);
  for(let i=0;i<(p.small?17:29);i++){
    const u=(t-seed(i)*1.79)/1.85;
    if(u<=0||u>=1)continue;
    const z=seed(i+73),near=i%4===0;
    const px=near?x+(.28*z-.14)*(1-u):.047+.898*z;
    const py=near?y*u:.04+.812*u;
    const flutter=.031*sin(6*u+i)*(near?1-u:1);
    const warmth=near?rise((u-.51)*2.8):0;
    p.point(4,px+flutter,py,8+9*z,fade(u)*(.41+.48*z)*(1-warmth));
    if(warmth)p.point(0,px+flutter,py,16+19*warmth,warmth*fade(u)*.64,1,1);
  }
}

function snowfall(p,t,pose){
  const {ink,surface}=contactSpace(pose,t);
  const hat=surface();
  for(let i=0;i<(p.small?23:39);i++){
    const j=seed(i+42),d=seed(i+139),q=(t-1.36*seed(i))/2.27;
    if(q<=0||q>=1)continue;
    const stop=i%3===0;
    const u=stop?limit(q/.52):q;
    const r=j-.5;
    const [dx,dy]=stop?hat(.505+.45*r,.21+.293*r*r,ink(.28*r,-.234+.091*r*r,.097)):[.5+.842*r,.944];
    const x=dx+.041*sin(i+6*u)*(stop?1-u:1),y=blend(.01,dy,u);
    const a=fade(q)*(.49+.48*d);
    p.point(4,x,y,7+11*d,a);
    if(stop)p.star(2,x,y,27,fade((q-.47)/.28));
  }
}

function frost(p,t,pose){
  const {ink,surface}=contactSpace(pose,t),crystal=surface();
  // The grain sculpture has a horizontal arm. The paper one points north.
  for(let k=0;k<6;k++){
    const a=(k-2)*tau/6+.083,b=k*tau/6-PI/2;
    for(let j=0;j<(p.small?7:12);j++){
      const q=(t-.123*k-.031*j)/1.98;
      if(q<=0||q>=1)continue;
      const r=rise(q*1.58),z=.04*cos(tau*r*.384*4);
      const [x,y]=crystal(.5+.474*r*cos(b),.5+.457*r*sin(b),ink(.384*r*cos(a),.384*r*sin(a),z));
      const glow=fade(q)*(1-j/13);
      if(!j)p.star(4,x,y,17+r*16,glow);
      else p.point(k%2?2:4,x,y,11,glow*.8);
    }
  }
}

// Smoke rises from the existing three wicks, only while the fire is out.
export function birthdaySmoke(p,t,pose){
  const {ink}=contactSpace(pose,t);
  const wind=p.look.wind===1?-1:1;
  for(let j=-1;j<=1;j++){
    const [x,y]=ink(j*.105,-.275+.016*j*j);
    const count=p.small?12:21;
    for(let i=0;i<count;i++){
      const q=(t-.59-.113*j-i/count)/1.18;
      if(q<=0||q>=1)continue;
      const dx=wind*q*(.061+.035*sin(8*q+1.8*t+j));
      p.point(4,x+dx,y-.172*q,7+14*q,.32*fade(q)*(1-q),1.37,1);
    }
  }
}

function pie(p,t,pose){
  const {ink,surface}=contactSpace(pose,t),crust=surface();
  for(const [i,[u,v]] of [[.31,.376],[.613,.362],[.419,.484]].entries()){
    const [x,y]=crust(u,v,ink((u-.5)*.63,.015+(v-.42)*.17,(v-.42)*.46));
    const count=p.small?13:25;
    for(let k=0;k<count;k++){
      const q=(t-.316*i-.95*k/count)/1.94;
      if(q<=0||q>=1)continue;
      const dx=.034*q*cos(9*q-t+i),a=fade(q)*(1-q);
      p.point(k%3?4:0,x+dx,y-q*.324,9+23*q,a*.31,1.42,1);
      if(k%11===0)p.point(0,x+dx,y-q*.324,9,a*.79);
    }
  }
}

function tickets(p,t,pose){
  const {ink,surface}=contactSpace(pose,t);
  for(const [i,[x,y,z,a]] of [[-.127,.066,-.094,-.296],[-.068,.234,-.138,.076]].entries()){
    const c=cos(a),s=sin(a);
    for(const k of [-1,1])for(let j=-5;j<=5;j++){
      const f=(t-.16-i*.75-(k+1)*.19-.054*(j+5))/1.38;
      if(f<=0||f>=1)continue;
      const u=k*.166,v=.014*j;
      const [px,py]=ink(x+u*c-v*s,y+u*s+v*c,z);
      p.point(i?0:4,px,py,13,fade(f)*(1-f));
      if(!j)p.star(0,px,py,28,fade(f*3));
    }
  }
  const q=limit((t-.59)/2.95);
  const [x,y]=surface()(.44,.66,ink(.112,-.054,.032));
  const px=blend(x,.316,q)+.067*sin(8*q),py=blend(y,.773,q)+.032*sin(6*q);
  p.point(0,px,py,45,.54*fade(q),1,1);
  p.object(motif.ginkgo,px,py,38,.61+q*4,fade(q),.74+.22*cos(10*q));
}

// Short calls from the bicycle, a glass chime, or a radio settling
// on its station. A broken arc fades towards the edge with the sound.
function chime(p,t,pose){
  const {ink,surface}=contactSpace(pose,t),part=surface();
  const bell=pose.id==='hello',radio=pose.id==='fathers-day';
  const swing=(.043+.106*pose.open)*sin(pose.clock*1.78);
  const [x,y]=bell?part(.766,.274,ink(.195,-.235,0)):
    radio?part(.287,.593,ink(-.133,0,.092)):
      part(.49,.485,ink(-.357*sin(swing),.357*cos(swing)-.341,0));
  const times=rings[pose.id];
  const count=p.small?17:31;
  for(const at of times){
    const q=(t-at)/(bell?1.28:1.46);
    if(q<=0||q>=1)continue;
    const a=fade(q)*(1-.77*q);
    const r=(radio?.125:.018)+(bell?.197:radio?.199:.358)*q;
    const tone=bell?0:radio?1:2;
    p.point(tone,x,y,65,a*.54,1,1);
    if(!radio)p.star(4,x,y,34,a);
    for(let i=0;i<count;i++){
      const u=seed(i),b=(bell?-.81:radio?3.31:-PI/2)+(u-.5)*(bell?1.45:radio?2.3:4.84);
      const dist=r+.025*q*(seed(i+58)-.5);
      const px=x+dist*cos(b),py=y+dist*sin(b)*(bell?.98:.64);
      p.point(i%3?tone:4,px,py,6+11*seed(i+15),a*sin(PI*u));
    }
  }
}

function silk(p,t,pose){
  const {ink,surface}=contactSpace(pose,t);
  const egg=surface(),swing=(.043+.106*pose.open)*sin(pose.clock*1.78);
  for(const [i,[u,v]] of [[.352,.51],[.661,.424],[.56,.957]].entries()){
    const q=(t-.27-.49*i)/1.13;
    if(q<=0||q>=1)continue;
    const h=.06+.72*v;
    const [x,y]=egg(u,v,ink(.29*(u-.5)-h*sin(swing),-.422+h*cos(swing),i<2?.13:0));
    p.star(i<2?1:0,x,y,35,fade(q));
    if(i<2)continue;
    for(let j=0;j<17;j++){
      const x1=x+q*(.17*seed(j)-.085);
      p.point(j%2?0:1,x1,y+.113*q*q*seed(j+42),9,fade(q));
    }
  }
}

function fan(p,t,pose){
  const {ink,surface}=contactSpace(pose,t);
  const [x,y]=surface()(208/409,207/384,ink(-.006,-.063,.074));
  const wind=p.look.wind===1?-1:1;
  for(let i=0;i<(p.small?5:7);i++){
    const side=i%2?-1:1;
    const f=(t-.233*i)/2.18;
    if(f<=0||f>=1)continue;
    const d=seed(i),a=fade(f),w=5.6*f+i;
    const px=blend(x,wind>0?.949:.051,f)+wind*.046*sin(w)*(1-f);
    const py=y+side*(.079+.164*d)+.086*f*cos(w);
    p.point(5,px,py,40,a*.46,1,1);
    p.object(i===3?motif.bamboo:motif.leaf,px,py,23+d*14,side*f*5,a,.78+.2*cos(8*f+i));
  }
}

const vanes=[[.077,.06,1],[.936,.049,0],[.902,.921,5],[.051,.913,4]];
function pinwheel(p,t,pose){
  const {ink,surface}=contactSpace(pose,t),wheel=surface();
  const [cx,cy]=wheel(186/376,.5,ink(-.053,-.056,.013));
  const spin=pose.clock*.34+tau*rise(t/3.1);
  // The red corner of the painting starts opposite the first grain blade.
  // Pair nearest tips so a dissolve never sends a trail through the pin.
  for(const [i,[u,v,hue]] of vanes.entries()){
    const blade=(i+2)%4;
    const a=spin+blade*tau/4+.705;
    const [x,y]=wheel(u,v,ink(-.053+.254*cos(a),-.056+.254*sin(a),0));
    const glow=fade((t-.286*i)/2.64);
    if(!glow)continue;
    p.star(hue,x,y,21,glow);
    const angle=Math.atan2(y-cy,x-cx),radius=Math.hypot(y-cy,x-cx);
    for(let j=0;j<(p.small?9:15);j++){
      const q=j/15,b=angle-1.26*q;
      const d=radius+.038*q*seed(j+i*15);
      const px=cx+d*cos(b);
      const py=cy+d*sin(b);
      p.point(j%3?hue:4,px,py,6+6*seed(j),glow*(1-q));
    }
  }
}

function wake(p,t,pose){
  const {ink,surface}=contactSpace(pose,t),boat=surface();
  const far=pose.id==='journey';
  const [x,y]=far?boat(.264,.956,ink(-.183,.217,.05)):boat(.802,.951,ink(.196,.217,.05));
  for(let i=0;i<4;i++){
    const q=(t-.16-.47*i)/2.05;
    if(q<=0||q>=1)continue;
    const dx=x-(far?.062:.202)*q,dy=y+(far?.149:.056)*q;
    if(far&&i%2===0)p.wave(dx,dy,110,q,i?2:0,.78);
    const count=p.small?8:15;
    for(let j=0;j<count;j++){
      const f=seed(i*15+j);
      const px=dx+q*(far?(f-.5)*.316:.127*f);
      const py=dy+q*(.023*sin(18*f)-(far?0:.209*(1-q)*f));
      p.point(j%4?2:0,px,py,9+14*f,fade(q)*(.88-.54*q),far?.15:.89);
    }
  }
}

export const resonance={
  'winter-solstice':dumplings,'heavy-snow':snowfall,'christmas-eve':ember,'start-winter':frost,
  'start-summer':silk,solstice:chime,hello:chime,'fathers-day':chime,'childrens-day':pinwheel,
  'minor-heat':fan,thanks:pie,meeting:tickets,labour:wake,journey:wake,
};
