// A print is a second pass at the same instant. The preview canvases keep their
// size, pixel density and event coordinates even when printing on a small phone.
export const EDGES=[1920,2560,3840];
const storageKey='smallgame:winter:print-edge';
export function printSize(width,height,edge){
  const ratio=(EDGES.includes(edge)?edge:1920)/Math.max(width,height);
  return {width:Math.max(1,Math.round(width*ratio)),height:Math.max(1,Math.round(height*ratio)),ratio};
}

export function printOptions(input){
  const choices=[...document.querySelectorAll('[data-print-size]')];
  function pick(edge){
    for(const menu of choices)menu.value=String(EDGES.includes(edge)?edge:2560);
  }
  let previous;
  try { previous=Number(localStorage.getItem(storageKey)); } catch { /* The choice still works in memory. */ }
  if(previous)pick(previous);
  input.onchange=()=>{
    pick(Number(input.value));
    try {localStorage.setItem(storageKey,input.value);} catch { /* Storage may be off. */ }
  };
  return ()=>Number(input.value);
}

export function printScene(width,height,edge,paper,layers,foreground){
  const sheet=document.createElement('canvas'),layer=document.createElement('canvas');
  const size=printSize(width,height,edge);
  sheet.width=layer.width=size.width;
  sheet.height=layer.height=size.height;
  const page=sheet.getContext('2d',{alpha:false}),ink=layer.getContext('2d');
  try {
    page.imageSmoothingQuality='high';
    page.scale(size.ratio,size.ratio);
    paper(page);
    ink.scale(size.ratio,size.ratio);
    // Apply the additive blend of lights against transparency, then lay it
    // on the opaque landscape, just as the separate preview layers do.
    for(const painter of layers){
      ink.save();
      ink.clearRect(0,0,width,height);
      painter(ink);
      ink.restore();
      page.save();
      page.resetTransform();
      page.drawImage(layer,0,0);
      page.restore();
    }
    foreground?.(page);
    return sheet;
  }finally{layer.width=layer.height=1;}
}

export function encodePrint(canvas,type='image/png'){
  // On still frames some webviews stop giving toBlob idle time. If a print
  // is pending, request frame deadlines without repainting the artwork.
  let frame;
  const until=performance.now()+4000;
  function deadline(){if(performance.now()<until)frame=requestAnimationFrame(deadline);}
  const timer=setTimeout(deadline,320);
  return new Promise((resolve,reject)=>{
    canvas.toBlob(blob=>blob?.size?resolve(blob):reject(Error('图片没有存好。')),type,.95);
  }).finally(()=>{
    clearTimeout(timer);
    if(frame!==undefined)cancelAnimationFrame(frame);
    canvas.width=canvas.height=1;
  });
}

// Keep a real image under the finger in embedded browsers that ignore download.
export function showPrint(blob,name,description){
  const sheet=document.getElementById('photo-sheet');
  const picture=sheet.querySelector('img'),link=sheet.querySelector('a');
  const url=URL.createObjectURL(blob);
  picture.src=link.href=url;
  picture.alt=sheet.ariaLabel=description;
  link.download=name;
  link.hidden=/MicroMessenger/i.test(navigator.userAgent);
  sheet.classList.toggle('scene',name.endsWith('.png'));
  sheet.querySelector('button').onclick=()=>sheet.close();
  sheet.onclose=()=>{
    picture.removeAttribute('src');link.removeAttribute('href');
    setTimeout(()=>URL.revokeObjectURL(url),15000);
  };
  sheet.showModal();sheet.scrollTop=0;
}
