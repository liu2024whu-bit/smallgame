// Extend the colours at the edge of the print. Sampling the illustration
// at three resolutions lets paint soften with distance without repeating a
// building, a face, or the two stars. Repaint only on a new plate or layout.
export function createMargins(sky,art,plate){
  const wash=document.createElement('canvas');
  sky.append(wash);
  let last,frame;
  function redraw(){
    frame=0;
    if(sky.hidden||!plate.naturalWidth||!plate.complete||art.parentElement.id!=='stage-art'
      ||plate.getAttribute('src')!==sky.dataset.src||!art.clientWidth)return;
    const view=sky.getBoundingClientRect(),box=art.getBoundingClientRect();
    if(!view.width||!view.height)return;
    const key=[plate.src,view.width,view.height,box.x,box.y,box.width,box.height].join();
    if(key===last){sky.dataset.wash=plate.getAttribute('src');return;}
    const ratio=Math.min(.47,650/Math.max(view.width,view.height));
    const w=wash.width=Math.round(view.width*ratio),h=wash.height=Math.round(view.height*ratio);
    const ctx=wash.getContext('2d');
    const sample=document.createElement('canvas'),paint=sample.getContext('2d');
    // The underpainting should never determine the resolution of the illustration.
    for(const size of [10,36,116]){
      sample.width=size*1.5;sample.height=size;
      paint.imageSmoothingQuality='high';
      paint.drawImage(plate,0,0,sample.width,sample.height);
      const sw=sample.width,sh=sample.height;
      const x=box.x*ratio,y=box.y*ratio,a=box.width*ratio,b=box.height*ratio;
      const r=x+a,d=y+b,band=Math.ceil(size*.13);
      ctx.globalAlpha=size===10?1:size===36?.65:.77;
      ctx.drawImage(sample,x,y,a,b);
      // Spread a narrow strip away from each edge. The very coarse pass
      // covers the distant corners, the finer passes stay close to the print.
      if(size===116)break;
      for(const [sx,dx,dw] of [[0,0,x],[sw-band,r,w-r]]){
        if(dw<.5)continue;
        ctx.drawImage(sample,sx,0,band,sh,dx,y,dw,b);
        if(y>0)ctx.drawImage(sample,sx,0,band,band,dx,0,dw,y);
        if(d<h)ctx.drawImage(sample,sx,sh-band,band,band,dx,d,dw,h-d);
      }
      if(y>0)ctx.drawImage(sample,0,0,sw,band,x,0,a,y);
      if(d<h)ctx.drawImage(sample,0,sh-band,sw,band,x,d,a,h-d);
    }
    last=key;
    sky.dataset.wash=plate.getAttribute('src');
  }
  function layout(){
    if(!frame)frame=requestAnimationFrame(redraw);
  }
  plate.addEventListener('load',layout);
  const size=new ResizeObserver(layout);
  size.observe(art);size.observe(sky);
  return layout;
}
