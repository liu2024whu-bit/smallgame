// The printed sheet has four toppers above four hanging ornaments. Cache
// small cutouts once, shared by the tree and the high resolution card.
function load(src,cols,rows,size){
  const sheet=new Image();
  sheet.src=src;
  return sheet.decode().then(()=>{
    const w=sheet.naturalWidth/cols,h=sheet.naturalHeight/rows;
    return Array.from({length:cols*rows},(_,i)=>{
      const image=document.createElement('canvas');
      image.width=size;image.height=Math.round(size*h/w);
      const ctx=image.getContext('2d');
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(sheet,i%cols*w,Math.floor(i/cols)*h,w,h,0,0,size,image.height);
      return image;
    });
  }).catch(()=>[]);
}

export const artwork={trims:[],fir:[],trunk:null};
let loading,trimming;
export function loadTrims(){
  return trimming??=load('assets/illustrations/winter-trimmings.webp',4,2,192)
    .then(trims=>artwork.trims=trims);
}
export function loadOrnaments(){
  return loading??=Promise.all([
  loadTrims(),
  load('assets/illustrations/fir-boughs.webp',1,3,256),
  load('assets/illustrations/fir-trunk.webp',1,1,192),
]).then(([trims,fir,[trunk]])=>Object.assign(artwork,{trims,fir,trunk}));
}
