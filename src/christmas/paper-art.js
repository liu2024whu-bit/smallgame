import { createFireworks } from './fireworks.js';
import { swatch } from './sky-paper.js';

// Anchor the painted corners to the paper, also on a longer handwritten page.
// Both the display and the full-size keepsake use these paper coordinates.
const artwork=new Map();
function load(src){
  if(!artwork.has(src)){
    const image=new Image();
    artwork.set(src,new Promise((resolve,reject)=>{
      image.onload=()=>resolve(image);
      image.onerror=()=>{artwork.delete(src);reject(Error('信纸还没载好。'));};
      image.src=src;
    }));
  }
  return artwork.get(src);
}
const stationery='assets/illustrations/christmas-letter.webp';
const shore='assets/scenes/christmas-shore.webp';
const brushes=theme=>Promise.all([
  load(theme==='spring'?'assets/illustrations/spring-letter.webp':stationery),
  theme==='newyear'?load(shore):null,theme==='spring',
]);

function wash(ctx,w,h,x,y,r,color){
  const grad=ctx.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,color);grad.addColorStop(1,color.slice(0,7)+'00');
  ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
}

// Borrow the same gold and blue shells from the last chime. Paint at a
// fixed design scale so the trails stay fine on both paper sizes.
let fireworks;
function nightLights(ctx,w,h){
  fireworks??=createFireworks(swatch);
  const scale=Math.min(w,h)/716;
  ctx.save();
  ctx.scale(scale,scale);ctx.globalCompositeOperation='lighter';
  function dot(brush,x,y,side,opacity){
    ctx.globalAlpha=opacity;
    ctx.drawImage(brush,x-side/2,y-side/2,side,side);
  }
  fireworks.draw(w/scale,h/scale,0,dot,0,false,0,false,-1,-1,true);
  ctx.restore();
}

function paint(ctx,w,h,wide,[paper,night,spring]){
  ctx.imageSmoothingQuality='high';
  ctx.fillStyle=night?'#f3f3ee':'#fff2e0';
  ctx.fillRect(0,0,w,h);
  // Sample the blank fibre between the holly and the kitten.
  const pw=paper.naturalWidth,ph=paper.naturalHeight;
  ctx.globalAlpha=night?.23:.86;
  for(let y=0;y<h;y+=w*.56)ctx.drawImage(paper,0,ph*(spring?.26:.24),pw,ph*(spring?.387:.448),0,y,w,w*.56+.5);
  ctx.globalAlpha=1;
  if(night){
    wash(ctx,w,h,0,0,w*.99,'#adcbe059');
    wash(ctx,w,h,w*.8,h*.13,w*.52,'#ffdfaa40');
  }
  // A separate wash keeps the texture behind the ink clear of the picture.
  function blend(x,y,tw,th,img,alpha){
    const layer=document.createElement('canvas');
    const ratio=ctx.getTransform().a;
    layer.width=Math.max(1,Math.ceil(tw*ratio));
    layer.height=Math.max(1,Math.ceil(th*ratio));
    const g=layer.getContext('2d');
    g.scale(ratio,ratio);
    img(g);
    g.globalCompositeOperation='destination-in';
    g.fillStyle=alpha;g.fillRect(0,0,tw,th);
    ctx.drawImage(layer,x,y,tw,th);
    layer.width=layer.height=1;
  }
  function fade(x,y){
    const grad=ctx.createLinearGradient(0,0,x,y);
    grad.addColorStop(0,'transparent');grad.addColorStop(1,'#fff');
    return grad;
  }
  if(night){
    const sw=wide?w*.31:w,sh=wide?Math.min(h,sw*1.16):w*.44;
    const iw=night.naturalWidth,ih=night.naturalHeight;
    blend(w-sw,h-sh,sw,sh,g=>{
      const dw=wide?sh*iw/ih:sw*1.19;
      g.drawImage(night,0,sh-dw*ih/iw,dw,dw*ih/iw);
      nightLights(g,sw,sh);
      if(wide){
        g.globalCompositeOperation='destination-in';
        g.fillStyle=fade(sw*.23,0);g.fillRect(0,0,sw,sh);
      }
    },fade(0,sh*.54));
  }else{
    // Keep the hanging star whole. Its cord starts at the top right.
    const corner=wide?Math.min(w*.62,h*.99):w;
    const ch=corner*.36;
    const top=ctx.createLinearGradient(0,ch,0,ch*.69);
    top.addColorStop(0,'transparent');top.addColorStop(1,'#fff');
    blend(w-corner,0,corner,ch,g=>{
      g.drawImage(paper,0,0,corner,corner*ph/pw);
      if(wide){
        g.globalCompositeOperation='destination-in';
        g.fillStyle=fade(corner*.62,0);g.fillRect(0,0,corner,ch);
      }
    },top);
    const bw=wide?w*.39:w,bh=bw*.465;
    blend(w-bw,h-bh,bw,bh,g=>{
      const dh=bw*ph/pw;
      g.drawImage(paper,0,bh-dh,bw,dh);
      if(wide){
        g.globalCompositeOperation='destination-in';
        g.fillStyle=fade(bw*.29,0);g.fillRect(0,0,bw,bh);
      }
    },fade(0,bh*.28));
  }
}

