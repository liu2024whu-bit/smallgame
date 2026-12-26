import { keepNextTap } from './touch.js';

// Coordinates are fractions of the square drawing area. Distribute lamps by
// arc length so pausing the pen does not leave a hotspot or join two strokes.
export function inkTargets(strokes,count){
  const segments=[];
  let length=0,left=1,right=0,top=1,bottom=0;
  for(const stroke of strokes){
    let prev;
    for(const point of stroke){
      const [x,y]=point;
      left=Math.min(x,left);right=Math.max(x,right);
      top=Math.min(y,top);bottom=Math.max(y,bottom);
      const step=prev?Math.hypot(prev[0]-x,prev[1]-y):.018;
      if(step>0){
        length+=step;
        segments.push({a:prev||point,b:point,step,end:length});
      }
      prev=point;
    }
  }
  if(!segments.length)return null;
  const scale=Math.min(1.9,.66/(right-left),.56/(bottom-top));
  const result=new Float32Array(count*3);
  let s=0;
  for(let i=0;i<count;i++){
    const t=(i+.5)/count,d=t*length;
    while(segments[s].end<d)s++;
    const {a,b,end,step}=segments[s];
    const ratio=(end-d)/step;
    const r=(i%11===0?.061:i%4===0?.019:.009)*Math.sqrt((i*.754877666)%1);
    const angle=i*2.39996323;
    result[i*3]=(b[0]+(a[0]-b[0])*ratio-(left+right)/2)*scale+r*Math.cos(angle);
    result[i*3+1]=(b[1]+(a[1]-b[1])*ratio-(top+bottom)/2)*scale+r*Math.sin(angle);
    result[i*3+2]=t;
  }
  return result;
}

function brush(){
  const mark=document.createElement('canvas');
  mark.width=mark.height=64;
  const ink=mark.getContext('2d');
  const g=ink.createRadialGradient(32,32,0,32,32,32);
  for(const [p,color] of [[0,'#fffef1'],[.14,'#fff1bd'],[.33,'#ffca6f8a'],[1,'#ffb44300']])g.addColorStop(p,color);
  ink.fillStyle=g;ink.fillRect(0,0,64,64);
  return mark;
}

export function createPen(dialog,apply){
  const canvas=dialog.querySelector('canvas'),ctx=canvas.getContext('2d');
  const mark=brush(),size=canvas.width;
  const undo=dialog.querySelector('#ink-undo'),use=dialog.querySelector('#ink-use');
  const limit=Number(dialog.dataset.strokeLimit)||160,counter=dialog.querySelector('#ink-count');
  let strokes=[],pointer=null;
  const clamp=n=>Math.min(1,Math.max(0,n));
  function point(e){
    const rect=canvas.getBoundingClientRect();
    return [clamp((e.clientX-rect.left)/rect.width),clamp((e.clientY-rect.top)/rect.height)];
  }
  function dab(a,b){
    const dx=b[0]-a[0],dy=b[1]-a[1],steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)*size/5));
    for(let i=1;i<=steps;i++){
      const x=size*(a[0]+dx*i/steps),y=size*(a[1]+dy*i/steps);
      ctx.drawImage(mark,x-17,y-17,34,34);
      const phase=7*x+11*y;
      if(Math.sin(phase)>.45){
        ctx.drawImage(mark,x+24*Math.cos(phase*3)-6,y+22*Math.sin(phase*4)-6,12,12);
      }
    }
  }
  function buttons(){
    if(counter)counter.textContent=strokes.length+' / '+limit+' 笔';
    undo.disabled=use.disabled=!strokes.length;
    dialog.querySelector('#ink-hint').hidden=!!strokes.length;
  }
  function redraw(){
    ctx.clearRect(0,0,size,size);
    for(const stroke of strokes)stroke.forEach((p,i)=>dab(stroke[i-1]||p,p));
    buttons();
  }
  function draw(e){
    if(pointer!==e.pointerId)return;
    const p=point(e),stroke=strokes.at(-1),last=stroke.at(-1);
    if(last&&Math.hypot(p[0]-last[0],p[1]-last[1])<.002)return;
    dab(last||p,p);stroke.push(p);
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0||pointer!==null||strokes.length>=limit)return;
    pointer=e.pointerId;
    canvas.setPointerCapture(pointer);
    strokes.push([]);draw(e);buttons();
  };
  keepNextTap(canvas,()=>pointer!==null);
  canvas.onpointermove=draw;
  canvas.onpointerup=e=>{if(pointer===e.pointerId){draw(e);pointer=null;}};
  canvas.onlostpointercapture=e=>{if(pointer===e.pointerId)pointer=null;};
  undo.onclick=()=>{if(pointer===null){strokes.pop();redraw();}};
  dialog.querySelector('#ink-clear').onclick=()=>{pointer=null;strokes=[];redraw();};
  dialog.querySelector('#ink-back').onclick=()=>dialog.close();
  use.onclick=()=>{if(strokes.length){apply(strokes);dialog.close();}};
  dialog.onclose=()=>{if(!dialog.open){pointer=null;strokes=[];}};
  return original=>{
    strokes=original?.slice()||[];redraw();dialog.showModal();
  };
}
