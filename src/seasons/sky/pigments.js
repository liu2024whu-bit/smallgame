import {rise} from '../../christmas/growth.js';
import {swatch} from '../../christmas/sky-paper.js';
import {framesFor,thread,painting} from './plates.js';
import {pieces} from './marionette.js';
import {leafLight} from './movement.js';
import {cycle} from '../gallery/pigment.js';
import {holdTime} from './press.js';

const {cos,sin,abs,min,max}=Math;
const lights={
  qixi:[[.182,.391],[.337,.235],[.508,.144],[.678,.23],[.823,.387]],
  halloween:[[.32,.463],[.68,.463],[.5,.679]],newyear:[[.339,.756],[.422,.756],[.54,.756],[.73,.756]],
  journey:[[.341,.761],[.423,.761]],labour:[[.324,.737],[.406,.737]],
  'fathers-day':[[.724,.515]],hello:[[.766,.274]],lantern:[[.50,.426]],
  goodnight:[[.335,.632]],solstice:[[.49,.485]],
};
// Back-lit parts must be painted first so stems and pins disappear into
// the flower or wheel. Steam, wicks and the turning page stay in front.
const front=new Set(['valentine','teachers-day','womens-day','mothers-day','start-spring',
  'chongyang','equinox','exam','minor-heat','childrens-day','may20','meeting','qingming',
  'lantern','start-summer','solstice','fathers-day','dragon-head','ordinary','newyear']);
export const inFront=id=>front.has(id);
export function keepGrain(id,p){
  if(p.part===7||p.part===10||p.part===15||p.part===4||p.part===30||p.part===22)return true;
  switch(id){
    case 'valentine':case 'teachers-day':case 'womens-day':case 'mothers-day':
    case 'start-spring':case 'chongyang':case 'equinox':case 'exam':
      return p.part===35||p.part===36;
    case 'ordinary':return p.part===6&&p.phase>.93;
    case 'mid-autumn':return p.part===12||p.z>.11;
    case 'goodnight':return p.z>.058;
    case 'birthday':return p.part===38;
    case 'lantern':case 'start-summer':return p.y<-.321;
    case 'meeting':return p.z<-.08;
    case 'fathers-day':return p.y<-.261;
    case 'reading':return p.part===14;
    case 'minor-heat':case 'childrens-day':return p.part!==8;
    case 'may20':return p.part!==8;
    case 'qingming':return p.part===39;
    default:return false;
  }
}

let contact,tyre;
function dinnerShade(ctx,w,h,l,top,amount,opacity){
  contact??=swatch([[0,'#350f06d0'],[.68,'#60211351'],[1,'#3a0c0600']]);
  ctx.save();
  ctx.globalAlpha=opacity*(1-amount)*.76;
  ctx.drawImage(contact,l+w*.006,top+h*.765,w*.63,h*.302);
  ctx.restore();
}

// Share the hinge, foreshortening and depth between the paint and its light.
export function frameBounds(part,rect,{S=1,X=.5,Y=.5,yaw,tilt}){
  const [,,sw,sh,cx=sw/2,cy=sh/2]=rect;
  const depth=part.root?0:part.z*cos(yaw)-part.x*sin(yaw),factor=1/(1-depth*.46);
  const x=X+S*(part.root?part.x:part.x*cos(yaw)+part.z*sin(yaw))*factor;
  const y=Y+S*(part.root?part.y:part.y*cos(tilt)-depth*sin(tilt))*factor;
  const flat=part.round||part.root?1:part.wing?max(.29,cos(yaw)+part.wing*sin(yaw)):.38+.62*cos(yaw);
  const w=part.width*factor*S,h=(part.height||part.width*sh/sw)*factor*S;
  const l=-cx*w/sw,top=-cy*h/sh;
  const angle=part.root?part.angle:part.angle+.055*sin(yaw)*part.y;
  return {x,y,w,h,l,top,flat,angle};
}

