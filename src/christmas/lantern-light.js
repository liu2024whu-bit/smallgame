// Local coordinates in the paper lantern, measured from its suspension knot.
// One travelling reflection follows the embossing. No extra drawn outline.
const {sin,cos,PI}=Math;
export function gilt(stamp,gold,light,k,time){
  const t=(time%7.4)/7.4;
  for(let j=0;j<16;j++){
    const u=(t-.005*j)/.31;
    if(u<=0||u>=1)continue;
    const angle=9.5*u-1.88,r=50-44*u;
    const x=(59+r*cos(angle))*k,y=(355+r*sin(angle))*k;
    const a=sin(PI*u)*(1-j/16);
    if(!j)stamp(gold,x,y,91*k,.64*a);
    stamp(j?gold:light,x,y,(23-j*.86)*k,a);
  }
  // A reflection in the lower rim breaks into flecks by the tassel.
  const pulse=(t-.33)/.23;
  if(pulse>0&&pulse<1){
    const a=sin(pulse*PI);
    for(const side of [-1,1]){
      const x=side*111*(1-pulse)*k;
      stamp(gold,x,(635+5*a)*k,109*k,.71*a);
      stamp(light,x,(635+5*a)*k,26*k,a);
    }
  }
  for(let j=0;j<32;j++){
    const z=(j*.618034)%1,v=(t-.476-.17*z)/.34;
    if(v<=0||v>=1)continue;
    const x=(j%2?-1:1)*(6+v*(81+112*z)+12*sin(7*v+j)*v);
    const y=692+v*(114*v+73*z-26);
    const a=sin(PI*v)**2*(.64+.29*cos(14*v+j));
    stamp(j%5?gold:light,x*k,y*k,(9+11*z)*k,a);
    if(j%4===0)stamp(gold,x*k,y*k,52*k,.51*a);
  }
}
