import {rise} from '../../christmas/growth.js';
import {layer,tau,seed,cycle} from '../gallery/pigment.js';
import {flight,motionOf,orbit} from './motion.js';

const {sin,cos,hypot}=Math;
const inks={tide:'#102344',flower:'#372237',comet:'#1d1c3d',ember:'#3d1729',breeze:'#0c3339',frost:'#112943'};
const disc=(c,r)=>{c.beginPath();c.arc(0,0,r,0,tau);};
function surface(n){
  const c=document.createElement('canvas');
  c.width=c.height=n;
  return c;
}

// The shader samples only the INSIDE of the same glass used by the editor.
// It never reads the surrounding source pixels, even for the blurred wash.
function printImage(c,frame,r){
  const {image,x,y,side}=frame;
  c.save();
  disc(c,r);c.clip();
  c.drawImage(image,x,y,side,side,-r,-r,2*r,2*r);
  c.restore();
}

export function preparePrint(id,frame,small,quiet){
  const kind=motionOf(id),n=small?38:54;
  const dots=[],thumb=surface(n),ctx=thumb.getContext('2d');
  ctx.translate(n/2,n/2);
  printImage(ctx,frame,n/2);
  if(!quiet){
    const pixels=ctx.getImageData(0,0,n,n).data;
    for(let i=0;i<n*n;i++){
      const x=((i%n+.5)*2/n-1),y=((Math.floor(i/n)+.5)*2/n-1);
      if(hypot(x,y)>.98||pixels[i*4+3]<220)continue;
      const [r,g,b]=pixels.subarray(i*4,4*i+3);
      const z=seed(i+104),v=seed(i);
      const [u,w,d]=flight(kind,z,i%3,2*v-1);
      dots.push({x,y,u:u*1.34,w:w*1.34,d,delay:.15*v+.16*(y+1)+.1*x,
        color:'rgb('+r+','+g+','+b+')',size:2.5+v*3});
    }
  }
  // Build the coloured wash once. It is intentionally low frequency.
  const wash=surface(384),pen=wash.getContext('2d',{alpha:false});
  pen.fillStyle=inks[kind];pen.fillRect(0,0,384,384);
  pen.globalAlpha=.28;
  pen.imageSmoothingEnabled=true;
  pen.filter='blur(19px)';
  if(frame.caption)pen.drawImage(frame.image,-130,-55,646,494);
  else pen.drawImage(thumb,-136,-134,670,670);
  pen.filter='none';
  if(frame.caption){
    const photo=frame.image,h=384,w=h*photo.width/photo.height;
    pen.globalAlpha=.26;pen.drawImage(photo,(384-w)/2,0,w,h);
  }
  pen.globalAlpha=1;
  const shade=pen.createRadialGradient(192,162,91,192,192,257);
  shade.addColorStop(0,'#080a2000');shade.addColorStop(1,'#030b1be6');
  pen.fillStyle=shade;pen.fillRect(0,0,384,384);
  return {frame,wash,dots,id,kind};
}

function develop(p,c,dots,age){
  const {ctx}=p;
  for(const {x,y,u,w,d,delay,color,size} of dots){
    const g=rise((age-delay)/.98),a=(1-g)*.99;
    const s=1-g;
    const px=(x*g+u*s+a*y*.41)*c,py=(y*g+w*s-a*x*.41)*c;
    ctx.globalAlpha=(.31+.69*g)*(.81+.19*d*s);
    ctx.fillStyle=color;
    ctx.beginPath();ctx.arc(px,py,size*(.64+.6*g),0,tau);ctx.fill();
    if(d>.46&&g<1)p.point(d>.86?2:0,px/600,py/600,10*(1-g),.5*(1-g));
  }
}

// The screen, zoom and 4K save share one square projection. No photo is
// flattened to the size of the preview to produce a high resolution file.
export function expose(canvas,plate,{time,age,scale,small,quiet,atlas,palette=0}){
  const {wash,frame,id,kind,dots}=plate;
  const ctx=canvas.getContext('2d',{alpha:false}),n=canvas.width;
  const made=quiet?1:rise((age-.76)/.72);
  const strength=quiet?1:rise(age/.63);
  ctx.save();
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(wash,0,0,n,n);
  const p=layer(ctx,n,n,atlas,1,{palette},time,small);
  ctx.globalCompositeOperation='lighter';
  for(let i=0;i<(small?83:156);i++){
    const u=seed(i+7),v=seed(i+97),r=seed(i+348);
    const a=.6+.4*sin(i+time*(.42+u));
    const x=cycle(u+.02*sin(i+.51*time)),y=cycle(v-time*.018*r);
    p.point(i%2?0:2,x,y,3+r**5*28,a*.68*strength);
    if(i%23===0)p.star(0,x,y,21,a*.62*strength);
  }
  p.point(0,.5,.5,751,.64*strength,1,1);
  orbit(p,id,kind,time,false,quiet);
  ctx.globalCompositeOperation='source-over';
  const radius=(209+73*scale)*(1-.037*(1-made));
  if(made<1){
    ctx.save();
    ctx.translate(300,300);
    develop(p,radius,dots,age);
    ctx.restore();
  }
  if(made>0){
    ctx.save();
    ctx.translate(300,300);
    ctx.globalAlpha=made;
    const gold=ctx.createLinearGradient(-180,-176,184,163);
    for(const [f,col] of [[0,'#fff9de'],[.34,'#d8954a'],[.57,'#fff6cc'],[.93,'#b88453'],[1,'#ffe6a4']])gold.addColorStop(f,col);
    disc(ctx,radius+2.65);ctx.fillStyle=gold;ctx.fill();
    disc(ctx,radius+1);ctx.fillStyle='#392536';ctx.fill();
    printImage(ctx,frame,radius);
    ctx.restore();
  }
  ctx.globalCompositeOperation='lighter';
  // Point sprites catch the edge of a turning lens, with two unequal
  // glints. The centre is left clear once the exposure is complete.
  for(let i=0;i<(small?340:610);i++){
    const s=seed(i),a=tau*s+.123*time;
    const slow=(.5+.5*cos(a-time*.48))**6;
    const r=radius+4+(seed(i+71)**3)*(9+27*slow);
    const x=.5+cos(a)*r/600,y=.5+sin(a)*r/600;
    const alpha=strength*(.21+.74*slow+.22*sin(time*1.79+111*i));
    p.point(i%6?0:4,x,y,4+9*seed(i+349),alpha);
    if(i%59===0)p.star(0,x,y,26,alpha);
  }
  if(scale<.98){
    ctx.save();
    ctx.beginPath();ctx.rect(-3,-3,606,606);ctx.moveTo(299+radius,300);ctx.arc(300,300,radius-1,0,tau,true);ctx.clip('evenodd');
    ctx.globalCompositeOperation='source-over';
    orbit(p,id,kind,time,true,quiet);
    ctx.restore();
  }
  for(const a of [time*.604+.31,3.94-time*.28]){
    const x=.5+cos(a)*radius/600,y=.5+sin(a)*radius/600;
    p.star(0,x,y,37,strength*.73);
    p.point(0,x,y,100,strength*.31,1,1);
  }
  ctx.restore();
}
