// A point is a grain of dyed light. Coordinates refer to the centre of the
// subject, one unit across. All the drawings use the same three-dimensional
// camera, from phone preview to print. No outlines or polygon fills.
const {sin,cos,sqrt,PI}=Math;
export const TAU=2*PI;
export const [gold,cream,coral,sky,leaf,lilac,petal,amber]=[0,1,2,3,4,5,6,7];
export function workshop(id){
  let state=3917;
  for(const c of id)state=Math.imul(state^c.charCodeAt(0),16777619);
  const rand=()=>((state=Math.imul(state,1664525)+1013904223)>>>0)/4294967296;
  const noise=()=>rand()+rand()-1;
  const dots=[];
  function dot(x,y,z,ink=gold,size=1,phase=1,part=0){
    dots.push({x,y,z,ink,size,phase,part,s:rand(),angle:rand()*TAU});
  }
  // Sample a surface with a softly stippled edge.
  function cloud(count,fn,jitter=.0024,part=0){
    // Detail budgets may be proportional to the number of surrounding petals.
    // The last sample must still be inside [0,1) before a square root.
    count=Math.ceil(count);
    for(let i=0;i<count;i++){
      const u=(i+rand())/count;
      const [x,y,z=0,col=gold,size=1,phase=u,p=part]=fn(u,rand(),rand(),i);
      dot(x+noise()*jitter,y+noise()*jitter,z+noise()*jitter,col,size,phase,p);
    }
  }
  function ray(a,b,ink,n=80,spread=.003,size=1,part=0){
    cloud(n,u=>a.map((v,i)=>v+(b[i]-v)*u).concat(ink,size,u,part),spread);
  }
  function hoop(x,y,z,rx,ry,depth,ink=gold,n=225,size=1,part=0){
    cloud(n,u=>[x+rx*cos(TAU*u),y+ry*sin(TAU*u),z+depth*sin(TAU*u),ink,size,u,part]);
  }
  function pearl(x,y,z,rx,ry,rz,ink=gold,n=220,part=0){
    cloud(n,(u,v,q)=>{
      const a=TAU*v,k=2*u-1,f=sqrt(1-k*k);
      return [x+rx*cos(a)*f,y+ry*k,z+rz*sin(a)*f,q>.92?cream:ink,.61+.61*q,u,part];
    },.0017);
  }
  function leafBlade(x,y,z,angle,len,width,ink=leaf,n=186,bow=.025,part=0){
    const c=cos(angle),s=sin(angle);
    cloud(n,(u,v,q,i)=>{
      const rib=i%5===0,tooth=i%3===0,k=rib?0:tooth?(i%2?1:-1):v*2-1;
      const w=sin(u*PI)**.8,d=w*k*width+bow*w;
      return [x+s*u*len+c*d,y-c*u*len+s*d,z+w*.047*(1-Math.abs(k))+.048*u,
        rib?gold:ink,tooth||rib?1.03:.78,u,part];
    });
  }
  function blossom(x,y,z,r,ink,petals=8,n=1250,turn=0,part=0){
    const rotation=rand()*TAU;
    cloud(n,(u,v,q,i)=>{
      const a=(i%petals)*TAU/petals+rotation,outer=i%3!==0;
      const k=i%6<2?(i%2?1:-1):v*2-1;
      const d=r*(.08+.92*u)*(outer?1:.68);
      const w=r*(3.76/petals)*sin(u*PI)**.58*k;
      const xx=cos(a)*d-sin(a)*w,yy=sin(a)*d+cos(a)*w;
      const h=r*((outer?.15:.51)*u*u+.14*k*k+.09*sin(3*u));
      return [x+xx*cos(turn)+h*sin(turn),y+yy,z+h*cos(turn)-xx*sin(turn),
        q<.07?cream:outer?ink:petal,i%6<2?1:.72,u,part];
    });
    pearl(x,y,z+.03,.154*r,.154*r,.089*r,gold,n*.11,part);
  }
  return {dots,rand,noise,dot,cloud,ray,hoop,pearl,leafBlade,blossom};
}
