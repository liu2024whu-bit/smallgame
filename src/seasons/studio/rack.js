// A single print moves into the paper samples on a small writing desk.
// Never draw a second copy, or leave live photo controls under its cover.
export function paperRack($,requestPrint){
  const rack=$('paper-rack'),display=$('display'),panel=$('editor');
  const phone=matchMedia('(max-width:850px) and (orientation:portrait), (max-width:659px)');
  let writing=false;
  const tucked=()=>display.parentElement===rack;
  function sync(show=writing){
    writing=show;
    const on=show&&phone.matches;
    if(on===tucked())return;
    display.inert=on;
    if(on)rack.prepend(display);
    else panel.before(display);
  }
  phone.addEventListener('change',()=>{sync();requestPrint();});
  function size(layout){
    if(!tucked())return;
    // A compact card with a long letter still needs a generous tap target.
    const ratio=String(layout.width/layout.height);
    if(rack.style.getPropertyValue('--print-ratio')!==ratio)rack.style.setProperty('--print-ratio',ratio);
  }
  return {sync,size,tucked};
}
