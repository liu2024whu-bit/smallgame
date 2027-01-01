import { keepNextTap } from './touch.js';

// Keep the broad drag surface. Only a tap on the actual tree opens a puzzle.

export function bindTree(button,tree,actions){
  let press=null,tap=null;
  function end(cancelled){
    if(!press)return;
    const id=press.id;
    const mount=press.grip?.end(cancelled);
    if(mount)actions.place(press.photo,mount);
    tree.release(cancelled);
    press=null;
    if(button.hasPointerCapture(id))button.releasePointerCapture(id);
  }
  function cancel(){
    tap=null;
    end(true);
  }
  button.onpointerdown=e=>{
    if(press||!e.isPrimary||e.button!==0)return;
    tap=null;
    press={id:e.pointerId,x:e.clientX,y:e.clientY,touch:e.pointerType==='touch',axis:null,rang:false,last:e.clientX};
    press.photo=tree.photoAt(press.x,press.y,press.touch?23:15);
    if(press.photo>=0)press.grip=tree.gripPhoto(press.photo);
    button.setPointerCapture(e.pointerId);
    tree.grab(e.clientX);
  };
  function track(e){
    const dx=e.clientX-press.x,dy=e.clientY-press.y;
    if(!press.axis&&Math.hypot(dx,dy)>(press.touch?9:5)){
      press.axis=press.grip?'photo':Math.abs(dy)>Math.abs(dx)*1.35?'vertical':'turn';
    }
    if(press.axis==='photo')press.grip.move(dx,dy);
    if(press.axis!=='turn')return;
    if(press.last!==e.clientX){
      tree.slide(e.clientX,e.clientY);
      press.last=e.clientX;
    }
    if(Math.abs(dx)>28&&!press.rang){
      press.rang=true;
      actions.chime(dx);
    }
  }
  button.onpointermove=e=>{
    if(press?.id===e.pointerId)track(e);
    if(!press&&e.pointerType==='mouse'){
      const inside=tree.contains(e.clientX,e.clientY,false);
      button.classList.toggle('over-sky',!inside);
      if(inside)tree.brush(e.clientX,e.clientY);
    }
  };
  button.onpointerup=e=>{
    if(press?.id!==e.pointerId)return;
    track(e);
    if(!press.axis)tap=press;
    end(press.axis==='vertical');
  };
  button.onpointercancel=button.onlostpointercapture=e=>{
    if(press?.id===e.pointerId)cancel();
  };
  window.addEventListener('blur',cancel);
  window.addEventListener('resize',cancel);
  document.addEventListener('pointerdown',e=>{
    if(press&&e.pointerId!==press.id)cancel();
  },true);
  function activate(pointer){
    tap=null;
    if(pointer?.photo>=0){actions.photo(pointer.photo);return;}
    if(!actions.editing&&(!pointer||tree.contains(pointer.x,pointer.y,pointer.touch))){
      actions.open();
    }else if(pointer){
      actions.burst(pointer.x,pointer.y);
    }else{
      const rect=button.getBoundingClientRect();
      actions.burst(rect.x+rect.width*.82,rect.y+rect.height*.27);
    }
  }
  keepNextTap(button,()=>press?.axis);
  button.onclick=e=>{
    if(!e.detail)activate(null);
    else if(tap&&(!(e.pointerId>0)||e.pointerId===tap.id))activate(tap);
  };
  button.onkeydown=e=>{
    if(e.key==='Home'){
      e.preventDefault();tree.revolve(true);
    }else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();
      tree.turn(e.key==='ArrowRight'?-Math.PI/8:Math.PI/8);
    }
  };
}
