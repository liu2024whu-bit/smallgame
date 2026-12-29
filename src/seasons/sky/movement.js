import {rise} from '../../christmas/growth.js';
import {TAU} from './grains.js';
import {fade,cycle} from '../gallery/pigment.js';

const {cos,sin}=Math;

// A bloom opens from its centre. Nearby flowers catch up one at a
// time and all stems keep their position in the neck of the vase.
export function bloom(age,index=0){
  const start=.157*index;
  return rise((age-start)/.94)*(1-rise((age-2.21-.06*index)/1.09));
}
export function lanternFlight(i,time){
  const u=(time-[.03,.51,1.08,.93,1.46][i])/2.24;
  if(u<=0||u>=1)return null;
  const dir=i%2?1:-1;
  return {x:.5+dir*(.32+.046*sin(4.5*u+i*2.74)),y:.796-.68*u,
    size:(i<2?65:42)*(1-.39*u),opacity:fade(u)};
}

// The point on a plum twig and the painted flower have one attachment
// point. The branch keeps its foot still as the top bows.
export const plumBranch=u=>[.299-.58*u,.362-.563*u+.043*sin(8*u),.039*sin(7*u)];
export function plumBud(index){
  const [x,y,z]=plumBranch(.18+.118*index);
  return [x+(index%2?.109:-.109),y-.119-.063*sin(index*2.71),z-.031];
}
const reeds=[
  [.375,.619,.008,-.069],[.332,.642,.008,-.059],
  [.29,.472,.034,.116],[.278,.426,.034,.091],
];
export function reedPose(j,time,age,open){
  const [width,height,offset,tilt]=reeds[j],k=j%2?1:-1;
  const gust=sin(2.17*time-.9*j)+open*1.14*sin(age*3.9-.7*j);
  const wind=.036*sin(time*1.39)+.097*open;
  return {width,height,x:k*offset,y:.254,angle:tilt+k*(.49*wind+.046*gust)};
}
// The leaf tip and the foot of the right-hand reed, in atlas pixels.
export function reedTip(time,age,open){
  const {width,height,x,y,angle:a}=reedPose(1,time,age,open);
  const dx=width*(329-55)/387,dy=height*(667-810)/396;
  return [x+dx*cos(a)-dy*sin(a),y+dx*sin(a)+dy*cos(a)];
}
export function twigWind(time,open){
  return .021*sin(time*1.39)+.053*open;
}
export const stemLean=(y,wind)=>wind*(.362-y);

// Three warm currents leave the food at different speeds. A breath reaches
// the near edge first and disperses at the top instead of moving the bowl.
export function steamAt(out,p,clock,age,wind){
  const lane=p.lane;
  const u=cycle(p.phase+clock*(.258+lane*.027)+.23*lane);
  const breeze=rise((age-.57*u)/.61)*(1-rise((age-1.18-u*.48)/1.44));
  const turn=clock*(1.21+.127*lane)+lane*2.4;
  const drift=sin(turn-u*7.4)*(.011+.035*u)+.013*cos(turn*.68+u*12);
  const spread=u*(.036+.066*breeze)*(p.s-.5);
  out.x=.092*lane+drift+spread+(.038+.186*u)*breeze*u*wind;
  out.y=-.057-u*(.296-.076*breeze)+.016*lane+.009*cos(p.angle+u*5);
  out.z=.033*u*cos(turn-u*6)+.026*lane;
  return fade(u)*(.8-.37*u)*(1-.49*breeze*u);
}

// The dumpling starts on the plate. The tips settle first, then the
// whole pair rises in a short arc. Gravity eases the last centimetre.
export function helpYourself(age){
  const touch=rise(age/.21)*(1-rise((age-.24)/.29));
  const lift=rise((age-.23)/1.16)*(1-rise((age-2.18)/1.4));
  const arc=sin(Math.PI*lift);
  return {x:-.065*lift+.019*arc,y:.013*touch-.186*lift,
    z:.047*lift,angle:.051*touch-.109*lift-.033*arc};
}

// Position of the fold during a flight. There is no cut as the airplane
// banks back to its original pose. The wake follows the same timed path.
export function glide(t){
  const a=TAU*rise((t-.08)/3.54),lift=(1-cos(a))*.5;
  const roll=.53*sin(a)*lift-.31*lift;
  return {x:.185*sin(a),y:-.157*lift-.057*sin(a),z:-.39*lift,
    c:cos(roll),s:sin(roll),scale:1-.29*lift};
}

// A spoon dips once and comes up with the bowl level. The steam and
// the glint in the syrup follow the same path as the porcelain.
export function scoop(age){
  const dip=rise(age/.29)*(1-rise((age-.29)/.59));
  const lift=rise((age-.29)/1.04)*(1-rise((age-2.36)/1.28));
  return {x:-.06*lift-.034*sin(Math.PI*lift),y:.024*dip-.121*lift,angle:.084*dip-.052*lift};
}

// Contact times shorten with each bounce, including in a saved film.
export const bounces=[0,1.19,2.09,2.765,3.27,3.65];
export function compression(t){
  if(t<0)return 0;
  let amount=0;
  for(let i=1;i<bounces.length;i++){
    const delta=(t-bounces[i])/.077;
    if(Math.abs(delta)<1)amount+=.062*(1-.152*i)*(1-delta*delta)**2;
  }
  return amount;
}
export function rebound(t){
  if(t<=0)return 0;
  for(let i=1;i<bounces.length;i++){
    const span=bounces[i]-bounces[i-1];
    if(t<bounces[i]){
      const u=(t-bounces[i-1])/span;
      return .544*span*span*u*(1-u);
    }
  }
  return 0;
}

// The dial is divided into 13 intervals. The index hand and the lamp
// below the scale move together, overshoot slightly, then find a station.
export function station(t){
  return 1+10*rise(t/1.53)-2*rise((t-1.53)/.55)+rise((t-2.08)/.47)-9*rise((t-3.05)/.65);
}

export function leafLight(index,t){
  return rise((t-.12-index*.55)/.43)*(1-rise((t-2.79)/.89));
}
