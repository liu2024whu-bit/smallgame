import {ground,skySource,skyImage,vapour,frameFor} from './view.js';
import {pigments} from './plates.js';
import {renderSky} from './draw.js';

// The calendar, the painted postcard and the small print above a QR code
// use the same camera and registration points as the moving scene.
export async function materials(card){
  const [paper,haze,art]=await Promise.all([skyImage(card),vapour(),pigments(card.id)]);
  return {paper,haze,art,painted:paper?.src?.endsWith(skySource(card))??false};
}
export function landscape(ctx,w,h,card,stock,view=frameFor(w,h,false,true)){
  ground(ctx,w,h,card,stock.paper,view,stock.haze);
  return {art:stock.art,painted:stock.painted,view,groundView:view};
}
export function vignette(canvas,card,stock,atlas,small=false){
  const {width:w,height:h}=canvas,ctx=canvas.getContext('2d');
  const props=landscape(ctx,w,h,card,stock);
  renderSky(ctx,w,h,card,3.6,{...props,atlas,print:true,small,live:small});
  return canvas;
}
