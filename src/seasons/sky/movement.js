import {rise} from '../../christmas/growth.js';
import {TAU} from './grains.js';

const {cos,sin}=Math;

// Position of the fold during a flight. There is no cut as the airplane
// banks back to its original pose. The wake follows the same timed path.
export function glide(t){
  const a=TAU*rise((t-.08)/3.54),lift=(1-cos(a))*.5;
  const roll=.53*sin(a)*lift-.31*lift;
  return {x:.185*sin(a),y:-.157*lift-.057*sin(a),z:-.39*lift,
    c:cos(roll),s:sin(roll),scale:1-.29*lift};
}

// Contact times shorten with each bounce. The release and last contact
// both lie on the floor, including when the recording samples the last frame.
export const bounces=[0,1.19,2.09,2.765,3.27,3.65];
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
