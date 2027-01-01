import {rise} from '../../christmas/growth.js';
import {arrival,sequence} from './entrance.js';
import {flecks,foil} from './goldleaf.js';
import {TAU} from './grains.js';

const {sin,cos,min,max,sqrt}=Math;

// The calendar is already painted. Gather light into the cut edges and
// flecks of colour in that same painting, inside the existing joint transform.
// Only public pigment samples are involved. No frame or photograph is read.
export function welcome(ctx,id,part,frame,pose,tools,outline,interior,count){
  const {S,landing,day,small,opacity,lit,look}=pose;
  const {l,top,w,h}=frame;
  const {light,star,inks}=tools;
  const kind=arrival(id);
  const ratio=min(1,2.5*sqrt(w*h)/S);
  const budget=(small?105:196)*ratio/sqrt(count);
  const radius=S*(small?.022:.019)*(.64+.36*ratio);
  if(day)ctx.globalCompositeOperation='source-over';
  for(let k=0;k<2;k++){
    const bank=flecks(id,part.cell,k?interior:outline,!k);
    const n=min(bank.length,Math.ceil(budget*(k?.39:.61)));
    for(let i=0;i<n;i++){
      const {u,v,along,a,b,ink}=bank[i];
      const xx=l+w*u,yy=top+h*v;
      const order=sequence(kind,part.x+xx/S,part.y+yy/S,part.z);
      // A wave crosses the subject, then opens each flower or follows the
      // rims of the lantern within its own moving piece.
      const phase=.74*order+.26*along;
      const age=landing-1.19*min(1,max(0,phase))-.16*b;
      if(age<=0||age>=1)continue;
      const loose=1-rise(age/.61);
      const gleam=rise(age/.49)*(1-rise((age-.58)/.42));
      const glow=gleam*lit*opacity*(.51+.49*a);
      const reach=S*loose*(.053+.16*b)*(.65+.35*ratio);
      const theta=TAU*a+loose*2.24;
      const x=xx+reach*cos(theta),y=yy+reach*sin(theta);
      const tint=look.palette?0:ink===3?3:a<.53?0:ink;
      const d=radius*(.57+.48*a+.51*gleam);
      light(day?foil(tint):inks[tint][0],x,y,d,glow);
      if(b>.73)light(inks[tint][1],x,y,d*3.8,glow*(day?.21:.42));
      if(a>.82&&age>.24)star(x,y,d*(1.37+1.27*b),glow*rise((age-.24)/.33),tint);
    }
  }
}
