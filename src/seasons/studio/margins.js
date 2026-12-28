// Float a few washes of colour out from the edges of the print. The farther
// from the picture, the less detail the eye should see. In particular, avoid
// stretching a window frame into a stripe across a narrow phone screen.
const passes=[[3,1,1],[9,.57,.49],[31,.62,.19],[112,.86,0]];
function edges(ctx,sample,x,y,w,h,reach){
  const width=ctx.canvas.width,height=ctx.canvas.height;
  const sx=sample.width,sy=sample.height;
  const ext=Math.min(w,h)*reach;
  const l=reach===1?x:Math.min(x,ext),r=reach===1?width-x-w:Math.min(width-x-w,ext);
  const a=reach===1?y:Math.min(y,ext),b=reach===1?height-y-h:Math.min(height-y-h,ext);
  const dx=Math.ceil(.115*sx),dy=Math.ceil(.115*sy);
  for(const [col,cx,cw] of [[0,x-l,l],[sx-dx,x+w,r]]){
    if(cw<.5)continue;
    ctx.drawImage(sample,col,0,dx,sy,cx,y,cw,h);
    if(a>0)ctx.drawImage(sample,col,0,dx,dy,cx,y-a,cw,a);
    if(b>0)ctx.drawImage(sample,col,sy-dy,dx,dy,cx,y+h,cw,b);
  }
  if(a>0)ctx.drawImage(sample,0,0,sx,dy,x,y-a,w,a);
  if(b>0)ctx.drawImage(sample,0,sy-dy,sx,dy,x,y+h,w,b);
}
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
    wash.width=Math.round(view.width*ratio);wash.height=Math.round(view.height*ratio);
    const ctx=wash.getContext('2d');
    const sample=document.createElement('canvas'),paint=sample.getContext('2d');
    // The underpainting should never determine the resolution of the illustration.
    for(const [size,gain,reach] of passes){
      sample.width=size*1.5;sample.height=size;
      paint.imageSmoothingQuality='high';
      paint.drawImage(plate,0,0,sample.width,sample.height);
      const x=(box.x-view.x)*ratio,y=(box.y-view.y)*ratio,a=box.width*ratio,b=box.height*ratio;
      ctx.globalAlpha=gain;
      ctx.drawImage(sample,x,y,a,b);
      if(reach)edges(ctx,sample,x,y,a,b,reach);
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
