import {tau,seed,fade,limit} from './pigment.js';

const {sin,cos,exp}=Math;
export const petals=['金柳','红梅','霜花','双环','流萤'];
const kinds=petals.map((_,hue)=>Array.from({length:70},(_,i)=>{
  // Interleave the inner and outer sparks so small prints keep the silhouette.
  const a=seed(37+i),b=seed(117+i),c=seed(251+i);
  const angle=i*2.39996323+(a-.5)*.052;
  let arc=angle,length=.7+.32*b,fall=.58,delay=.04*a;
  switch(hue){
    case 0:length=.81+.22*b;fall=.86+.45*a;break;
    case 1:{
      const petal=i%5*tau/5-Math.PI/2;
      const q=(Math.floor(i/5)*.618034)%1*tau;
      // Five overlapping, rounded petals form a plum blossom on the sky.
      const along=.57+.365*cos(q),across=.277*sin(q);
      arc=petal+Math.atan2(across,along);length=Math.hypot(along,across);
      fall=.105;break;
    }
    case 2:arc=Math.round(angle*3/Math.PI)*Math.PI/3+.18*(a-.5);
      length=.46+.55*b;fall=.24;break;
    case 3:length=(i%3?.99:.61)+.035*a;delay=i%3?.006:.086;fall=.09;break;
    case 4:delay=.22*a;fall=.38;break;
  }
  return {a,b,c,delay,dx:length*cos(arc),dy:length*sin(arc),fall};
}));

// Each tip and its wake share one flight. Keep the centre of the open
// flowers clear and the droop of a willow above the painted shoreline.
export function blossom(p,x,y,u,r,tones,hue,weight=1){
  if(u<=0||u>=1)return;
  const head=tones[0],n=p.small?38:70;
  const angle=.25*sin(13*x+y*8),s=sin(angle),c=cos(angle);
  const wind=p.look?.wind===1?-.11:p.look?.wind===2?.11:0;
  const tails=p.small?(hue===0?7:4):hue===0?12:6;
  const print=p.miniature?2.4:1;
  const power=fade(u)*weight;
  if(hue===1)p.star(0,x,y+r*.105*u*u/600,24*print,power);
  p.point(head,x,y,r*2.05,power*(1-u)**3*.74,.97,1);
  for(let i=0;i<n;i++){
    const v=kinds[hue][i];
    const age=(u-v.delay)/(1-v.delay);
    if(age<=0)continue;
    const dx=v.dx*c-v.dy*s,dy=v.dy*c+v.dx*s;
    const tone=hue===3?tones[i%3?0:1]:hue===1?tones[i%2]:tones[i%3];
    const twinkle=.5+.5*cos(i+age*(17+v.c*9));
    const alpha=power*limit(age*14)*(.63+.37*twinkle)*(1-.44*age);
    for(let j=0;j<tails;j++){
      const trailing=j/tails;
      const q=age-trailing*(hue===0?.33:hue===1?.18:.131);
      if(q<0)break;
      const distance=1-exp(-(hue===3?7:4.7)*q);
      const px=x+r*(dx*distance+q*q*wind+trailing*(v.c-.5)*.028)/p.w;
      const py=y+r*(dy*distance+q*q*v.fall)/600;
      if(j){
        p.point(tone,px,py,((p.small?8:6.75)-trailing*2.3)*print,alpha*(1-trailing)**1.2);
        continue;
      }
      const d=((p.small?11:9)+2*v.c)*print;
      if(i%13===0)p.star(4,px,py,d*1.65,alpha*.94);
      else p.point(tone,px,py,d,alpha);
      if(hue===2&&i%3===0){
        for(const side of [-1,1]){
          const dist=distance*.138*r;
          p.point(tone,px+(dx+side*dy)*dist/p.w,py+(dy-side*dx)*dist/600,d*.75,alpha);
        }
      }
      if(hue===4&&i%3===0&&age>.38){
        const unfurl=(age-.38)/.62;
        for(let k=0;k<7;k++){
          const spin=k*tau/7+v.a;
          const radius=r*.21*unfurl;
          p.point(k%2?5:0,px+radius*cos(spin)/p.w,py+radius*sin(spin)/600,7,alpha*fade(unfurl));
        }
      }
    }
  }
}
