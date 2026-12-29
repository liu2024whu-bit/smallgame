import {gold,cream,coral,sky,leaf,lilac,petal,amber,TAU} from './grains.js';
const {sin,cos,PI,sqrt,abs}=Math;
// A low red plate and a folded edge around each filling. The uppermost
// dumpling and both chopsticks are lifted as a single piece.
function supper(w){
  const {cloud,hoop,ray}=w;
  for(const [r,y,c] of [[.39,.113,cream],[.381,.129,coral],[.361,.142,gold],[.188,.241,coral]])
    hoop(0,y,0,r,r*.246,r*.88,c,362);
  cloud(805,(u,v,q,i)=>{
    const a=TAU*u,r=.387-.2*v*v;
    return [r*cos(a),.13+.108*v+.248*r*sin(a),r*.88*sin(a),i%4?coral:gold,.73];
  });
  function fold(x,y,z,angle,part=0){
    const c=cos(angle),s=sin(angle);
    cloud(397,(u,v,q,i)=>{
      const a=(u-.5)*PI,b=i%3===0?0:v*PI;
      const side=.112*sin(a),belly=cos(a);
      const thick=.057*belly*sin(b)+.033*side*side/.012;
      const pleat=.013*cos(12*a)*belly;
      return [x+side*c-thick*s,y-(.075*belly+pleat)*cos(b)+.023*belly-.017,
        z+side*s+thick*c,i%3?cream:gold,i%3?.78:1.07,u,part];
    },.0028);
  }
  fold(-.156,.057,-.105,.36);
  fold(.083,.029,-.161,-.47);
  fold(-.179,.117,.105,-.48);
  fold(.128,.12,.144,.43);
  fold(-.027,.063,.047,-.1);
  fold(.062,-.078,.06,.124,16);
  for(const k of [-1,1]){
    const end=[.35,-.298,.03+k*.062];
    ray([.065,-.053,.075+k*.045],end,k>0?gold:coral,192,.0039,1.16,16);
    ray(end,[.378,-.32,.026+k*.064],cream,33,.004,1.04,16);
  }
}
function dish(w,id){
  if(id==='eve')supper(w);
  else serving(w,id);
  if(id==='laba'){
    for(let lane=-1;lane<=1;lane++){
      const begin=w.dots.length;
      w.cloud(75,u=>[.092*lane,-.057-.296*u,.026*lane,cream,.62,u,7],.004);
      for(let i=begin;i<w.dots.length;i++)w.dots[i].lane=lane;
    }
  }else if(id!=='birthday')for(let k=-1;k<=1;k++)w.cloud(112,(u,v,q)=>[k*.088+.044*cos(6*u+k),
    -.136-.224*u,q*.04,cream,.65,u,7],.011);
}
function serving(w,id){
  const {cloud,pearl,hoop}=w;
  const pie=id==='thanks',cake=id==='birthday',bowl=!pie&&!cake;
  const shape=pie?.345:cake?.298:.367,level=cake?-.049:pie?.015:-.05;
  function rim(y,r,c,n=343){hoop(0,y,0,r,r*.238,r*.905,c,n);}
  rim(level,shape,cream);
  for(let j=0;j<3;j++){
    const thin=j===1;
    rim(level+.022+j*.009,shape,bowl?sky:gold,thin?143:298);
  }
  cloud(1553,(u,v,q,i)=>{
    const a=TAU*u,r=shape*(bowl?sqrt(1-.79*v*v):1);
    const y=level+v*(bowl?.298:pie?.128:.269);
    return [r*cos(a),y+r*.238*sin(a),r*.908*sin(a),i%6?bowl?sky:gold:cream,.8,v];
  });
  rim(level+(bowl?.296:pie?.128:.269),shape*(bowl?.45:1),gold,273);
  if(cake){
    for(let i=0;i<13;i++){
      const a=TAU*i/13;
      pearl(.256*cos(a),-.081+.066*sin(a),.238*sin(a),.033,.039,.032,i%2?cream:coral,75);
    }
    for(let k=-1;k<=1;k++){
      const x=.105*k,y=-.024+.016*k*k;
      cloud(173,(u,v,q,i)=>[x+.014*cos(TAU*v),y-.251*u,.014*sin(TAU*v),i%3?(k===0?sky:petal):cream,.93,u,38]);
      flame(w,x,y-.301,.116);
    }
    cloud(947,(u,v,q,i)=>{
      const r=.29*sqrt(v),z=r*sin(TAU*u);
      return [r*cos(TAU*u),level-.006+z*.261,z,i%6?cream:petal,.68,u];
    });
    for(let j=0;j<2;j++)cloud(335,u=>{
      const a=u*TAU,r=.303;
      return [r*cos(a),.083+j*.072+.074*sin(a)+.019*cos(13*a),.279*sin(a),j?cream:coral,.86];
    });
    rim(.263,.32,cream,365);
  }else if(pie){
    for(let i=-3;i<=3;i++){
      const dx=i*.078,z=sqrt(.316**2-dx*dx);
      w.ray([-z,level+dx*.24,dx],[z,level+dx*.24,dx],cream,91,.012);
      w.ray([dx,level-z*.24,-z],[dx,level+z*.24,z],gold,91,.012);
    }
    for(let i=0;i<26;i++)pearl(.332*cos(i*TAU/26),level+.08*sin(i*TAU/26),.308*sin(i*TAU/26),.025,.019,.021,amber,21);
  }else{
    const fruit=id==='laba',count=fruit?14:5;
    for(let i=0;i<count;i++){
      const a=i*2.39,k=sqrt((i+.5)/count),r=.26*k;
      const x=r*cos(a),y=level-.03+.065*k*sin(a),z=r*sin(a);
      if(fruit)pearl(x,y,z,.038,.029,.026,i%2?coral:gold,76);
      else{
        pearl(x,y,z,.068,.066,.068,cream,221);
        hoop(x,y+.006,z,.069,.021,.065,sky,65);
      }
    }
    if(fruit){
      w.ray([.145,-.062,0],[.386,-.272,-.06],amber,303,.016);
    }else{
      hoop(.033,-.121,.089,.112,.027,.076,gold,241,.88,16);
      w.ray([.14,-.12,.088],[.338,-.288,-.055],gold,202,.009,1,16);
      pearl(.034,-.169,.079,.076,.07,.071,cream,388,16);
    }
  }
}
function flame(w,x,y,size){
  w.cloud(139,(u,v,q,i)=>{
    const width=sin(u*PI)**.78*(1.1-u)*size*.29;
    return [x+width*cos(v*TAU),y+size*(.5-u),width*sin(v*TAU),i%3?amber:cream,1.04,u,10];
  });
}
function candle(w){
  for(let k=0;k<4;k++)w.hoop(-.06,.296-k*.017,0,.283-.032*k,.056-k*.007,.243-.028*k,k%2?cream:gold,232);
  for(const y of [-.085,.247])w.hoop(-.06,y,0,.124,.032,.124,cream,329);
  w.cloud(1298,(u,v,q,i)=>[-.06+.124*cos(TAU*u),-.085+v*.332+.032*sin(TAU*u),.124*sin(TAU*u),i%4?gold:cream,.77]);
  w.ray([-.06,-.082,0],[-.06,-.136,0],gold,24,.004);
  flame(w,-.06,-.249,.238);
  w.pearl(.127,.145,.155,.117,.11,.104,coral,712);
  w.leafBlade(.12,.062,.189,.98,.145,.032,leaf,177);
}
function snowman(w){
  const {pearl,hoop,ray}=w;
  pearl(0,.137,0,.243,.223,.226,cream,1530);
  pearl(0,-.144,.006,.17,.16,.159,cream,965);
  for(const x of [-.055,.055])pearl(x,-.153,.163,.021,.018,.016,sky,38);
  ray([0,-.118,.154],[.098,-.095,.204],amber,95,.018);
  for(const y of [.063,.154,.244])pearl(0,y,.227,.019,.019,.019,sky,38);
  for(let i=0;i<4;i++)hoop(0,-.011-i*.013,0,.174,.02,.157,coral,150);
  for(let j=0;j<2;j++){
    const x=.088+j*.026;
    ray([x,-.024,.174],[x+.071,.142,.199],coral,104,.019);
  }
  pearl(-.024,-.269,.008,.157,.108,.144,coral,520);
  hoop(0,-.234,.003,.168,.016,.14,gold,223);
  pearl(-.088,-.364,0,.039,.039,.039,cream,98);
}
function crystal(w){
  for(let k=0;k<6;k++){
    const a=k*TAU/6+.083,c=cos(a),s=sin(a);
    const p=(l,d=0)=>[l*c-d*s,l*s+d*c,.04*cos(TAU*l*4)];
    w.ray(p(0),p(.384),sky,192,.008);
    for(const sign of [-1,1]){
      for(const f of [.114,.211,.294])w.ray(p(f),p(f+.066,.081*sign),cream,61);
      w.ray(p(.114),p(.063,.089*sign),gold,66);
    }
    w.pearl(...p(.389),.012,.012,.012,cream,44);
  }
}
function lantern(w,id){
  const pumpkin=id==='halloween',solstice=id==='solstice',egg=id==='start-summer';
  const cx=0,cy=solstice?-.132:-.048;
  const rx=pumpkin?.337:egg?.196:solstice?.218:.284,ry=pumpkin?.25:egg?.257:solstice?.19:.232;
  for(let j=0;j<16;j++){
    const a=TAU*j/16;
    w.cloud(123,(u,v,q,i)=>{
      const b=PI*(solstice?.134+.5*u:.105+.79*u);
      const arc=egg?a+sin(b)*1.34*(j%2?1:-1):a;
      const d=rx*sin(b)*(egg?1-.155*cos(b):1);
      return [cx+d*cos(arc),cy-ry*cos(b),d*sin(arc),i%6?solstice?sky:egg&&j%2?coral:gold:cream,.92,u];
    });
  }
  if(solstice){
    w.hoop(0,-.05,0,.197,.037,.18,cream,397);
    w.ray([0,-.341,0],[0,.128,0],gold,146);
    w.pearl(0,.016,0,.038,.038,.038,sky,125);
    w.cloud(682,(u,v,q,i)=>[(v-.5)*.115,.092+.264*u,0,i%3?sky:petal,.81,u,11]);
  }else if(pumpkin){
    for(let i=0;i<8;i++){
      const x=(i-3.5)*.062;
      w.pearl(x,cy,.015,.125,.202,.186,amber,146);
    }
    for(const k of [-1,1])w.cloud(189,(u,v)=>[k*.095+(v-.5)*.076*u,cy-.094+.083*u,.318,cream,1]);
    w.cloud(310,(u,v)=>[.273*(u-.5),cy+.033+.054*sin(PI*u)-.017*sin(9*PI*u)*v,.319,gold,1]);
    w.ray([0,cy-.191,0],[.031,cy-.305,0],leaf,167,.031);
  }else{
    w.pearl(0,cy,0,rx*.97,ry*.97,rx*.97,egg?cream:coral,egg?996:1620);
    if(!egg)for(let i=-2;i<=2;i++){
      const y=i*ry*.287,r=rx*sqrt(1-(y/ry)**2);
      w.hoop(0,cy+y,0,r,.006,r,coral,217,.86);
    }
    for(const k of [-1,1])for(let i=0;i<2;i++){
      w.hoop(0,cy+k*(ry*.952+i*.023),0,rx*.32,.017,.091,gold,190);
    }
    for(let j=-4;j<=4;j++){
      const x=j*.012;
      w.ray([x*.28,.204,0],[x,.364-.015*abs(j),0],j%2?coral:gold,51,.004);
    }
    w.ray([0,-.31,0],[0,-.425,0],gold,61);
  }
}
export function table(w,id){
  if(id==='christmas-eve')candle(w);
  else if(id==='heavy-snow')snowman(w);
  else if(id==='start-winter')crystal(w);
  else if(['lantern','solstice','halloween','start-summer'].includes(id))lantern(w,id);
  else dish(w,id);
}
