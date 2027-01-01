import {gold,cream,coral,sky,leaf,lilac,petal,amber,TAU} from './grains.js';
const {sin,cos,PI,sqrt,abs}=Math;
function arch(w){
  const {cloud,ray,pearl}=w;
  // The two strands curve up over the same arch. Gate posts and steps
  // appear in perspective. Loose sparks fall from the underside.
  const deck=x=>.217-.292*(1-(x/.441)**2);
  for(const side of [-1,1]){
    const z=side*.081;
    cloud(386,(u,v,q,i)=>{
      const x=.884*(u-.5),y=deck(x);
      return [x,y-(i%2?.055:0),z,i%9?gold:cream,1.2,abs(2*u-1)];
    },.004);
    for(let i=-7;i<=7;i++){
      const x=i*.061,y=deck(x);
      ray([x,y,z],[x,y-.073,z],gold,14,.003,.92);
      pearl(x,y-.076,z,.005,.006,.005,cream,6);
    }
    cloud(614,(u,v,q,i)=>{
      const a=u*PI,x=.411*cos(a),y=.219-.256*sin(a);
      return [x,y+(i%4===0?.008:0),z,i%4===0?sky:gold,.92,u];
    },.0035);
    cloud(440,(u,v,q,i)=>{
      const a=u*PI,x=.404*cos(a);
      const base=deck(x),h=.219-.256*sin(a)-base;
      return [x,base+v*h,z*(.22+.78*q),q<.63?lilac:gold,.79,u];
    },.005);
  }
  for(let i=-30;i<=30;i++){
    const x=i*.0143;
    ray([x,deck(x),-.081],[x,deck(x),.081],i%5===0?cream:sky,11,.002,.82);
  }
  // Tie each arch to its companion. Seen from the end these stones
  // describe the floor of the bridge and the cooler vault underneath it.
  cloud(432,(u,v,q)=>{
    const a=u*PI,z=(2*v-1)*.081;
    return [.405*cos(a),.219-(.242+.013*q)*sin(a),z,v<.2?lilac:sky,.86,u];
  },.002);
  // Strings of lamps hang from the posts, attached at both ends.
  for(let i=-6;i<6;i++){
    const x=i*.061;
    cloud(36,u=>{
      const b=x+.061*u;
      return [b,deck(b)-.067+.023*sin(PI*u),.087,gold,.83,u];
    });
  }
  // A soft swirl of loose star dust fills the path between the two birds.
  cloud(380,(u,v,q,i)=>[(u-.5)*.79,-.183-.071*sin(PI*u)+.028*sin(u*9),
    .05*cos(TAU*u),i%3?sky:cream,.55+.44*q,u,30],.036);
}
function boat(w,id){
  const {cloud,ray,hoop,pearl}=w,dragon=id==='dragon-boat',steam=id==='newyear';
  cloud(1450,(u,v,q,i)=>{
    const x=u-.5,d=1-4*x*x;
    return [x*.85,.056+.125*v*d+.073*d,.108*sin(v*PI*.7)*cos(q*PI)*d,
      i%6===0?cream:dragon?leaf:amber,.84,u];
  });
  for(const y of [.057,.072,.103])
    cloud(260,u=>[.856*(u-.5),y+.074*(1-(2*u-1)**2),.051,gold,1.13,u]);
  if(dragon){
    for(let i=-5;i<=5;i++){
      const x=i*.056;
      pearl(x,.038,.036,.017,.018,.016,coral,39);
      ray([x,.067,.041],[x,.118,.056],amber,33,.019);
      ray([x,.067,.059],[x-.083,.286,.16],gold,57,.005,.92,3);
    }
    cloud(560,(u,v,q)=>[.355+.057*u+.032*sin(6.7*u)+.06*(v-.5),.073-.174*u,q*.063,leaf,.88]);
    pearl(.416,-.092,.02,.065,.037,.035,gold,324);
    pearl(.427,-.109,.061,.009,.009,.008,cream,26);
    for(const k of [-1,1])ray([.389,-.104,k*.02],[.329,-.182,.05*k],amber,53,.006);
    return;
  }
  if(steam){
    for(const level of [0,1]){
      const y=.105-level*.079,l=level?.18:.28;
      for(const z of [-.057,.057]){
        ray([-l,y-.076,z],[l,y-.076,z],cream,186);
        for(let i=-6;i<=6;i++)ray([i*l/6,y,z],[i*l/6,y-.077,z],gold,22,.004);
      }
    }
    ray([-.067,-.056,0],[-.067,-.119,0],coral,119,.026);
    // A face of fine grains with no hard ring around the sun.
    cloud(463,(u,v,q,i)=>{
      const r=.097*sqrt(u),a=v*TAU;
      return [r*cos(a),r*sin(a),-.16,i%5?amber:cream,.55+.65*q,u,4];
    },.0014);
  }else{
    ray([0,.11,0],[0,-.383,0],gold,207);
    for(const side of [-1,1]){
      const len=side>0?.337:.248;
      cloud(1190,(u,v,q,i)=>{
        const a=i%6===0?1:i%6===1?0:v;
        return [side*(.018+a*u*len),-.35+u*.395+.038*u*sin(PI*a),.105*sin(PI*a)*u,
          i%6<2?gold:side>0?sky:cream,.84+.35*q,u];
      },.0028);
      ray([side*.018,.047,0],[side*(len+.015),.047,0],gold,180);
    }
    cloud(202,(u,v)=>[-.131*u,-.373+.011*sin(6*u)+v*.059*(1-u),.01,coral,.96]);
  }
}
function moon(w,id){
  const {cloud,hoop,blossom,leafBlade}=w,night=id==='goodnight';
  const x=-.07,y=-.03,r=night?.31:.288;
  if(night){
    // Both edges share their two tips. The darker disk is offset to the right.
    cloud(2553,(u,v,q,i)=>{
      const a=(u-.5)*PI,t=sin(a),f=i%7===0?i%14?1:0:v;
      const dx=(f*.616-1)*cos(a),z=(i%2?.175:-.175)*sqrt(f*(1-f))*cos(a);
      return [.123+r*(dx*.8+t*.6),y+r*(-dx*.6+t*.8),z,i%4?gold:cream,.79+.17*q];
    });
    for(const [a,b,c] of [[.183,.045,.037],[.067,-.081,.024],[.27,-.111,.016]]){
      for(let j=0;j<4;j++){
        const p=TAU*j/4;
        w.ray([a,b,.062],[a+c*cos(p),b+c*1.36*sin(p),.064],cream,13,.002,.68);
      }
    }
    return;
  }
  cloud(2822,(u,v,q,i)=>{
    const a=u*TAU,d=i%8===0?1:sqrt(v),xx=d*cos(a),yy=d*sin(a);
    return [x+r*xx,y+r*yy,r*(i%2?1:-1)*sqrt(1-d*d),q>.53?gold:cream,.7+.32*q,u];
  },.0023);
  hoop(x,y,0,r,r,0,gold,344,.97);
  for(let i=0;i<3;i++){
    const a=.53+i*.42;
    blossom(.22+.094*cos(a*4),.167-.24*i/2,.15,.082-i*.006,gold,5,290,0,12);
    leafBlade(.21,.17-i*.132,.12,a*1.85,.165,.035,leaf,116);
  }
}
export function river(w,id){
  if(id==='qixi')arch(w);
  else if(id==='mid-autumn'||id==='goodnight')moon(w,id);
  else boat(w,id);
}
