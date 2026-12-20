// A thin, broken ribbon of distant dust. It sits behind the pine, separate
// from the larger, faster flakes that drift past the viewer.
export function makeStarfield(stamp,compact){
  const stars=[];
  for(let i=0;i<(compact?320:620);i++){
    const x=(i*.61803398875)%1;
    const lane=.55-.48*x+.046*Math.sin(x*7.6);
    const offset=(Math.sin(i*12.13)+Math.cos(i*17.57)+Math.sin(i*2.36))*.082;
    const y=lane+offset;
    if(y<.014||y>.68)continue;
    const near=Math.cos(i*4.2)>.88;
    const density=.71+.29*Math.sin(x*23);
    const alpha=density*(near?.6:.31)*(x<.46?.52:1);
    stars.push({x,y,near,alpha,phase:i*31.6,size:near?4+2*Math.sin(i):1.7+Math.sin(i*.36)});
  }
  return function paint(width,height,time,glow,ice,fade){
    if(fade<.01)return;
    const unit=Math.min(1.8,Math.max(.8,height/790));
    for(const p of stars){
      const x=p.x*width,y=p.y*height;
      const twinkle=p.near?.61+.39*Math.sin(time*1.6+p.phase):1;
      const size=p.size*unit,opacity=fade*p.alpha*twinkle;
      stamp(p.phase%5<1?glow:ice,x,y,size,opacity);
      if(p.near&&twinkle>.72)stamp(ice,x,y,size*3,opacity*(twinkle-.72)*.67);
    }
  };
}
