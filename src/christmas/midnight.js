import { rise } from './growth.js';

// The same three chimes in the room, the invitation and the recorded card.
// Time starts at the reader's tap, never at a device's wall clock.
export const countdown=3;
export function midnightFrame(t){
  if(t<0)return null;
  if(t>=countdown)return {number:'2027',age:t-countdown,arrived:true};
  return {number:String(countdown-Math.floor(t)),age:t%1,arrived:false};
}

// Sample ink once. Individual grains rise from a drifting plume, catch
// the light, then return to the snow. All coordinates are print-relative.
function grains(number){
  const sheet=document.createElement('canvas');
  sheet.width=680;sheet.height=230;
  const ctx=sheet.getContext('2d',{willReadFrequently:true});
  ctx.font='italic 218px Georgia, "Times New Roman", serif';
  ctx.fillStyle='#fff';
  const metrics=ctx.measureText(number);
  ctx.fillText(number,340-metrics.width/2,115+(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2);
  const pixels=ctx.getImageData(0,0,680,230).data;
  const dots=[],stride=number.length===1?2.85:3.16;
  for(let y=0;y<230;y+=stride){
    for(let x=0;x<680;x+=stride){
      const seed=((x+y*943.85)*.61803398875)%1;
      const u=Math.floor(x+stride*seed),v=Math.floor(y+stride*((seed*61)%1));
      if(pixels[(v*680+u)*4+3]>120){
        dots.push({x:(u-340)/442,y:(v-115)/442,seed});
      }
    }
  }
  return dots;
}

export function midnightLight(){
  const glyphs=new Map();
  return function paint(ctx,w,h,t,dot,inks,card){
    const shot=midnightFrame(t);
    if(!shot)return;
    const {number,age,arrived}=shot;
    if(!glyphs.has(number))glyphs.set(number,grains(number));
    const tall=h>w;
    const x=w*(tall?.5:card?.326:.29),y=h*(tall?card?.255:.269:card?.333:.373);
    const span=Math.min(w*(tall?.629:card?.29:.305),h*(tall?.362:.65));
    const alpha=arrived?1:1-rise((age-.73)/.27);
    const unit=span/320;
    dot(inks[0],x,y,span*1.55,alpha*.07);
    for(const p of glyphs.get(number)){
      const k=p.seed,delay=(p.x+.5)*.21+k*.14;
      const settle=rise(arrived?(age-delay)/.66:(age-delay*.31)/.27);
      const loosen=1-settle;
      const twinkle=Math.sin(k*147+t*(1.8+k*2.4));
      const dx=loosen*(.19*Math.sin(42*k)+.12*p.x);
      const dy=loosen*(k-.33)*.55+.002*twinkle;
      const px=x+span*(p.x+dx),py=y+span*(p.y+dy);
      const glow=alpha*(.66+.31*twinkle)*(.17+.83*settle);
      dot(inks[k>.85?2:k>.76?1:0],px,py,unit*(5.7+2.4*k),glow*.79);
      if(k>.94)dot(inks[0],px,py,unit*(19+8*twinkle),glow*.41);
    }
    if(!arrived||card)return;
    ctx.save();
    ctx.textAlign='center';
    ctx.globalAlpha=.97*rise((age-.62)/.6);
    ctx.fillStyle='#ffe4a7';
    ctx.font=Math.round(.117*span)+'px WinterBrush, KaiTi, serif';
    ctx.fillText('新 年 快 乐',x,y+span*.38);
    ctx.restore();
  };
}
