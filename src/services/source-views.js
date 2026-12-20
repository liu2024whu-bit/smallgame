// Source coordinates stay constant; this service only measures their viewport.
export function createSourceViews(){
 const watched=new Map(),sizes=new WeakMap();
 function measure(world,contentWidth){
  // clientWidth rounds off subpixels. A scaled sheet of piano keys or a
  // whole row of dials must end at the same edge as its touch coordinates.
  const parent=world.parentElement;
  if(contentWidth===undefined){
    const css=getComputedStyle(parent);
    contentWidth=parseFloat(css.width);
    if(css.boxSizing==='border-box')contentWidth-=parseFloat(css.borderLeftWidth)+parseFloat(css.borderRightWidth)+parseFloat(css.paddingLeft)+parseFloat(css.paddingRight);
  }
  const [x,y,width]=world.dataset.sourceCamera.split(',').map(Number),scale=(contentWidth||parent.clientWidth)/width;
  if(!Number.isFinite(scale)||scale<=0)return;
  if(sizes.has(world)&&Math.abs(sizes.get(world)-scale)>.000001)world.getAnimations().forEach(a=>a.cancel());
  world.style.transform=`translate(${-x*scale}px,${-y*scale}px) scale(${scale})`;
  world.style.setProperty('--hit',44/scale+'px');sizes.set(world,scale);
  world.dispatchEvent(new CustomEvent('source-scale',{detail:scale}));
 }
 const observer=new ResizeObserver(entries=>entries.forEach(({target,contentRect})=>{const world=target.querySelector(':scope > [data-source-camera]');if(world)measure(world,contentRect.width);}));
 return {
  refresh(root){
   for(const [world,parent] of watched)if(!world.isConnected){observer.unobserve(parent);watched.delete(world);}
   for(const world of root.querySelectorAll('[data-source-camera]')){measure(world);if(!watched.has(world)){watched.set(world,world.parentElement);observer.observe(world.parentElement);}}
  },
  clear(){observer.disconnect();watched.clear();}
 };
}