// Stay idle while reading. Repaint only for changed copy, rotation or reflow.
export function illustrate(page,theme){
  const picture=page.querySelector('canvas');
  let sequence=0;
  async function render(){
    if(!page.clientWidth)return;
    const request=++sequence;
    const images=await brushes(theme).catch(()=>null);
    if(!images||request!==sequence||!page.clientWidth)return;
    const w=page.clientWidth,h=page.clientHeight;
    const ratio=Math.min(Math.max(devicePixelRatio||1,1.65),3,6400/h,Math.sqrt(4e6/(w*h)));
    picture.width=Math.round(w*ratio);picture.height=Math.round(h*ratio);
    const ctx=picture.getContext('2d');
    ctx.scale(picture.width/w,picture.height/h);
    paint(ctx,w,h,isWide(page),images);
  }
  const observer=globalThis.ResizeObserver&&new ResizeObserver(render);
  return {
    show(){if(observer)observer.observe(page);else{render();window.addEventListener('resize',render);}},
    hide(){sequence++;observer?.disconnect();window.removeEventListener('resize',render);picture.width=picture.height=1;},
  };
}
function isWide(page){return getComputedStyle(page).getPropertyValue('--side-view').trim()==='1';}

// Read actual browser line breaks. Only the sheet is painted, never the
// controls, surrounding page, photo album or the address of the letter.
function ink(ctx,page,base){
  const range=document.createRange();
  for(const el of page.querySelectorAll('.edition,h2,.handwriting p,.postscript')){
    const css=getComputedStyle(el);
    if(!el.textContent)continue;
    ctx.font=css.fontSize+' '+css.fontFamily;
    ctx.fillStyle=css.color;
    ctx.textAlign='left';ctx.textBaseline='alphabetic';
    if('letterSpacing' in ctx)ctx.letterSpacing=css.letterSpacing==='normal'?'0px':css.letterSpacing;
    const lines=[];
    const tree=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    for(let node=tree.nextNode();node;node=tree.nextNode()){
      let start=0;
      for(const char of node.data){
        range.setStart(node,start);
        start+=char.length;
        range.setEnd(node,start);
        const r=range.getBoundingClientRect();
        const y=r.top+r.height/2-base.top;
        const row=lines[lines.length-1];
        if(!row||Math.abs(row.y-y)>parseFloat(css.fontSize)*.55)lines.push({x:r.left-base.left,y,text:char});
        else row.text+=char;
      }
    }
    const m=ctx.measureText('春');
    const baseline=(m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/2;
    for(const line of lines)ctx.fillText(line.text,line.x,line.y+(Number.isFinite(baseline)?baseline:parseFloat(css.fontSize)*.34));
  }
}

export async function keepsake(page,theme){
  const [images]=await Promise.all([brushes(theme),document.fonts?.ready,
    ...(page.parentElement.getAnimations?.()??[]).map(animation=>animation.finished.catch(()=>{}))]);
  if(!page.clientWidth)return;
  const base=page.getBoundingClientRect();
  const w=base.width,h=base.height;
  const ratio=Math.min(2160/w,7480/h,Math.sqrt(10e6/(w*h)));
  const canvas=document.createElement('canvas');
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  const ctx=canvas.getContext('2d',{alpha:false});
  ctx.scale(canvas.width/w,canvas.height/h);
  paint(ctx,w,h,isWide(page),images);
  ink(ctx,page,base);
  return new Promise((ok,fail)=>canvas.toBlob(file=>{
    canvas.width=canvas.height=1;
    if(file)ok(file);else fail(Error('图片没有存好。'));
  },'image/png'));
}
