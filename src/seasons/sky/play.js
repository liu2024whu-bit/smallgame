import {gold,cream,coral,sky,leaf,lilac,petal,amber,TAU} from './grains.js';
const {sin,cos,PI}=Math;
function sport(w){
  const {cloud,hoop}=w;
  w.pearl(0,0,0,.303,.303,.303,amber,2486);
  hoop(0,0,0,.305,.305,0,cream,443);
  hoop(0,0,0,.301,.048,.299,gold,452);
  cloud(441,u=>[.046*cos(TAU*u),.297*sin(TAU*u),.301*cos(TAU*u),gold,1.02]);
  for(const k of [-1,1])cloud(450,u=>{
    const y=.303*sin(TAU*u),z=.303*cos(TAU*u);
    return [k*.303*sin(1.12*cos(TAU*u)),y,z*cos(1.12*cos(TAU*u)),gold,1.15];
  });
}
function reel(w){
  const {hoop,ray,pearl}=w;
  for(const z of [-.06,.03]){
    for(const r of [.278,.305])hoop(-.054,-.051,z,r,r,0,gold,436);
    hoop(-.054,-.051,z,.048,.048,0,gold,107);
    for(let i=0;i<6;i++){
      const a=TAU*i/6;
      hoop(-.054+.162*cos(a),-.051+.162*sin(a),z,.07,.07,0,i%2?sky:cream,128);
    }
  }
  for(const point of w.dots)point.part=8;
  for(let i=0;i<2;i++)w.cloud(201,u=>[-.112+.54*u,.215+.064*sin(PI*u)-.074*u+i*.047,.071,amber]);
  for(let j=0;j<11;j++)pearl(-.112+.054*j,.238+.064*sin(PI*j*.1)-.0074*j,.071,.007,.007,.006,cream,8,22);
}
function book(w){
  for(const k of [-1,1]){
    for(let j=0;j<5;j++){
      const sheet=(u,v)=>[k*.367*u,.079-.072*sin(PI*u)+j*.012+.254*(v-.5),.43*(v-.5)+.064*sin(u*PI)];
      const part=k===1&&!j?17:0;
      for(let v=0;v<2;v++)w.cloud(106,u=>[...sheet(u,v),j?gold:cream,.95,u,part]);
      w.cloud(72,v=>[...sheet(1,v),cream,.96,v,part]);
      if(j===1)w.cloud(813,(u,v,q)=>[...sheet(u,v),cream,.74,u]);
      if(!j)for(let i=0;i<8;i++)w.cloud(36,u=>[...sheet(.112+u*.69,.106+.108*i),sky,.86,u,part]);
    }
  }
  w.ray([0,-.05,-.22],[0,.211,.215],gold,102);
  w.blossom(.116,-.156,.011,.118,petal,5,630,0,14);
  w.leafBlade(.098,.018,.053,.825,.146,.028,leaf,138,.025,14);
  w.ray([.114,-.126,.03],[.096,.091,.076],gold,91,.003,1,14);
}
function flight(w){
  const nose=[.319,-.274,.053],rear=[-.11,.154,-.017];
  for(const k of [-1,1]){
    const wing=k<0?[-.384,-.081,-.081]:[.043,.289,.153];
    const fold=k<0?rear:[-.103,.232,-.029];
    for(const [a,b] of [[nose,wing],[wing,fold],[fold,nose]])w.ray(a,b,k===1?gold:sky,234);
    w.cloud(1070,(u,v,q)=>{
      const s=Math.sqrt(u),at=i=>nose[i]*(1-s)+(fold[i]*(1-v)+wing[i]*v)*s;
      return [at(0),at(1),at(2),q>.65?cream:sky,.88];
    });
  }
}
export function pivot(id){
  return id==='minor-heat'?[-.006,-.063]:id==='childrens-day'?[-.053,-.056]:[-.054,-.051];
}
function wind(w,id){
  const fan=id==='minor-heat';
  const [cx,cy]=pivot(id);
  const n=fan?3:4,r=fan?.218:.254;
  if(fan)for(const d of [.237,.255,.272])w.hoop(cx,cy,.015,d,d,0,leaf,318);
  for(let i=0;i<n;i++){
    const a=i*TAU/n;
    w.cloud(fan?619:673,(u,v,q,j)=>{
      const h=j%4===0?1:v,d=r*(.09+.92*u),l=sin(PI*u)**.524;
      const angle=a+u*.705+(h-.53)*(fan?1.42*l:1.41*(1-u*.38));
      return [cx+d*cos(angle),cy+d*sin(angle),.074*h*l,fan?(j%4?leaf:cream):[coral,gold,sky,leaf][i],.96,u,8];
    });
  }
  w.pearl(cx,cy,.109,.042,.04,.008,gold,172);
  w.ray([cx,cy,-.063],[cx,.326,-.062],gold,188,.008);
  if(fan)w.hoop(cx,.327,-.069,.152,.032,.092,gold,278);
}
function redKite(w){
  for(let j=0;j<=7;j++){
    const x=.267-.074*j,y=-.21+j*.065+.088*sin(j*.882);
    const r=j?.053:.089;
    w.hoop(x,y,.05*cos(j),r,r*.88,0,j%2?coral:gold,157);
    w.hoop(x,y,.05*cos(j),r*.76,r*.71,0,j%2?gold:leaf,99);
    for(const sign of [-1,1])w.leafBlade(x,y,0,sign*1.82,j?.104:.18,.021,coral,96,.024);
  }
  for(const k of [-1,1]){
    w.pearl(.267+k*.043,-.223,.106,.012,.012,.012,cream,25);
    w.ray([.26+k*.04,-.274,0],[.258+k*.061,-.341,.024],gold,42);
  }
  w.cloud(227,u=>[-.251-.078*u,.235+.095*u+.021*sin(7*u),.077*sin(u*TAU),coral,.94]);
}
function radio(w){
  const {ray,hoop}=w;
  for(const z of [-.077,.077])for(const k of [-1,1]){
    ray([-.346,.203*k,z],[.346,.203*k,z],amber,206,.006);
    ray([.346*k,-.203,z],[.346*k,.203,z],amber,137,.005);
    ray([.346*k,.203,z],[.346*k,.203,-z],gold);
    ray([.346*k,-.203,z],[.346*k,-.203,-z],gold);
  }
  w.cloud(1348,(u,v)=>[(u-.5)*.683,(v-.5)*.393,.068,amber,.77,u]);
  for(let i=0;i<12;i++)hoop(-.133,0,.088,.022+i*.012,.022+i*.012,0,i%2?gold:cream,115);
  for(const x of [.11,.244]){
    hoop(x,.084,.09,.047,.047,0,gold,135);
    hoop(x,.084,.112,.036,.036,0,sky,78);
  }
  for(let i=0;i<14;i++)ray([.063+i*.017,-.111,.081],[.063+i*.017,-.082-.014*(i%3),.081],cream,9);
  ray([.276,-.204,-.01],[.074,-.391,.025],sky,100);
  w.pearl(.08,-.067,.091,.008,.016,.006,coral,73,23);
  ray([.244,.084,.119],[.244,.047,.119],cream,26,.002,1.35,24);
}
function cycles(w){
  for(const x of [-.222,.192]){
    for(const r of [.157,.172])w.hoop(x,.121,.008,r,r,0,gold,273);
    for(let j=0;j<18;j++)w.ray([x,.121,0],[x+.157*cos(j*TAU/18),.121+.157*sin(j*TAU/18),0],sky,17,.003,1,9);
  }
  const chain=[[-.222,.121],[-.096,-.116],[.129,-.116],[-.021,.125],[-.222,.121],[-.021,.125],[-.126,-.215],[-.213,-.215]];
  for(let i=1;i<chain.length;i++)w.ray([...chain[i-1],.06],[...chain[i],.06],leaf,111,.006);
  w.ray([.192,.121,0],[.089,-.242,0],leaf,147);
  w.ray([.089,-.242,0],[.199,-.242,0],gold,67);
  w.blossom(.191,-.144,.11,.095,petal,6,432);
}
function cut(w){
  w.hoop(0,0,0,.337,.337,0,coral,528);
  for(let i=0;i<9;i++){
    const a=i*TAU/9;
    w.blossom(.283*cos(a),.283*sin(a),.013,.054,coral,5,181);
  }
  w.pearl(.012,-.016,0,.073,.111,.042,coral,396);
  w.pearl(.086,-.128,0,.046,.046,.034,gold,134);
  w.ray([.114,-.122,0],[.176,-.131,0],gold,29);
  w.leafBlade(-.022,.043,.052,-.959,.204,.065,coral,360);
  w.leafBlade(.033,.009,0,-2.52,.255,.04,amber,246);
}
export const play={'minor-heat':wind,'childrens-day':wind,'dragon-head':redKite,
  reading:book,youth:sport,may20:reel,graduation:flight,hello:cycles,'fathers-day':radio,'little-year':cut};
