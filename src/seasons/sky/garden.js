import {gold,cream,coral,sky,leaf,lilac,petal,amber,TAU} from './grains.js';
import {plumBranch,plumBud} from './movement.js';
const {sin,cos,PI,sqrt,abs}=Math;

function rose(w,x,y,z,r,colour,tilt,n){
  // Overlapping petals wind towards a tightly coiled centre. The glints
  // along the lip roll from the base to the top of each petal.
  w.cloud(n,(u,v,q,i)=>{
    const row=i%13,f=(row+2)/14.5,a=2.4*row+(u-.5)*(2.15+.4*(1-f));
    const hem=sin(PI*u)**.65,edge=i%3===0,h=edge?1:v;
    const d=(.125+.84*f)*(.72+(.39+sin(3.7*row)*.07)*h*hem);
    const xx=d*sin(a)*r,zz=d*cos(a)*r;
    const yy=r*(.59*f-h*(.46+.54*hem)+.21*f*hem+.022*sin(8*PI*u));
    return [x+xx,y+yy*cos(tilt)-zz*sin(tilt),z+yy*sin(tilt)+zz*cos(tilt),
      edge?(row%6?petal:gold):colour,edge?.96:.72,row/13];
  },.0028);
}
function stem(w,x,y,to,height,lean,c=leaf){
  const bend=u=>x+(to-x)*u+lean*sin(PI*u);
  w.cloud(280,(u,v,q,i)=>[bend(u),y+height*u,.017*sin(u*PI),i%3?c:gold,.72+v*.28,u,35]);
  return bend;
}
function bouquet(w,id){
  const {leafBlade,blossom}=w;
  const large=id==='valentine',thanks=id==='teachers-day',mum=id==='mothers-day';
  const group=large?[[.01,-.13,.249]]:mum?[[-.16,-.126,.133],[.148,-.182,.152],[.028,-.037,.154]]:
    thanks?[[.02,-.179,.186],[-.2,-.052,.127],[.209,-.024,.123]]:[[-.168,-.174,.152],[.15,-.205,.129],[.03,-.033,.137]];
  for(const [i,[x,y,r]] of group.entries()){
    stem(w,x,y,0,.365-y,large?0:(i-1)*.033);
    if(large||mum)rose(w,x,y,.043+r*.15,r,large?coral:i%2?petal:coral,1.13,large?4020:1164);
    else blossom(x,y,.071+r*.2,r,thanks?cream:[lilac,gold,petal][i],thanks?13:8,952,(i-1)*.374);
  }
  for(const k of [-1,1])for(let j=0;j<2;j++){
    leafBlade(.023*k,.282-.069*j,-.01,k*(.853+.31*j),.271+.054*j,.056,leaf,235,-k*.027);
    if(!large)w.ray([0,.23,.056],[k*.125,.33,.061],gold,83,.008);
  }
}
function tree(w){
  const {cloud,leafBlade}=w;
  function branch(x,y,z,length,angle,round){
    const dx=sin(angle)*length,dy=-cos(angle)*length,dz=w.noise()*.132;
    cloud(42+round*43,(u,v,q,i)=>[x+dx*u+.011*sin(PI*u),y+dy*u,z+dz*u,i%3?gold:amber,.8],.004*round);
    if(!round){
      leafBlade(x+dx,y+dy,z+dz,angle,.089+w.rand()*.091,.032,leaf,114,.012);return;
    }
    for(const k of [-1,1]){
      const u=k===1&&!angle?.73:1;
      branch(x+dx*u,y+dy*u,z+dz*u,length*(.63+w.rand()*.19),angle+k*(.37+.44*w.rand()),round-1);
    }
  }
  branch(0,.355,0,.267,0,3);
  branch(0,.203,-.036,.145,-.25,2);
  branch(0,.072,-.015,.13,.4,2);
  w.hoop(0,.361,0,.196,.025,.114,gold,184);
}
function plum(w){
  const {cloud,blossom,pearl}=w;
  cloud(613,(u,v,q,i)=>[...plumBranch(u),i%4?gold:amber,.91,u,35],.006);
  for(let i=0;i<7;i++){
    const a=plumBranch(.18+.118*i),k=i%2?1:-1;
    const b=plumBud(i);
    w.ray(a,b,gold,87,.003,1.13,35);
    blossom(...b,i%2?.057:.082,i%3?coral:cream,5,295,.324*k);
    pearl(a[0],a[1],a[2],.016,.021,.014,petal,45);
  }
}
function clover(w){
  stem(w,-.014,-.051,-.153,.415,.097);
  for(let k=0;k<4;k++){
    const a=TAU*(k+.33)/4,c=cos(a),s=sin(a);
    w.cloud(914,(u,v,q,i)=>{
      const d=PI*2*u,h=i%3===0?1:sqrt(v),x=.138*sin(d)**3*h;
      const y=(.173+.0091*(13*cos(d)-5*cos(2*d)-2*cos(3*d)-cos(4*d)))*h;
      return [x*c+y*s,x*s-y*c-.04,.086*h-.046*abs(x/.138),i%4?leaf:gold,.91,h,18+k];
    });
  }
  w.pearl(0,-.04,.035,.023,.023,.023,gold,72);
}
// Two punched stubs, pink over green as in the sunlit page.
// A soft scatter of grains keeps the paper visible in the dark.
function tickets(w){
  for(const rear of [true,false]){
    const x=rear?-.068:-.127,y=rear?.234:.066,z=rear?-.138:-.094;
    const a=rear?.076:-.296,colour=rear?leaf:coral;
    const c=cos(a),s=sin(a);
    const point=(u,v)=>[x+u*c-v*s,y+u*s+v*c,z];
    w.cloud(497,(u,v,q)=>{
      const dy=.186*(v-.5);
      const punch=sqrt(Math.max(0,.00058-dy*dy));
      const dx=(u-.5)*(.431-punch*2);
      return [...point(dx,dy),q>.933?cream:colour,.46+.55*q,u];
    });
    for(const k of [-1,1]){
      w.ray(point(-.211,.093*k),point(.211,.093*k),colour,105,.002);
      w.ray(point(-.155,.073*k),point(.155,.073*k),gold,59,.0018,.76);
      for(let i=-5;i<=5;i++){
        const dx=.166*k;
        w.ray(point(dx,.014*i-.003),point(dx,.014*i+.003),cream,6,.0018);
      }
      for(const edge of [-1,1]){
        w.ray(point(.215*k,.024*edge),point(.215*k,.092*edge),colour,32,.003);
      }
    }
  }
}
function foliage(w,id){
  const ginkgo=id!=='national',double=id==='meeting';
  const half=double?.71:1;
  if(double)tickets(w);
  const cx=double?.12:-.025,cy=double?-.08:.107;
  stem(w,cx,cy,cx-.141,.275,.043,gold);
  w.cloud(3390,(u,v,q,i)=>{
    const a=(u-.5)*(ginkgo?2.814:4.35)+.208;
    const petals=ginkgo?.085*abs(sin(7*u))-.17*Math.exp(-((u-.5)**2)*2420):
      .4*(1-abs(sin(u*7*PI))**.55)+.045*sin(188*u)-.24*abs(u-.5);
    const l=half*(ginkgo?.363:.268)+half*petals*.346+.007*sin(175*u);
    const radius=(i%3===0?1:sqrt(v))*l;
    const zz=radius*(.098+.116*cos(18*u));
    return [cx+radius*sin(a),cy-radius*cos(a),zz,i%5===0?cream:ginkgo?gold:i%3?coral:amber,.9,v];
  });
}
// The outermost leaf and the drop share their endpoint in object space.
export const dewTip=[.254,.028,.081];
function dew(w){
  w.cloud(212,(u,v,q)=>[dewTip[0]+.032*cos(TAU*v)*sin(PI*u)**.79*(.62+.53*u),
    dewTip[1]+.073*u,dewTip[2]+.021*sin(TAU*v)*sin(u*PI),q>.7?cream:sky,.83,u,15]);
}
function willow(w){
  const branch=u=>[-.39+.67*u,-.11-.187*sin(u*2.1)-.062*u,.046*cos(PI*u)];
  w.cloud(467,u=>[...branch(u),gold,.99,u,39],.005);
  for(let k=0;k<6;k++){
    const [a,b,c]=branch(.078+k*.176);
    const tip=k===5?dewTip:[a+.07+.059*sin(7.21*k),.075+.128*sin(k*2.23+.5),c+.021];
    const stem=u=>[a+(tip[0]-a)*u+.04*sin(PI*u),b+(tip[1]-b)*u,c+(tip[2]-c)*u];
    w.cloud(154,u=>[...stem(u),leaf,.74]);
    for(let j=0;j<7;j++){
      const angle=PI-.173+(j%2?.56:-.57);
      w.leafBlade(...stem(.075+.112*j),angle,.071+.038*sin(j*.46),.013,j%3?leaf:gold,67,j%2?-.013:.009);
    }
  }
  dew(w);
}
function reeds(w,id){
  const rice=id==='start-autumn';
  for(let i=0;i<6;i++){
    const x=-.236+.091*i,a=.5+sin(i*6.9)*.3,j=.63-a;
    w.cloud(164,u=>[x+.083*sin(u*4+i),.227-.52*u*(.65+a*.57),.065*cos(i),i%2?gold:leaf,.91,u]);
    for(let k=0;k<11;k++){
      const u=.42+.053*k,cx=x+.083*sin(u*4+i),y=.227-.52*u*(.65+a*.57);
      w.leafBlade(cx,y,.065*cos(i),(k%2?1:-1)*(.45+.031*k),rice?.076:.121,
        rice?.015:.013,rice?gold:cream,42,.013*j);
    }
  }
  if(!rice){
    w.cloud(342,(u,v,q)=>[dewTip[0]-.22*(1-u),dewTip[1]+.179*(1-u)-.044*sin(PI*u)-.024*v*sin(PI*u),dewTip[2]*u,
      q>.2?leaf:cream,.85]);
    dew(w);
  }
}
function butterfly(w){
  const {cloud,pearl}=w;
  for(const k of [-1,1])for(const top of [true,false]){
    cloud(1043,(u,v,q,i)=>{
      const a=u*TAU,t=i%4===0?1:sqrt(v);
      const x=top?.191+(.174+.029*cos(3*a))*cos(a)*t:.151+.129*cos(a)*t;
      const y=top?-.069+.138*sin(a)*t-x*.34:.137+.127*sin(a)*t;
      return [k*x,y,x*.4,i%4===0?gold:top?sky:lilac,.91,v,6];
    });
  }
  pearl(0,.019,.056,.017,.167,.016,gold,216);
  for(const k of [-1,1])w.ray([0,-.12,.056],[k*.067,-.212,.03],gold,51);
}
export function garden(w,id){
  if(id==='arbor')tree(w);
  else if(id==='start-spring')plum(w);
  else if(id==='exam')clover(w);
  else if(id==='ordinary')butterfly(w);
  else if(['autumn','national','meeting'].includes(id))foliage(w,id);
  else if(id==='qingming')willow(w);
  else if(id==='white-dew'||id==='start-autumn')reeds(w,id);
  else if(id==='chongyang'){
    // Golden curls form three concentric rows, with a shaded space between rows.
    stem(w,0,-.062,-.104,.463,.089);
    for(let j=0;j<3;j++){
      const n=19-j*4;
      for(let i=0;i<n;i++){
        const angle=(i+j*.33)*TAU/n,base=.311-j*.086+.031*w.noise();
        w.cloud(127,(u,v,q,h)=>{
          const a=angle+.123*u**2+.141*(v-.5)*sin(PI*u)**.64;
          const d=base*(.281+.683*u+.182*sin(PI*u));
          const z=.045*j+.026*cos(u*6)+.035*v;
          return [d*sin(a),-.064-d*cos(a),z,u>.9?cream:h%4?gold:amber,.74+.19*v];
        },.0028);
      }
    }
    w.pearl(0,-.064,.149,.043,.043,.014,amber,78);
    w.leafBlade(-.018,.295,-.021,1.322,.23,.069,leaf,316);
  }else if(id==='equinox'){
    stem(w,-.108,.081,.035,.27,.038);
    stem(w,.137,.137,.035,.214,-.017);
    w.blossom(-.108,.081,.004,.17,gold,5,1100);
    w.blossom(.136,.14,.088,.136,cream,5,872);
    w.leafBlade(.07,.33,0,1.17,.195,.034,leaf,210);
    for(const k of [-1,1])w.cloud(520,(u,v,q,i)=>{
      const a=TAU*u,r=i%4===0?1:sqrt(v);
      return [.058+k*(.095+.092*r*cos(a)),-.188-.071*r*sin(a)-.048*cos(a),.035+.039*r,
        i%5?sky:gold,.88,u,36];
    });
    w.ray([.058,-.24,.041],[.058,-.124,.042],gold,82,.003,1,36);
  }else bouquet(w,id);
}
