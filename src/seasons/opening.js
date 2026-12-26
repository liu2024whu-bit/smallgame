import {gesture} from './opening/subjects.js';
import {touches,choose} from './opening/progress.js';
export {gesture,legacyGesture} from './opening/subjects.js';
export {touches} from './opening/progress.js';

function place(node,x,y){
  node.style.left=x*100+'%';
  node.style.top=y*100+'%';
}
function size(node,r,h){
  node.style.width=r*200+'%';
  node.style.height=h*200+'%';
}

export function bindOpening(image,caption,done,touch){
  const art=image.parentElement;
  const spot=document.createElement('button');
  spot.type='button';
  spot.className='touch-point';
  spot.setAttribute('aria-describedby',caption.id);
  const marks=document.createElement('div');
  marks.className='opening-marks';
  marks.setAttribute('aria-hidden','true');
  // A willow has several dripping leaves. Reserve each for touch dragging
  // before pointerdown, so the rest of the plate can still scroll normally.
  const grips=document.createElement('div');
  grips.className='opening-grips';
  marks.append(grips);
  image.after(marks,spot);
  let steps,item,drag,held,ignoreClick=false,misses=0;

  function mark(name,x,y,layer=marks){
    const node=document.createElement('i');
    node.className=name;
    place(node,x,y);
    layer.append(node);
    return node;
  }
  function tokenAt(token,x,y){
    const node=mark('opening-token',x,y);
    node.dataset.token=token;
    return node;
  }
  function show(){
    const [clue,x,y,r,label,{h,token,parts}]=steps[0];
    caption.textContent=clue;
    spot.setAttribute('aria-label',label);
    place(spot,x,y);
    size(spot,r,h);
    grips.replaceChildren();
    if(token)for(const [u,v,w,height] of parts){
      size(mark('opening-grip',u,v,grips),w,height);
    }
    spot.classList.toggle('can-drag',!!token);
    spot.classList.remove('hinted');
    misses=0;
  }
  function miss({x,y}){
    if(++misses>=2)spot.classList.add('hinted');
    if(art.dataset.live!=='true'||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    const glow=mark('fleck',x,y);
    glow.addEventListener('animationend',()=>glow.remove(),{once:true});
  }
  function play(point,drop){
    const result=choose(steps,point,drop);
    if(!result){
      miss(drop??point);
      if(drop)caption.textContent='也可以先点'+steps[0][4]+'，再点'+steps[1][4]+'。';
      return;
    }
    const {found,remaining}=result;
    held?.remove();
    held=null;
    for(const [i,step] of found.entries()){
      const {x,y}=i?drop:point;
      const {token,lit}=step[5];
      // Graduation already sends its paper plane from the book on unsealing.
      if(remaining.length||item.id!=='graduation')touch(x,y);
      if(lit)mark('opening-lit',x,y);
      if(token&&!drop)held=tokenAt(token,x,y);
    }
    steps=remaining;
    if(steps.length)show();
    else {stop();done();}
  }
  function position(event){
    const rect=image.getBoundingClientRect();
    return {x:(event.clientX-rect.left)/rect.width,y:(event.clientY-rect.top)/rect.height,
      padding:22/rect.width};
  }

  // Keep ordinary taps native, including Enter, Space and assistive clicks.
  // Only a press on a movable subject takes ownership of the pointer.
  art.addEventListener('click',event=>{
    if(!steps||drag||event.target!==spot&&event.target!==image&&!grips.contains(event.target))return;
    if(event.target===spot&&event.detail===0){
      play({x:steps[0][1],y:steps[0][2]});
    }else if(!ignoreClick)play(position(event));
  });
  art.addEventListener('pointerdown',event=>{
    if(!steps||!event.isPrimary||event.button!==0||drag)return;
    ignoreClick=false;
    const token=steps[0][5].token;
    if(!token||!event.target.setPointerCapture)return;
    const start=position(event);
    if(!touches(steps[0],start.x,start.y,start.padding))return;
    event.target.setPointerCapture(event.pointerId);
    drag={id:event.pointerId,source:event.target,start,token,x:event.clientX,y:event.clientY};
  });
  function moved(event){
    return drag.node||Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>=(event.pointerType==='touch'?8:5);
  }
  art.addEventListener('pointermove',event=>{
    if(drag?.id!==event.pointerId||!moved(event))return;
    const {x,y,padding}=position(event);
    if(!drag.node){
      drag.node=tokenAt(drag.token,x,y);
      art.classList.add('carrying');
      caption.textContent=steps[1][0];
    }
    place(drag.node,x,y);
    drag.node.classList.toggle('over-subject',touches(steps[1],x,y,padding));
    if(x>=0&&x<=1&&y>=0&&y<=1)touch(x,y,true);
  });
  function cancel(){
    if(!drag)return;
    const {id,node,source}=drag;
    drag=null;
    ignoreClick=true;
    node?.remove();
    art.classList.remove('carrying');
    if(source.hasPointerCapture(id))source.releasePointerCapture(id);
    if(steps)caption.textContent=steps[0][0];
  }
  art.addEventListener('pointerup',event=>{
    if(drag?.id!==event.pointerId)return;
    const {start}=drag;
    if(!moved(event)){
      drag=null;
      return;
    }
    cancel();
    play(start,position(event));
  });
  for(const name of ['pointercancel','lostpointercapture']){
    art.addEventListener(name,event=>{if(drag?.id===event.pointerId)cancel();});
  }
  window.addEventListener('blur',cancel);
  window.addEventListener('resize',cancel);
  function stop(){
    cancel();
    steps=held=null;
    grips.replaceChildren();
    marks.replaceChildren(grips);
    spot.hidden=true;
    art.classList.remove('searching');
  }
  stop();
  return {stop,start(next){
    stop();
    item=next;
    steps=gesture(item);
    if(!steps)return;
    ignoreClick=false;
    art.classList.add('searching');
    spot.hidden=false;
    show();
  }};
}
