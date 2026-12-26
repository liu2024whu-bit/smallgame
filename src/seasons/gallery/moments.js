import {fade,limit,motif as m,seed,tau} from './pigment.js';
const {sin,cos}=Math;

// A little performance shared by the writer's button, the opening and the film.
// Coordinates are on the untrimmed illustration, in the same space as the keepsakes.
export function moment(p,s,u){
  const a=fade(u);
  switch(s.kind){
    case 'bridge':{
      const x=.538+.098*u+.009*sin(5*u),y=.95-.213*u,d=102-65*u;
      const light=a*(.8+.17*sin(12*u));
      p.wave(x,y+d/2540,d*1.48,u,0);
      p.wave(x,y+d/2540,d*1.26,(u-.18)*1.29,0);
      for(let i=1;i<=15;i++){
        const k=i/15;
        p.point(i%3?0:4,x+k*.009*sin(i+24*u),y+d*(.00033+k*.0011),d*(.44-.2*k),a*(1-k)*.76,.16);
      }
      p.point(0,x,y,d*2.4,light,1,1);
      p.object(m.lotus,x,y,d,.033*sin(u*12),a);
      p.star(0,x,y-d*.00018,.35*d,light);
      break;
    }
    case 'lantern':{
      if(s.id!=='spring')break; // The rabbit procession already has its own light chase.
      for(let i=0;i<3;i++){
        const v=limit((u-i*.11)/.78),k=fade(v);
        const x=.656+i*.075+.031*sin(v*4+i),y=.411-.407*v;
        const d=(54-11*i)*(1-.54*v);
        p.point(0,x,y,d*2.6,k*.8,1,1);
        p.object(m.sky,x,y,d,.105*sin(v*5+i),k);
        p.star(0,x,y+.0005*d,d*.57,k);
      }
      break;
    }
    case 'steam':
      for(let i=0;i<51;i++){
        const k=limit(1.49*u-i/107),x=s.x+.035*sin(7*k+i*.02)+.046*cos(i*2.4)+.062*k*k;
        p.point(4,x,s.y-k*.4,13+51*k,.16*fade(k),1.52,1);
        if(i%6===0)p.point(0,x,s.y-k*.39,13,fade(k)*.73);
      }
      break;
    case 'radio':case 'chime':{
      const origin=s.kind==='chime'?s.x:.36;
      for(let j=0;j<3;j++){
        const v=limit(u*1.5-.22*j);
        for(let i=0;i<43;i++){
          const q=i/43,r=v-q*.17;
          if(r<0)continue;
          const x=origin+.47*r,y=s.y+.108*sin(r*7+j)-.11*r+.018*cos(i*2.4);
          p.point([0,2,4][j],x,y,4+13*(1-q),fade(r)*(1-q));
          if(!i)p.star(0,x,y,47,fade(v));
        }
      }
      break;
    }
    case 'luck':
      for(let i=0;i<4;i++){
        const v=limit(u*1.9-.29*i),angle=(i+.5)*tau/4;
        const x=s.x+.033*sin(angle),y=s.y+.054*cos(angle);
        p.point(5,x,y,93,.73*fade(v),1,1);
        p.star(0,x,y,46,fade(v));
      }
      break;
    case 'wisp':
      p.point(0,.365,.638,256,.82*a,1,1);
      for(let i=0;i<28;i++){
        const k=limit(1.4*u-.39*seed(i)),x=.37+.16*sin(i*.39+5*k)*k,y=.64-.49*k;
        p.point(0,x,y,14+10*seed(4*i),fade(k));
      }
      break;
    case 'snow':{
      const {left,right,horizon}=p.air;
      for(let i=0;i<62;i++){
        const v=limit(u*1.56-.55*seed(i)),x=left+(right-left)*(.13+.72*seed(i+66)+.072*sin(i+v*6));
        p.point(4,x,horizon*v,6+11*seed(5*i),fade(v)*.93);
      }
      break;
    }
    case 'rain':
      for(let i=0;i<6;i++){
        const v=(u-.11*i)*2.3;
        if(v<0||v>1)continue;
        const x=.42+.27*seed(i+9),y=.56+.37*seed(i+4);
        p.wave(x,y,92,v,4);
        p.wave(x,y,64,(v-.15)*1.17,4,.62);
      }
      break;
  }
}
