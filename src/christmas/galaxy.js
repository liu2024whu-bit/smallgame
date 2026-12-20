// The same scattering of stars appears on the tree, print and moving card.
// Cache only the wash. Pinpoints are sampled again at the export resolution.
function scatter(){
  let n=13317;
  const random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
  const normal=()=>random()+random()+random()+random()-2;
  return {random,normal};
}

export function starRiver(swatch,glow){
  const blues=['#698ff5','#b08bda','#60b8ca','#f2cd95'].map(tint=>
    swatch([[0,tint+'cc'],[.38,tint+'61'],[.76,tint+'12'],[1,tint+'00']]));
  let paper,stars,width,height;
  function arrange(w,h){
    width=w;height=h;
    const {random,normal}=scatter(),tall=h>w;
    const s=Math.min(w,h),unit=Math.min(2.4,Math.max(.72,s/640));
    const curve=u=>tall?.62-u*.28+.035*Math.cos(5*u):.37-u*.28+.095*Math.sin(4*u+.3);
    const density=u=>.69+.18*Math.cos(31*u)+.12*Math.sin(71*u);
    const scale=Math.min(1.3,1536/w,1060/h);
    paper=document.createElement('canvas');
    paper.width=Math.round(w*scale);paper.height=Math.round(h*scale);
    const wash=paper.getContext('2d');
    wash.scale(scale,scale);wash.globalCompositeOperation='lighter';
    for(let i=0;i<620;i++){
      const u=random()*1.16-.08;
      const size=s*(.03+random()**2*.25);
      const x=u*w,y=curve(u)*h+s*(normal()*.062+.018*Math.sin(u*26));
      wash.globalAlpha=(.026+random()*.063)*density(u);
      wash.drawImage(blues[i%15===0?3:i%3],x-size/2,y-size/2,size,size);
    }
    stars=[];
    for(let i=0;i<1260;i++){
      const u=random(),v=normal(),far=i>940;
      const x=u*w,y=far?random()*h*.72:curve(u)*h+s*(v*(.025+random()*.11)+.022*Math.sin(u*26));
      const a=(far?.27:.6*density(u))*(.32+.68*random());
      const tint=glow[i%7===0?0:i%4?2:3];
      const size=unit*(1.4+random()**3*4.7);
      if(i%6===0){
        stars.push({u,x,y,tint,size:size*1.43,a:a*1.5,phase:random()*6.28,rate:1+random()*2});
      }else{
        wash.globalAlpha=a;
        wash.drawImage(tint,x-size/2,y-size/2,size,size);
      }
    }
  }
  return (ctx,w,h,time,dot)=>{
    if(width!==w||height!==h)arrange(w,h);
    ctx.drawImage(paper,0,0,w,h);
    for(const {u,x,y,tint,size,a,phase,rate} of stars){
      const glimmer=(.5+.5*Math.sin(time*rate+phase))**3;
      const surge=(.5+.5*Math.cos(u*7+time*.84))**18;
      const light=a*(.51+.57*glimmer+.47*surge);
      dot(tint,x,y,size*(1+.28*glimmer),Math.min(1,light));
      if(light>.34)dot(tint,x,y,size*3.4,(light-.34)*.34);
    }
  };
}
