// Each ornament is painted once at high resolution, in local coordinates
// centred on (0,0). A moving branch only has to project one cached stamp.
const TAU=Math.PI*2;
const ivory='#fffcec', honey='#ffd793';

function stamp(paint){
  const sprite=document.createElement('canvas');
  sprite.width=sprite.height=256;
  const brush=sprite.getContext('2d');
  brush.translate(128,128);
  paint(brush);
  return sprite;
}

function gleam(ctx,colors){
  const tint=ctx.createLinearGradient(-78,-28,76,44);
  colors.forEach((c,i)=>tint.addColorStop(i/(colors.length-1),c));
  return tint;
}

function drop(ctx,x,y,r,color){
  ctx.fillStyle=color;
  ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
}

function crystal(ctx,color){
  ctx.save();
  const frost=gleam(ctx,[ivory,color,ivory,color]);
  ctx.strokeStyle=frost;ctx.lineWidth=7;ctx.lineCap='round';
  for(let i=0;i<6;i++){
    ctx.rotate(TAU/6);
    ctx.beginPath();
    ctx.moveTo(0,0);ctx.lineTo(0,-80);
    for(const y of [18,46]){
      ctx.moveTo(-21,-y-17);ctx.lineTo(0,-y);ctx.lineTo(21,-y-17);
    }
    ctx.stroke();
    drop(ctx,0,-81,6,ivory);
    drop(ctx,13,-23,3,ivory);
  }
  ctx.restore();
  drop(ctx,0,0,12,ivory);
}

function star(ctx,color){
  for(let i=0;i<10;i++){
    const a=i*TAU/10-Math.PI/2, b=a+TAU/10;
    const r=i%2?34:82,s=i%2?82:34;
    ctx.beginPath();ctx.moveTo(0,0);
    ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);ctx.lineTo(Math.cos(b)*s,Math.sin(b)*s);
    ctx.fillStyle=[ivory,color,'#fff9d4',honey][i%4];ctx.fill();
  }
}

function moon(ctx,color){
  ctx.fillStyle=gleam(ctx,[honey,ivory,color]);
  ctx.beginPath();ctx.moveTo(19,-78);
  ctx.bezierCurveTo(-99,-76,-93,89,18,74);
  ctx.quadraticCurveTo(59,67,76,25);
  ctx.bezierCurveTo(8,67,-55,-22,19,-78);
  ctx.fill();
  ctx.translate(35,-29);ctx.scale(.25,.25);star(ctx,ivory);
}

function heart(ctx,color){
  ctx.fillStyle=gleam(ctx,['#fff1d2','#ff91a8','#f66c91',color]);
  ctx.beginPath();ctx.moveTo(0,69);
  ctx.bezierCurveTo(-146,-34,-51,-110,0,-50);
  ctx.bezierCurveTo(51,-110,146,-34,0,69);ctx.fill();
  ctx.fillStyle=ivory;
  ctx.beginPath();ctx.ellipse(-46,-42,17,7,-.6,0,TAU);ctx.fill();
}

export function makeTopper(index,color){
  return stamp(ctx=>{
    const halo=ctx.createRadialGradient(0,0,1,0,0,126);
    const glow=index===3?'#ff899a':color;
    halo.addColorStop(0,ivory);halo.addColorStop(.26,glow+'ad');halo.addColorStop(1,glow+'00');
    ctx.fillStyle=halo;ctx.fillRect(-128,-128,256,256);
    ctx.shadowColor=glow;ctx.shadowBlur=20;
    ctx.scale(.54,.54);
    [star,moon,crystal,heart][index](ctx,color);
  });
}

function bauble(ctx){
  const glass=ctx.createRadialGradient(-30,-30,2,-13,-6,90);
  ['#fffde5','#ffe198','#df8b23','#a65c1a','#f8c96a'].forEach((c,i)=>glass.addColorStop(i/4,c));
  drop(ctx,0,4,71,glass);
  ctx.fillStyle=gleam(ctx,['#a95e25',ivory,'#b5752a']);
  ctx.fillRect(-18,-81,36,19);
  ctx.fillStyle=ivory;ctx.beginPath();ctx.ellipse(-29,-34,17,9,-.6,0,TAU);ctx.fill();
  drop(ctx,-7,-45,4,'#fff9df');
  for(let i=-4;i<=4;i++)drop(ctx,i*15,20-i*i*.82,4,'#ffecb6');
}

function bow(ctx,color){
  const ribbon=gleam(ctx,[color,ivory,color,'#af475a',color,ivory,color]);
  for(let i=0;i<2;i++){
    ctx.scale(-1,1);
    ctx.fillStyle=ribbon;
    ctx.beginPath();ctx.moveTo(0,-7);ctx.quadraticCurveTo(20,55,82,53);
    ctx.lineTo(51,68);ctx.lineTo(55,88);ctx.quadraticCurveTo(-6,56,0,-7);ctx.fill();
    ctx.beginPath();ctx.moveTo(-4,-8);ctx.bezierCurveTo(117,-138,127,72,-4,-8);ctx.fill();
    ctx.fillStyle='#65213e99';ctx.beginPath();ctx.moveTo(8,-10);
    ctx.bezierCurveTo(91,-39,106,31,8,-10);ctx.fill();
  }
  drop(ctx,0,-10,19,honey);drop(ctx,-5,-16,8,ivory);
}

function bell(ctx){
  drop(ctx,0,61,19,honey);
  ctx.fillStyle=gleam(ctx,['#a9521b','#ec922e',ivory,honey,'#ae5a18',honey]);
  ctx.beginPath();ctx.moveTo(-82,52);
  ctx.bezierCurveTo(-34,15,-75,-71,0,-71);
  ctx.bezierCurveTo(75,-71,34,15,82,52);
  ctx.quadraticCurveTo(0,69,-82,52);ctx.fill();
  ctx.strokeStyle=ivory;ctx.lineWidth=7;ctx.beginPath();
  ctx.moveTo(-65,34);ctx.quadraticCurveTo(0,48,65,34);ctx.stroke();
  drop(ctx,0,-73,12,honey);
}

export function makeOrnament(index,color){
  if(index===4)return null;
  return stamp(ctx=>{
    ctx.shadowBlur=9;ctx.shadowColor=color;
    ctx.strokeStyle=honey;ctx.lineWidth=4;
    ctx.beginPath();ctx.moveTo(0,-127);ctx.lineTo(0,index===2?-10:-78);ctx.stroke();
    [bauble,crystal,bow,bell][index](ctx,color);
  });
}
