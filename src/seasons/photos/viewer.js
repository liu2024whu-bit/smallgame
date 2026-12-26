import {cropPhoto,fullPhoto,glass,photoSpan,zoomPhoto} from '../../christmas/lockets.js';
import {visibleCrop} from './layout.js';

const center={x:0,y:0};
const zoomOf=({photo,side})=>Math.min(photo.width,photo.height)/side;
const onPhoto=({x,y})=>({x:x*glass/photoSpan,y:y*glass/photoSpan});

export function photoViewer($,save,remove){
  const panel=$('photo-view'),crop=$('crop'),scale=$('scale'),pen=crop.getContext('2d');
  const controls=document.createElement('div');
  controls.id='photo-navigation';
  controls.innerHTML=`
    <div>
      <button type="button" aria-label="上一张照片">‹</button>
      <button type="button" aria-label="缩小照片">−</button>
      <button type="button" aria-label="回到全图">回到全图</button>
      <button type="button" aria-label="放大照片">＋</button>
      <button type="button" aria-label="下一张照片">›</button>
    </div>
    <small>双指或滚轮放大，拖动看细节。</small>`;
  panel.append(controls);
  const [prev,less,reset,more,next]=controls.querySelectorAll('button');
  const title=$('photo-title'),fingers=new Map();
  title.setAttribute('aria-live','polite');
  crop.setAttribute('role','img');
  $('crop-controls').querySelector('p').textContent='拖动取景，双指或滚轮调大小。只寄出圆圈里的部分。';
  let working,index,list,edit,view,start,swipe;
  function paint(){
    const {x,y,side}=visibleCrop(working,view);
    pen.clearRect(0,0,crop.width,crop.height);
    pen.drawImage(working.photo,x,y,side,side,0,0,crop.width,crop.height);
    if(edit)scale.value=Math.round(zoomOf(working)*100);
    else{
      less.disabled=reset.disabled=view.zoom===1;
      more.disabled=view.zoom===5;
      crop.classList.toggle('panning',view.zoom>1);
      crop.ariaLabel='第 '+(index+1)+' 张照片，放大到 '+Math.round(view.zoom*100)+'%';
      reset.textContent=view.zoom===1?'全图':Math.round(view.zoom*100)+'% · 全图';
    }
  }
  function open(photos,slot,editing,source=photos[slot]){
    if(!source)return;
    fingers.clear();
    list=photos;index=slot;edit=editing;view=fullPhoto;
    working={...source};
    title.textContent=edit?'照片取景':'第 '+(index+1)+' 张 · 共 '+list.length+' 张';
    $('crop-controls').hidden=!edit;
    $('discard').hidden=index<0;
    controls.hidden=edit;
    next.hidden=prev.hidden=list.length<2;
    panel.classList.toggle('inspect',!edit);
    crop.ariaLabel='拖动照片调整取景';
    paint();
    if(!panel.open)panel.showModal();
  }
  panel.onclose=()=>{
    if(panel.open)return;
    list=working=start=null;fingers.clear();
    pen.clearRect(0,0,crop.width,crop.height);
  };
  $('discard').onclick=()=>{if(index>=0&&edit){panel.close();remove(index);}};
  $('attach').onclick=()=>{if(working&&edit){panel.close();save(index,working);}};
  function step(direction){
    open(list,(index+direction+list.length)%list.length,false);
  }
  function zoom(factor,pos=center){
    if(!working)return;
    if(edit)Object.assign(working,cropPhoto(working,onPhoto(pos),onPhoto(pos),zoomOf(working)*factor));
    else view=zoomPhoto(view,pos,pos,factor);
    paint();
  }
  prev.onclick=()=>step(-1);next.onclick=()=>step(1);
  less.onclick=()=>zoom(.625);more.onclick=()=>zoom(1.6);reset.onclick=()=>zoom(0);
  panel.onkeydown=e=>{
    if(edit||e.metaKey||e.ctrlKey||e.altKey)return;
    if(['ArrowRight','ArrowLeft'].includes(e.key)&&list.length>1)step(e.key==='ArrowRight'?1:-1);
    else if(['+','=','-','0'].includes(e.key))zoom(e.key==='0'?0:e.key==='-'?.625:1.6);
    else return;
    e.preventDefault();
  };
  scale.oninput=()=>{
    if(!edit||!working)return;
    fingers.clear();
    Object.assign(working,cropPhoto(working,center,center,scale.value/100));
    paint();
  };
  function point(e){
    const r=crop.getBoundingClientRect();
    return {x:2*(e.clientX-r.left)/r.width-1,y:2*(e.clientY-r.top)/r.height-1};
  }
  function midpoint(){
    const [a,b]=fingers.values();
    return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(.025,Math.hypot(a.x-b.x,a.y-b.y))}:{...a,d:1};
  }
  function rebase(){
    start={from:midpoint(),source:{...working},view};
  }
  crop.onpointerdown=e=>{
    if(e.button!==0||fingers.size>=2||!working)return;
    fingers.set(e.pointerId,point(e));
    crop.setPointerCapture(e.pointerId);
    swipe=!edit&&view.zoom===1&&list.length>1&&fingers.size===1;
    rebase();
  };
  crop.onpointermove=e=>{
    if(!fingers.has(e.pointerId))return;
    fingers.set(e.pointerId,point(e));
    const {from,source}=start,to=midpoint(),factor=to.d/from.d;
    if(edit)Object.assign(working,cropPhoto(source,onPhoto(from),onPhoto(to),zoomOf(source)*factor));
    else view=zoomPhoto(start.view,from,to,factor);
    paint();
  };
  crop.onpointerup=e=>{
    if(!fingers.delete(e.pointerId))return;
    if(fingers.size){rebase();return;}
    if(!swipe)return;
    const p=point(e),dx=p.x-start.from.x,dy=p.y-start.from.y;
    if(Math.abs(dx)*crop.clientWidth>68&&Math.abs(dx)>Math.abs(dy)*1.25)step(-Math.sign(dx));
  };
  crop.onpointercancel=crop.onlostpointercapture=e=>{
    if(fingers.has(e.pointerId))fingers.clear();
  };
  crop.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey||!working||fingers.size)return;
    e.preventDefault();
    const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?crop.clientHeight:1);
    zoom(Math.exp(-dy*.0025),point(e));
  },{passive:false});
  return open;
}
