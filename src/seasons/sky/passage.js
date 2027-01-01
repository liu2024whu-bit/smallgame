import {along} from './view.js';
import {position} from './places.js';
import {rise} from '../../christmas/growth.js';

// Share the real crop, including a short calendar's horizon. The horizon
// calculation is piecewise, so interpolating the actor alone would make the
// far bank jump as it crossed a portrait breakpoint.
export function departure(id,width,height,view){
  const field=position(id,width,height,view);
  return {x:view.x/width,y:view.y/width,size:view.size/width,tall:view.tall,
    field:[field.X/width,field.Y/width,field.H/width,field.horizon/width]};
}
export function reframe(w,shot){
  const [X,Y,H,horizon]=shot.field.map(v=>v*w);
  return {x:shot.x*w,y:shot.y*w,size:shot.size*w,tall:shot.tall,
    place:{X,Y,H,W:H*1.5,horizon,bottom:Y+H}};
}
export function travel(id,w,h,from,to,progress){
  if(progress>=1||from.tall!==to.tall)return to;
  const view=along(from,to,progress);
  const a=position(id,w,h,from),b=position(id,w,h,to),f=rise(progress);
  const mix=k=>a[k]+(b[k]-a[k])*f;
  const H=mix('H'),Y=mix('Y');
  view.place={X:mix('X'),Y,H,W:1.5*H,horizon:mix('horizon'),bottom:Y+H};
  return view;
}
