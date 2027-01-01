import {resonance,birthdaySmoke,contactSpace} from './resonance.js';
import {rise} from '../../christmas/growth.js';
import {rowing} from './cues.js';
import {glide,bounces} from './movement.js';
import {fade,motif,seed,tau} from '../gallery/pigment.js';
const {sin,cos,PI}=Math;

// Short, local actions use the same clock in the interactive picture and
// in a film. The delay belongs to each moving object, not the frame rate.
function trail(p,t){
  for(let i=0;i<(p.small?74:116);i++){
    const u=t-i*.0081;
    if(u<=0)break;
    const plane=glide(u);
    const tail=(1-i/116)*fade(u/3.72);
    const depth=1/(1-plane.z*.61);
    const x=.5+(plane.x+plane.scale*(-.11*plane.c-.15*plane.s))*depth;
    const y=.5+(plane.y+plane.scale*(-.11*plane.s+.15*plane.c))*depth;
    p.point(i%2?0:2,x+.046*(seed(i)-.5),y+.048*(seed(i+37)-.5),4+8*seed(i+49),.7*tail);
  }
}
function floor(p,t){
  for(const [i,contact] of bounces.entries()){
    const u=(t-contact)/.57;
    if(u<=0||u>=1)continue;
    const strength=1-i*.125;
    p.wave(.5,.82,155*strength,u,0,.95*strength);
    for(let j=0;j<55;j++){
      const x=.5+.56*(seed(j)-.5)*u;
      const y=.82-.33*u*(1-u)*seed(j+26)*strength;
      p.point(j%5?0:4,x,y,4+6*seed(j+52),fade(u)*strength);
    }
  }
}
function stars(p,t){
  for(let i=0;i<3;i++){
    const u=(t-i*.78-.12)/1.52;
    if(u<=0||u>=1.27)continue;
    const x=[.98,.75,.893][i],y=[.087,.019,.24][i];
    for(let j=0;j<65;j++){
      const q=u-j*.0042;
      if(q<0||q>=1)continue;
      const tail=j/65,r=seed(j+51)-.5,a=fade(q)*(1-tail);
      const px=x-q*.6,py=y+.264*q+.056*q*q+tail*.032*r;
      if(!j)p.star(i===1?2:0,px,py,33,a);
      else p.point(j%4?4:2,px,py,6+seed(j)*4,a*.63);
    }
  }
}
function splash(p,t){
  for(let stroke=0;stroke<rowing.count;stroke++){
    const u=(t-stroke*rowing.period-rowing.first)/1.44;
    if(u<0||u>1)continue;
    for(let k=0;k<10;k++){
      const x=.186+k*.059,y=.769-.037*cos(.758*k);
      for(let j=0;j<(p.small?7:13);j++){
        const v=seed(k*15+j),q=seed(j+9);
        const px=x-u*(.048+.12*v),py=y-.47*q*u*(1-u)+.073*u;
        p.point(j%3?2:4,px,py,3+8*v,fade(u)*(1-u*.54),1.37);
      }
      if(k%3===0)p.wave(x,y,61,u,2,.82);
    }
  }
}
function book(p,t){
  for(let i=0;i<(p.small?160:280);i++){
    const u=(t-.1-seed(i+383)*.73)/2.55;
    if(u<=0||u>=1)continue;
    const x=.83-.66*rise(u),y=.527-.356*sin(PI*u)+.141*(seed(i+6)-.5);
    p.point(i%4?0:6,x,y,4+7*seed(i),.84*fade(u));
    if(i%57===0)p.object(motif.blush,x,y,22+11*seed(i),u*5+i,.88*fade(u));
  }
}
function twoWings(p,t){
  for(const k of [-1,1]){
    const u=(t-(k+1)*.17)/3.25;
    if(u<=0||u>1)continue;
    for(let i=0;i<62;i++){
      const q=u-i*.003;
      if(q<0)continue;
      const dx=k*.34*cos(tau*q),dy=.294*sin(2*tau*q)*k;
      const x=.5+dx,y=.483+dy;
      if(i===0){
        p.point(2,x,y,79,.52*fade(q),1,1);
        p.object(motif.blue,x,y,k<0?54:39,.51*cos(7*q),fade(q),k*(.56+.41*cos(19*t)));
      }else p.point(i%3?2:0,x,y+.018*seed(i),8,(1-i/62)*fade(q));
    }
  }
}
function kite(p,t){
  for(let k=0;k<3;k++)for(let j=0;j<90;j++){
    const u=(t-.4*k-j*.006)/2.09;
    if(u<0||u>=1)continue;
    const x=.11+.822*u,y=.84-.779*u+.058*sin(13*u+k*.97);
    const a=fade(u)*(1-j/90);
    if(j===0)p.star(k?0:1,x,y,30,a);
    else p.point(k, x+.026*(seed(j)-.5),y,4+8*seed(66+j),a);
  }
}
function nightLights(p,t){
  const count=p.small?11:17;
  for(let i=0;i<count;i++){
    const u=(t-.83*seed(i))/2.79;
    if(u<=0||u>=1)continue;
    const x=.5+(i%2?1:-1)*(.12+.255*seed(i)+.053*cos(u*9+i));
    const y=.67-.43*u+.18*sin(i+4*u),a=fade(u);
    p.point(0,x,y,45,a*.32,1,1);p.star(i%3?0:1,x,y,22,a);
    p.point(0,x+.022,y,25,a*.31,1,1);p.star(i%3?0:1,x+.022,y,18,a);
  }
}
function party(p,t,pose){
  birthdaySmoke(p,t,pose);
  for(let j=0;j<3;j++){
    const u=(t-.78*j-.29)/1.82;
    if(u<=0||u>=1)continue;
    const x=[.176,.819,.5][j],y=j===2?.125:.276;
    p.burst(x,y,u,j===2?72:83,[0,6,2,4],24);
  }
}
function firstFireworks(p,t,pose){
  // A brief reflection from the windows, on the two brass inlays.
  if(pose.painted){
    const tips=contactSpace(pose,t).surface(1);
    for(const [u,v] of [[.925,.089],[.937,.271]]){
      const [x,y]=tips(u,v);
      p.star(0,x,y,23,fade((t-.41)/1.24)*pose.painted);
    }
  }
  for(const [x,y,at,r] of [[.185,.214,.31,65],[.308,.157,1.03,46],[.149,.31,1.64,31]]){
    const v=(t-at)/1.89;
    if(v>0&&v<1)p.burst(x,y,v,r,[0,1,4],29);
  }
}
// Two trails of film dust come into focus before the last frame fades.
function lastFrame(p,t){
  const n=p.small?91:156;
  for(const side of [-1,1])for(let i=0;i<n;i++){
    const f=i/n,s=seed(i+72),a=PI*f;
    const age=t-.11-1.49*f-.16*s;
    if(age<=0)continue;
    const loose=rise((t-2.13-.35*s)/1.18);
    const edge=.009+.02*seed(i+48)+.15*loose;
    const x=.446+side*(.399*sin(a)**3+(s-.5)*edge);
    const y=.403-.025*(13*cos(a)-5*cos(a*2)-2*cos(a*3)-cos(a*4))
      +(seed(i+301)-.5)*edge-.126*loose;
    const alpha=rise(age*6)*(1-loose)*(.72+.27*sin(t*6+i));
    p.point(i%4?side<0?6:0:4,x,y,5+9*s,alpha);
    if(i%29===8)p.star(4,x,y,17+18*s,alpha);
  }
  const kiss=fade((t-1.62)/1.21);
  if(kiss)p.star(0,.446,.828,69,kiss);
}
function roses(p,t){
  // Petals slip off the bouquet in two eddies with different depths.
  for(let i=0;i<17;i++){
    const u=(t-.83*seed(i+92))/2.8;
    if(u<=0||u>=1)continue;
    const side=i%2?-1:1,a=3.34*u+seed(i)*.81;
    const x=.5+side*(.075+.309*seed(i+5))*sin(a),y=.361-.226*sin(4.9*u)+u*.278+.11*seed(i+73);
    const alpha=fade(u)*.9;
    p.point(6,x,y,47,alpha*.36,1,1);
    p.object(motif.rose,x,y,15+18*seed(i+22),a*side,alpha,.7+.28*sin(i+8*u));
  }
}
function osmanthus(p,t){
  for(let i=0;i<23;i++){
    const u=(t-.96*seed(i))/2.74;
    if(u<=0||u>=1)continue;
    const d=seed(i+116),x=.72-.34*u+.27*(d-.5)+.041*sin(9*u+i);
    const y=.25+.61*u+.075*sin(4*u+5*d);
    const alpha=fade(u);
    p.point(0,x,y,32,alpha*.4,1,1);
    p.object(motif.gold,x,y,9+d*11,3.4*u+i,alpha);
    if(i%5===0&&u>.65)p.wave(x,.745,65,(u-.65)/.35,0);
  }
}
const echoes={...resonance,may20:lastFrame,valentine:roses,'mid-autumn':osmanthus,
  eve:firstFireworks,graduation:trail,youth:floor,goodnight:stars,'dragon-boat':splash,reading:book,ordinary:twoWings,
  'dragon-head':kite,halloween:nightLights,birthday:party};
export const responseFor=id=>echoes[id];
