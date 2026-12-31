// A single print moves into the paper samples on a small writing desk.
// Never draw a second copy, or leave live photo controls under its cover.
export function paperRack($,requestPrint){
  const rack=$('paper-rack'),display=$('display'),panel=$('editor');
  const phone=matchMedia('(max-width:850px) and (orientation:portrait), (max-width:659px)');
  const mounts=$('mount-proof');
  let page,scene,hasPhotos;
  const tucked=()=>display.parentElement===rack;
  const preview=()=>tucked()||display.parentElement===mounts;
  function sync(section,onStage=false,photos=false){
    page=section;scene=onStage;hasPhotos=photos;
    const sample=page==='word'&&(scene||phone.matches);
    const photosOnPaper=page==='photo'&&scene&&hasPhotos;
    const parent=sample?rack:photosOnPaper?mounts:$('studio');
    mounts.hidden=!photosOnPaper;
    if(display.parentElement===parent)return;
    rack.classList.toggle('with-proof',sample);
    display.inert=sample;
    if(sample)rack.prepend(display);
    else if(photosOnPaper)mounts.append(display);
    else panel.before(display);
  }
  phone.addEventListener('change',()=>{sync(page,scene,hasPhotos);requestPrint();});
  function size(layout){
    if(!tucked())return;
    // A compact card with a long letter still needs a generous tap target.
    const ratio=String(layout.width/layout.height);
    if(rack.style.getPropertyValue('--print-ratio')!==ratio)rack.style.setProperty('--print-ratio',ratio);
  }
  return {sync,size,tucked,preview};
}