// The paint and its contour share a local coordinate system. Hanging
// ornaments turn about the clasp and wheels about their actual brass pin.
export function paintScene(ctx,art,id,pose,tools){
  const {S,X,Y,time,age,open,look,small,opacity,lit}=pose;
  if(opacity<=.005)return;
  const {star,light,inks}=tools;
  const list=pieces(id,time,age,open);
  for(const part of list){
    const rect=framesFor(id)[part.cell];
    const [sx,sy,sw,sh]=rect;
    const {x,y,w,h,l,top,flat,angle}=frameBounds(part,rect,pose);
    const keep=(inFront(id)?.987:.959)*opacity;
    const glow=opacity*lit*(id==='eve'||id==='laba'?.63:1);
    const rate=look.pulse===3?0:time;
    const pulse=.5+.5*cos(2*rate),head=1.61*cycle(rate*.188)-.22;
    ctx.save();
    if(id==='white-dew'&&part===list[0]){
      const water=Y+.254*S;
      for(let j=0;j<4;j++){
        const f=cycle(.276*rate+.24*j);
        light(inks[3][0],X,water+S*(.003+.035*f),S*(.19+.256*f),glow*(1-f)*.72,.043);
      }
    }
    if(part.water){
      const n=small?21:35;
      const bridge=id==='qixi';
      const boat=id!=='mid-autumn'&&!bridge;
      const race=id==='dragon-boat';
      const line=race?.867:bridge?.936:.963;
      const level=id==='mid-autumn'?Y+S*.229:y+top+h*line;
      ctx.globalCompositeOperation='source-over';
      for(let j=0;j<n;j++){
        const f=j/n;
        ctx.globalAlpha=opacity*(1-f)*((bridge?.27:.14)+.151*sin(rate*2+f*38)**2);
        ctx.drawImage(art,sx,sy+line*sh*(1-(j+1)/n),sw,line*sh/n,x-w*flat*.5+.017*S*sin(time*2+f*37),
          level+h*.61*f,w*flat,h*.61/n+.22);
      }
      if(boat){
        // Catch the hull above the ends of the four oars. Little ripples
        // fan out from each blade on the downstroke.
        ctx.globalCompositeOperation='lighter';
        const breadth=w*flat;
        light(inks[3][1],x,level,breadth*1.09,glow*.52,.086);
        for(let j=0;j<(small?35:56);j++){
          const u=(j*.61803399)%1-.5,phase=time*1.67+4.16*j;
          const px=x+u*breadth;
          const py=level+u*breadth*sin(angle)+S*(.003+.021*sin(phase*.57)**2-.079*u*u);
          light(inks[j%3?3:1][0],px,py,S*(.041+.136*abs(u)),glow*(.26+.58*sin(phase)**4),.051);
        }
        if(race)for(let j=0;j<4;j++){
          const u=-.253+.126*j;
          const px=x+u*breadth;
          const py=level+u*breadth*sin(angle)+h*.078;
          const f=cycle(time*.79+.05*j+.42*open);
          if(age>0&&!look.path&&!pose.ambientOnly&&opacity>.5){
            const stroke=(age-.22)/.824;
            if(stroke>0&&stroke<3){
              const u=cycle(stroke);
              for(let k=0;k<(small?6:11);k++){
                const speed=.67+.29*sin(k*4+j);
                const xx=px-S*u*(.097*speed+.023*cos(7*k));
                const yy=py-S*(.36*speed*u*(1-u)-.024*u);
                light(inks[k%4?3:1][0],xx,yy,S*(.009+.011*speed),glow*sin(Math.PI*u),1.37);
              }
            }
          }
          light(inks[1][0],px,py,S*.098,glow*.81,.108);
          for(let k=-1;k<=1;k+=2){
            light(inks[3][0],px+k*.044*S*f,py+f*.018*S,S*(.046+.062*f),glow*(1-f),.078);
          }
        }
      }
      if(bridge){
        // The footings meet the river before the first ripple. The five
        // columns of reflected light continue under their own lamps.
        ctx.globalCompositeOperation='lighter';
        for(const k of [-1,1]){
          const foot=x+k*w*flat*.343;
          light(inks[3][1],foot,level,w*.429,glow*.54,.094);
          for(let i=0;i<19;i++){
            const phase=2.399*i,dx=.116*sin(phase);
            const px=foot+w*flat*(dx+.008*sin(rate+phase));
            light(inks[i%3?3:1][0],px,level+.019*S*((i*7)%19)/19,
              S*(.03+.12*cos(phase)**2),glow*(.22+.36*cos(rate*1.58+phase)**2),.033);
          }
        }
        for(const [i,[u]] of lights.qixi.entries()){
          const source=x+w*flat*(u-.5);
          for(let j=0;j<21;j++){
            const f=j/21,phase=3.32*i+j*2.43+time;
            const dx=(.01+.026*f)*sin(phase);
            light(inks[0][0],source+S*dx,level+(.024+.163*f)*S,
              (.033+.044*sin(phase*2)**2)*S,glow*(1-f)*(.082+.26*cos(phase)**4),.091);
          }
        }
      }
    }
    ctx.translate(x,y);ctx.scale(flat*(part.flip?-1:1),1);
    if(part.press)ctx.scale(1+.45*part.press,1-part.press);
    ctx.rotate(angle);
    ctx.globalCompositeOperation='source-over';
    if(id==='little-year'){
      // The backlight stays under the paper in local space. In the holes
      // between the bird and the plum twig the moving ember remains visible.
      ctx.globalCompositeOperation='lighter';
      const lamp=inks[look.palette?0:7];
      const glowUp=rise(age/1.14)*(1-rise((age-2.31)/1.37));
      light(lamp[1],0,0,w*1.49,glow*(.47+.45*glowUp),h/w);
      light(inks[0][1],0,0,w*.95,glow*(.29+.6*glowUp),h/w);
      for(let i=0;i<3;i++){
        const f=rise((age-.27*i)/1.5),v=(1-f)*.59-.3;
        const a=(i+1)*2.31+4.23*f;
        light(i===1?inks[1][1]:lamp[0],.166*w*sin(a),v*h,w*.43,
          glow*.76*sin(Math.PI*f),.86);
      }
      ctx.globalCompositeOperation='source-over';
    }
    ctx.globalAlpha=keep;
    if(id==='hello'){
      tyre??=swatch([[0,'#1c0e09e6'],[.53,'#28100970'],[1,'#280f0900']]);
      for(const u of [.209,.79])ctx.drawImage(tyre,l+w*(u-.112),top+h*.937,w*.224,h*.054);
    }
    if(id==='eve'&&part.cell===4)dinnerShade(ctx,w,h,l,top,open,keep);
    const source=painting(art,rect);
    if(source===art)ctx.drawImage(art,sx,sy,sw,sh,l,top,w,h);
    else ctx.drawImage(source,l,top,w,h);
    ctx.globalCompositeOperation='lighter';
    const [outline,interior]=thread(art,rect);
    const sizes=min(1,part.width*2.16);
    const side=S*(.016+.028*sizes);
    if(part.width>.245)light(inks[look.palette?0:3][1],0,0,w*.92,glow*.172,h/w);
    for(let k=0;k<2;k++){
      const bank=k?interior:outline;
      const budget=(small?147:248)*sizes*(k?.58:1)*(list.length>=4?.81:1);
      const skip=max(1,Math.ceil(bank.length/budget));
      for(let j=0;j<bank.length;j+=skip){
        const {u,v,ink,a,b}=bank[j];
        const xx=l+w*u,yy=top+h*v;
        const turn=id==='little-year'?cycle(.25+Math.atan2(v-.5,u-.5)/6.283185):id==='qixi'?1-abs(2*u-1):id==='lantern'||id==='solstice'?v:
          id==='valentine'||id==='mid-autumn'?cycle(Math.atan2(v-.5,u-.5)/6.283185+.5):1-v;
        const pass=rise(1-abs(turn-head)*7);
        const beat=age<0?0:rise(1-abs(turn-.62*age+.08)*6);
        const lum=cos(a*19+rate*(.96+b)),quad=lum*lum*lum*lum,flash=quad*quad;
        const col=look.palette?0:a>.71?ink:a<.19?1:0;
        const alpha=(k?.49:.86)*glow*(.23+.59*flash+.62*pass+.93*beat);
        const r=side*(.092+.205*b+.115*flash);
        light(inks[col][0],xx,yy,r,alpha);
        if(a<.088&&flash>.21){
          light(inks[col][1],xx,yy,side*1.78,alpha*.53);
          star(xx,yy,side*1.18,alpha*flash,col);
        }
      }
    }
    const detail=lights[id];
    if(detail){
      for(const [i,[u,v]] of detail.entries()){
        const xx=l+w*u,yy=top+h*v,flock=id==='qixi';
        const round=id==='lantern'||id==='halloween';
        const fire=flock?rise((age-.45+.192*abs(2-i))/.48):0;
        const a=glow*(.58+.28*cos(rate*1.78+i*1.72)+.21*open+.41*fire);
        light(inks[0][1],xx,yy,side*(round?9:4),a);
        light(inks[0][0],xx,yy,side*(round?3.9:.79),a);
        if(!round)star(xx,yy,side*(1.24+.7*fire),a);
      }
    }
    if(id==='dragon-head'&&look.flow!==4){
      // Trace each swallow tail from the last painted feather. The wind
      // passes down each fine thread with a small delay.
      const count=small?24:42;
      for(const k of [-1,1]){
        const end=l+w*(k<0?.207:.788),tip=top+h*.961;
        for(let i=0;i<count;i++){
          const q=i/count,wave=sin(7*q-3.7*rate+.64*k);
          const px=end+w*q*(.074*k-.049+.084*wave);
          const py=tip+h*q*(.34+.16*open+.034*cos(rate*2.3-4*q));
          light(inks[k<0?0:2][0],px,py,S*(.009+.005*wave*wave),glow*(1-q*q)*.86);
          if(i%8===4)star(px,py,side*.48,glow*(1-q)*.67);
        }
      }
    }
    if(id==='hello'){
      // A passing glint on the two rims. The hubs stay put.
      for(const u of [.209,.79]){
        const cx=l+w*u,cy=top+h*.734;
        for(let i=0;i<23;i++){
          const a=rate*1.06+u*9+open*3.6-.026*i;
          const px=cx+.172*w*cos(a),py=cy+.172*w*sin(a);
          light(inks[0][0],px,py,side*.279,glow*(1-i/23)*.7);
          if(!i)star(px,py,side*.95,glow*.65);
        }
      }
    }
    if(id==='exam')for(let j=0;j<4;j++){
      const f=leafLight(j,age)*glow;
      const xx=(j===0||j===3?-1:1)*w*.223,yy=(j<2?-1:1)*h*.226;
      light(inks[4][1],xx,yy,w*.74,.76*f);star(xx,yy,w*.194,f);
    }
    if(part.dial){
      const a=part.dial*.327-2;
      star(l+w*(.73+.084*sin(a)),top+h*(.527-.113*cos(a)),S*.053,glow);
    }
    if(id==='mid-autumn')light(inks[0][1],0,0,w*1.34,glow*(.32+.11*pulse));
    ctx.restore();
  }
}

export function dissolve(press,t){
  if(!press)return 0;
  const age=(press.end??t)-press.time-holdTime;
  return rise(age/.67)*(1-rise((t-(press.end??t)-.316)/.83));
}
