const washes=[null,['#9bd4e13d','#ffeede13','#ffd7ab2d'],['#ffa55c42','#ffe5a019','#a6543824'],
  ['#452c5368','#ef905b24','#431e3e44'],['#12255077','#5d83af2a','#12284454'],
  ['#31596766','#9fc4c139','#22464d46']];

// A light study belongs to the landscape, not to the moving grains.
// The calendar, the editor and the print all use the same full-frame wash.
export function tint(ctx,w,h,choice,view){
  const wash=washes[choice];
  if(!wash)return;
  ctx.save();
  const shade=ctx.createLinearGradient(w*.36,0,w*.64,h);
  shade.addColorStop(0,wash[0]);shade.addColorStop(.59,wash[1]);shade.addColorStop(1,wash[2]);
  ctx.globalAlpha=1;ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
  if(view){
    // Low sidelight at sunrise and dusk. Afternoon and moonlight fall
    // from above the subject. In mist the colour spreads along the bank.
    const [u,v,span,colour]=sources[choice];
    const x=view.x+u*view.size,y=view.y+v*view.size;
    const pool=ctx.createRadialGradient(x,y,0,x,y,span*view.size);
    pool.addColorStop(0,colour);pool.addColorStop(1,colour.slice(0,7)+'00');
    ctx.globalCompositeOperation='screen';
    ctx.fillStyle=pool;ctx.fillRect(0,0,w,h);
  }
  ctx.restore();
}
const sources=[null,[-.37,.12,.55,'#ffcf923d'],[-.27,-.34,.54,'#ffda912e'],
  [.32,.15,.56,'#ff865b33'],[.27,-.31,.39,'#c1e9ff2b'],[0,.26,.72,'#b7d5d328']];
