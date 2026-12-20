import {openNotes} from './sound.js';

// The two scenes are flat, locally painted prints. No editable fields, original
// photographs, object URLs or viewer requests are embedded in the letter.
function dataImage(blob){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);
    reader.onerror=()=>reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

const skyScript=`
const fold=document.querySelector('#fold'), canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
const still=matchMedia('(prefers-reduced-motion: reduce)');
const traces=JSON.parse(canvas.dataset.trails);
const noMotion=()=>still.matches||canvas.hasAttribute('data-still');
const dust=Array.from({length:99},()=>[Math.random(),Math.random(),Math.random()]);
let w,h,start=0,raf=0,tick=0,clock;
function ring(){
  if(!fold.checked||!fold.hasAttribute('data-bells')||!window.AudioContext)return;
  try{
    clock??=new AudioContext();
    if(clock.state==='suspended')clock.resume().catch(()=>{});
    JSON.parse(canvas.dataset.notes).forEach((pitch,i)=>{
      const t=clock.currentTime+i*.19;
      const g=clock.createGain(),osc=clock.createOscillator();
      osc.frequency.value=523.25*2**(pitch/12);
      g.gain.setValueAtTime(.0001,t);
      g.gain.exponentialRampToValueAtTime(.072,t+.012);
      g.gain.exponentialRampToValueAtTime(.0001,t+1.9);
      osc.connect(g).connect(clock.destination);
      osc.start(t);osc.stop(t+2);
    });
  }catch{/* Browsers without audio still open the letter. */}
}
function fit(){
  const r=Math.min(2,devicePixelRatio||1);
  canvas.width=Math.round((w=canvas.clientWidth)*r);
  canvas.height=Math.round((h=canvas.clientHeight)*r);
  ctx.setTransform(r,0,0,r,0,0);
}
function snow(now){
  raf=0;
  if(document.hidden)return;
  if(!noMotion())raf=requestAnimationFrame(snow);
  if(now-tick<32&&!noMotion())return;
  tick=now;
  ctx.clearRect(0,0,w,h);
  if(noMotion())return;
  const t=now/1000,age=(now-start)/1000, span=Math.min(w,h);
  const x=w*Number(canvas.dataset.x),y=h*Number(canvas.dataset.y);
  ctx.globalCompositeOperation='lighter';
  const dot=(x,y,r,a)=>{
    ctx.globalAlpha=Math.min(1,Math.max(0,a));
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  };
  ctx.fillStyle='#e8f5ff';
  for(const [a,b,c] of dust){
    dot(a*w+Math.sin(t*.86+b*40)*span*.024,((b+t*(.012+c*.038))%1)*h,.42+span*.002*c,.13+c*.32);
  }
  if(!fold.checked){
    const halo=ctx.createRadialGradient(x,y,0,x,y,span*.103);
    halo.addColorStop(0,'#fff7c8');halo.addColorStop(1,'#ffc23c00');
    ctx.fillStyle=halo;
    dot(x,y,span*.103,.25+.16*Math.cos(t*2.8));
  }
  ctx.fillStyle='#ffda8c';
  if(start&&age<1.8){
    for(const [sx,sy,tx,ty,delay] of traces){
      const phase=(age-delay*.49)*.88;
      if(phase<0||phase>1)continue;
      const f=phase*phase*(3-2*phase),a=Math.sin(Math.PI*f);
      const arc=span*.084*a;
      const px=w*(sx+(tx-sx)*f)/1000+arc*Math.sin(sx);
      const py=h*(sy+(ty-sy)*f)/1000+arc*Math.cos(sy);
      dot(px,py,span*.005,a*.16);
      dot(px,py,Math.max(.8,span*.002),a*.86);
    }
  }
  if(start&&age<2.8)for(const [a,b,c] of dust){
    const k=age/(1.25+1.55*c);
    const r=span*(.07+.32*b)*(1-Math.exp(-3.6*k));
    dot(x+r*Math.cos(6.283*a),y+r*Math.sin(6.283*a)+span*.57*k*k,1+1.75*c,(1-k)*(.62+.36*Math.sin(t*9+25*b)));
  }
}
function refresh(){
  cancelAnimationFrame(raf);fit();snow(performance.now());
}
fold.addEventListener('change',()=>{start=fold.checked?performance.now():0;ring();});
addEventListener('resize',refresh);
document.addEventListener('visibilitychange',refresh);
still.addEventListener?.('change',refresh);
refresh();
`;

export function letterPage(front,inside,{vertical,bells,treeX,treeY,moving=true,trails=[],cover='',tune=0}){
  const notes=openNotes[Number.isInteger(tune)&&tune>=0&&tune<openNotes.length?tune:0];
  const tracks=trails.filter(path=>Array.isArray(path)&&path.length===5&&path.every(Number.isSafeInteger)).slice(0,320);
  if(![front,inside].every(image=>/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(image)))throw Error('印画没有准备好。');
  const x=Math.min(1,Math.max(0,Number(treeX)||.7)),y=Math.min(1,Math.max(0,Number(treeY)||.17));
  const ratio=vertical?'9/16':'16/9';
  const invitation=cover.trim().slice(0,16).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>雪夜来信</title>
<style>
*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse,#24405a,#09182c 80%);color:#fbeac1;display:grid;place-items:center;min-height:100vh;min-height:100dvh}
#fold{position:absolute;opacity:0;width:1px;height:1px}
label{cursor:pointer;display:grid;justify-items:center;gap:14px;text-align:center;font:clamp(16px,2vmin,22px) KaiTi,STKaiti,serif;letter-spacing:.15em;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.print{display:block;position:relative;width:min(96vw,calc((100vh - 86px)*${ratio}));width:min(96vw,calc((100dvh - 86px)*${ratio}));aspect-ratio:${ratio};box-shadow:0 0 0 1px #f0d49988,0 16px 65px #0005;isolation:isolate}
img,canvas{display:block;position:absolute;inset:0;width:100%;height:100%;user-select:none;pointer-events:none}
img+img{opacity:0;transition:opacity 1.25s ease-in-out}
#fold:checked+label img+img{opacity:1;transition-delay:.22s}
#fold+label img.still{transition:none}
#fold:not(:checked)+label .again,#fold:checked+label .light{display:none}
#fold:focus-visible+label{outline:2px solid #f6e0a4;outline-offset:5px}
label>span:not(.print){max-width:90vw;overflow-wrap:anywhere;display:grid;place-items:center;min-height:44px;text-shadow:0 0 12px #ffda8280}
@media(prefers-reduced-motion:reduce){#fold+label img+img{transition:none}}
</style></head><body>
<input type="checkbox" id="fold"${bells?' data-bells':''} aria-label="拆开或合起雪夜来信" autocomplete="off">
<label for="fold"><span class="print"><img src="${front}" alt="雪夜里的圣诞树"><img class="${moving?'':'still'}" src="${inside}" alt="藏在树灯里的祝福"><canvas data-notes="${JSON.stringify(notes)}" data-x="${x}" data-y="${y}" data-trails="${JSON.stringify(tracks)}"${moving?'':' data-still'} aria-hidden="true"></canvas></span>
<span class="light">${invitation||'轻点雪夜，拆开来信'}</span><span class="again">再看一眼圣诞树</span></label>
<script>${skyScript}</script></body></html>`;
}

export async function foldLetter(front,inside,options){
  const prints=await Promise.all([dataImage(front),dataImage(inside)]);
  return new Blob([letterPage(...prints,options)],{type:'text/html;charset=utf-8'});
}
