import {defaults,designString} from './design.js';

// Keep scenery and light strokes here. Photos and the letter are independent.
// A saved look or a link carries only the chosen result, never the stack.
const snapshot=({design,motion,sketch,lights,salvo})=>({design,motion,sketch,lights,salvo});
function matches(a,b){
  return a.motion===b.motion&&a.sketch===b.sketch&&a.lights===b.lights&&a.salvo===b.salvo&&
    designString(defaults(a))===designString(defaults(b));
}
export function sceneHistory(card,limit=24){
  const back=[],ahead=[];
  let initial=snapshot(card),typing=false;
  function apply(patch,group=false){
    const next={...snapshot(card),...patch};
    if(matches(card,next))return false;
    if(!group||!typing){
      back.push(snapshot(card));
      if(back.length>limit)back.shift();
    }
    typing=group;
    ahead.length=0;
    Object.assign(card,next);
    return true;
  }
  function move(from,to){
    typing=false;
    if(!from.length)return false;
    to.push(snapshot(card));
    Object.assign(card,from.pop());
    return true;
  }
  return {
    apply,
    undo:()=>move(back,ahead),
    redo:()=>move(ahead,back),
    endText(){typing=false;},
    mark(){initial=snapshot(card);typing=false;},
    reset:()=>apply(initial),
    get canUndo(){return back.length>0;},
    get canRedo(){return ahead.length>0;},
    get changed(){return !matches(card,initial);},
  };
}
