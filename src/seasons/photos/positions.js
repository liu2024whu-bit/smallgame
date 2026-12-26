import {movePhoto} from './layout.js';

// These transparent buttons follow the very same print coordinates as the
// canvas. Keep a button alive through redraws so it retains pointer capture.
export function photoPositions($,select,open,change){
  const holder=$('portraits'),sheet=$('print-sheet');
  let layout,card,drag,skip;
  function bind(index){
    const button=document.createElement('button');
    button.type='button';
    button.onpointerdown=e=>{
      if(drag||e.button!==0)return;
      skip=false;
      if(!card)return;
      select(index);
      const bounds=sheet.getBoundingClientRect();
      drag={id:e.pointerId,layout,index,x:e.clientX,y:e.clientY,sx:layout.width/bounds.width,
        sy:layout.height/bounds.height,mounts:card.mounts};
      button.setPointerCapture(e.pointerId);
    };
    button.onpointermove=e=>{
      if(e.pointerId!==drag?.id)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!skip&&Math.hypot(dx,dy)<5)return;
      skip=true;
      const {x,y,mount}=drag.layout.pictures[index];
      change(movePhoto(drag.layout,index,x+dx*drag.sx,y+dy*drag.sy,mount[2]));
    };
    button.onpointerup=e=>{
      if(e.pointerId!==drag?.id)return;
      button.onpointermove(e);
      drag=null;
    };
    button.onlostpointercapture=button.onpointercancel=e=>{
      if(e.pointerId!==drag?.id)return;
      if(skip)change(drag.mounts);
      drag=null;
    };
    button.onclick=e=>{
      if(!skip||!e.detail)open(index);
      skip=false;
    };
    button.onkeydown=e=>{
      if(!card||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
      e.preventDefault();select(index);
      const step=e.shiftKey?24:8;
      const {x,y,mount}=layout.pictures[index];
      const dx=e.key==='ArrowLeft'?-step:e.key==='ArrowRight'?step:0;
      const dy=e.key==='ArrowUp'?-step:e.key==='ArrowDown'?step:0;
      change(movePhoto(layout,index,x+dx,y+dy,mount[2]));
    };
    holder.append(button);
    return button;
  }
  return (next,draft)=>{
    if(card!==draft||next?.pictures.length!==layout?.pictures.length){drag=null;skip=false;}
    layout=next;card=draft;
    const count=layout?.pictures.length||0;
    while(holder.childElementCount>count)holder.lastElementChild.remove();
    layout?.pictures.forEach(({x,y,radius},i)=>{
      const btn=holder.children[i]||bind(i);
      btn.style.cssText='left:'+x/layout.width*100+'%;top:'+y/layout.height*100+'%;width:'+(2*radius+12)/layout.width*100+'%';
      btn.ariaLabel='第 '+(i+1)+' 张照片，'+(draft?'点击取景，拖动或用方向键移动':'点击放大');
    });
  };
}
