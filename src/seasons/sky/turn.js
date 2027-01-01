import {coast} from '../../christmas/branch-light.js';
import {rise} from '../../christmas/growth.js';
import {frontAngle,rotation,fullTurn,filmTurn} from '../../christmas/turn-control.js';
export {frontAngle};
const {min,max,abs,PI}=Math;

// Integrate the same damping as the fir. Never clamp a bearing or infer
// the previous drag from its projection onto the screen.
export function camera(input,time){
  if(!input)return 0;
  const dt=max(0,time-input.time);
  const guide=input.arc?input.arc*rise(dt/input.duration):0;
  return input.angle+input.speed*coast(dt)+guide;
}
export function stepTurn(input,time,direction,quiet=false){
  const angle=camera(input,time);
  // Repeated arrow taps accumulate even while the previous step is easing.
  const target=direction?(input?.key?input.angle+input.arc:angle)+direction*PI/8
    :angle-frontAngle(angle);
  const arc=target-angle;
  return quiet?{angle:target,time,speed:0}:
    {angle,speed:0,time,arc,key:true,home:!direction,duration:direction?.23:.22+.39*abs(arc)/PI};
}
export function stroke(previous,dx,ms){
  ms=max(8,ms);
  const rate=max(-4,min(4,5000*dx/ms));
  return previous+(rate-previous)*(1-Math.exp(-ms/38));
}
export function spinRate(card){
  return rotation[card.design?.speed??1]??rotation[1];
}
export function filmBearing(card,t,lead,duration=fullTurn){
  const rate=spinRate(card);
  if(card.motion==='still'||card.motion==='soft'||!rate)return 0;
  if(rate===rotation[2])return filmTurn(t,lead,duration);
  return card.motion==='ink'?Math.max(0,t-lead)*rate:0;
}
// Published stills always start face-on. Movies and the interactive page
// share the same turntable. During a grip the clock stops for the mount,
// while weather and other independent movements carry on.
export function turntable(){
  let turn,drift=0,then,rest=0,lastMode,lastRate,idle=0;
  const angle=t=>camera(turn,t)+drift;
  function reset(){
    turn=then=lastMode=lastRate=null;drift=rest=idle=0;
  }
  function frame(card,t,elapsed,quiet,busy=false){
    if(lastMode!==card.motion){
      reset();lastMode=card.motion;
    }
    const dt=then==null?0:max(0,t-then),rate=spinRate(card);
    const canMove=!quiet&&!busy&&!turn?.held;
    // A pure light sculpture drifts continuously. On a painted plate a
    // slower reveal starts after the visitor has had time to see the wash.
    // A manually chosen angle stays put until the next explicit gesture.
    if(canMove&&card.motion==='ink'&&elapsed>2.1){
      drift+=dt*rate*rise((t-rest)/.75)*rise((elapsed-2.1)/.85);
    }
    if(card.motion==='live'){
      if(busy&&turn?.auto&&t<turn.time+turn.duration)step(t,0,quiet);
      const travel=turn?.auto;
      if(!rate&&travel){
        turn={angle:angle(t),time:t,speed:0};
      }else if(rate&&canMove&&elapsed>2.4){
        const changed=lastRate!=null&&lastRate!==rate;
        const resting=!turn||t>=rest&&abs(frontAngle(angle(t)))<.016;
        idle=resting?idle+dt:0;
        if(changed||idle>(rate===rotation[1]?13:6)){
          if(!changed||!turn?.arc||t>=turn.time+turn.duration)
            revolve(t,rate===rotation[1]?10.8:fullTurn,true);
          idle=0;
        }
      }else idle=0;
    }
    then=t;lastRate=rate;
    return angle(t);
  }
  function grab(t){
    idle=0;turn={angle:angle(t),speed:0,time:t,held:true};
    drift=0;
    return turn.angle;
  }
  function drag(a,t){
    turn={angle:a,time:t,speed:0,held:true};
  }
  function release(t,speed=0){
    if(!turn?.held)return;
    turn={angle:turn.angle,time:t,speed};
    rest=t+1.36;
  }
  function step(t,direction,quiet){
    if(turn?.held)return;
    if(drift||!turn)turn={angle:angle(t),time:t,speed:0};
    drift=idle=0;turn=stepTurn(turn,t,direction,quiet);
    rest=t+(direction?1.4:3.6);
  }
  function revolve(t,duration=fullTurn,auto=false){
    if(turn?.held)return;
    const a=angle(t);
    drift=idle=0;
    turn={angle:a,speed:0,time:t,arc:2*PI-(auto||lastMode==='live'?frontAngle(a):0),duration,auto,round:true};
    rest=t+duration+1.35;
  }
  return {reset,frame,grab,drag,release,step,revolve,get event(){return turn;}};
}
