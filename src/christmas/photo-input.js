import { closeup, fullPhoto, glass, zoomPhoto } from './lockets.js';

// Keep each mount attached to its original slot even when the illustrations
// arrive in a different order, or one of them never loads.
export function mixedPhotos({fields,layout},prints,load,update){
  let next=0;
  const slots=layout.map(id=>id?null:prints[next++]);
  function snapshot(){
    const mounts=fields.mounts?.filter((_,i)=>slots[i]);
    return {fields:mounts?{...fields,mounts}:fields,photos:slots.filter(Boolean)};
  }
  layout.forEach((id,i)=>{
    if(id)load(id).then(photo=>{
      slots[i]=photo;
      update(snapshot());
    },()=>{}); // A missing illustration must not hide the decrypted photos.
  });
  return snapshot();
}

// The seal still opens the letter. Only the glass handles photo gestures.
export function bindPhotos(canvas,art,photos,animated,high,caption){
  let count=photos.length;
  const $=id=>document.getElementById(id);
  const album=$('album'),earlier=$('earlier'),later=$('later');
  const fingers=new Map();
  let selected=-1,view=fullPhoto,start,skip=false,timer=0,down=-1;
  function pick(e,rect){
    const scale=canvas.width/rect.width;
    return art.pick((e.clientX-rect.left)*scale,(e.clientY-rect.top)*canvas.height/rect.height,23*scale);
  }

  function inspect(next){
    view=next;
    art.magnify(view,animated());
    canvas.classList.toggle('panning',view.zoom>1);
  }
  function reset(){
    clearTimeout(timer);
    fingers.clear();
    start=null;
    view=fullPhoto;
    canvas.classList.remove('panning');
  }
  function restoreView(){
    art.view(selected,false);
    if(selected>=0&&view.zoom>1)art.magnify(view);
  }
  function choose(index,animate=animated()){
    reset();
    selected=index;
    art.view(index,animate);
    label();
  }
  function label(){
    const index=selected,focused=index>=0;
    earlier.hidden=later.hidden=!focused||count===1;
    album.textContent=focused?'收起':'看照片';
    album.setAttribute('aria-expanded',focused);
    $('where').textContent=focused?'第 '+(index+1)+' 张，共 '+count+' 张，已放大':'';
    canvas.classList.toggle('inspect',focused);
    canvas.title=focused?'按住或滚动鼠标，看看细节':'';
    caption();
  }
  function step(direction){
    choose(selected<0?(direction===1?0:count-1):(selected+direction+count)%count);
  }

  function point({clientX,clientY},rect=canvas.getBoundingClientRect()){
    const radius=closeup(rect.width,rect.height).size*glass;
    return {x:(clientX-rect.left-rect.width/2)/radius,y:(clientY-rect.top-rect.height/2)/radius};
  }
  function pinch(){
    const [a,b]=fingers.values();
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.max(.03,Math.hypot(b.x-a.x,b.y-a.y))};
  }
  function cancel(){
    clearTimeout(timer);
    if(start?.held)inspect(fullPhoto);
    fingers.clear();
    start=null;
  }
  canvas.classList.add('with-photos');
  canvas.onpointerdown=e=>{
    if(e.button!==0||album.hidden||fingers.size>=2)return;
    if(!fingers.size){
      skip=false;
      start={view,x:e.clientX,y:e.clientY,last:e.clientX,rect:canvas.getBoundingClientRect()};
      down=pick(e,start.rect);
    }
    const pos=point(e,start.rect);
    fingers.set(e.pointerId,pos);
    canvas.setPointerCapture(e.pointerId);
    if(fingers.size===2){
      clearTimeout(timer);
      skip=true;
      start.held=false;
      start.view=view;
      start.pinch=pinch();
      return;
    }
    start.pos=pos;
    if(selected>=0&&view.zoom===1&&Math.hypot(pos.x,pos.y)<=1){
      timer=setTimeout(()=>{
        skip=start.held=true;
        inspect(zoomPhoto(fullPhoto,pos,pos,3.25));
      },340);
    }
  };
  canvas.onpointermove=e=>{
    if(!fingers.has(e.pointerId))return;
    const pos=point(e,start.rect);
    fingers.set(e.pointerId,pos);
    if(start.pinch){
      if(fingers.size===2&&selected>=0){
        const next=pinch();
        inspect(zoomPhoto(start.view,start.pinch,next,next.distance/start.pinch.distance));
      }
      return;
    }
    const moved=Math.hypot(e.clientX-start.x,e.clientY-start.y);
    if(moved>8)clearTimeout(timer);
    if(selected<0&&moved>5){
      const dx=e.clientX-start.last;
      start.last=e.clientX;
      if(dx)art.turn(dx*canvas.width/start.rect.width,animated());
      skip=true;
    }else if(start.held)inspect(zoomPhoto(fullPhoto,pos,pos,3.25));
    else if(start.view.zoom>1&&moved>4){
      skip=true;
      inspect(zoomPhoto(start.view,start.pos,pos,1));
    }
  };
  function tapPhoto(e){
    if(selected>=0){
      if(view.zoom>1)inspect(fullPhoto);
      else choose(-1);
      return true;
    }
    // Resolve a moving locket where the finger first touched the branch.
    const index=down>=0?down:pick(e,canvas.getBoundingClientRect());
    if(index<0)return false;
    choose(index);
    return true;
  }
  canvas.onpointerup=e=>{
    if(!fingers.delete(e.pointerId))return;
    if(fingers.size){
      // Continue panning with the remaining finger, without turning a
      // finished pinch into a swipe, a tap, or a jump to the original view.
      const [pos]=fingers.values(),{rect}=start;
      const radius=closeup(rect.width,rect.height).size*glass;
      const x=rect.left+rect.width/2+pos.x*radius,y=rect.top+rect.height/2+pos.y*radius;
      start={view,rect,pos,x,y,last:x};
      return;
    }
    const dx=e.clientX-start.x,dy=e.clientY-start.y;
    const swipe=selected>=0&&!skip&&start.view.zoom===1&&count>1&&Math.abs(dx)>32&&Math.abs(dx)>Math.abs(dy)*1.25;
    if(Math.hypot(dx,dy)>12)skip=true;
    cancel();
    if(swipe)step(-Math.sign(dx));
    // A pinch can suppress the following touch click in a WebView.
    // Act on release and consume the synthetic click if it follows.
    else if(!skip&&e.pointerType!=='mouse')skip=tapPhoto(e);
  };
  canvas.onlostpointercapture=canvas.onpointercancel=e=>{
    if(fingers.has(e.pointerId)){skip=true;cancel();}
  };
  canvas.addEventListener('wheel',e=>{
    if(selected<0||e.ctrlKey||e.metaKey||fingers.size)return;
    e.preventDefault();
    const pos=point(e);
    const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1);
    inspect(zoomPhoto(view,pos,pos,Math.exp(-delta*.0025)));
  },{passive:false});
  canvas.oncontextmenu=e=>{if(selected>=0)e.preventDefault();};
  const firstPhoto=()=>high?Math.max(0,photos.findIndex(p=>!p.artId)):0;
  album.onclick=()=>choose(selected<0?firstPhoto():-1);
  earlier.onclick=()=>step(-1);
  later.onclick=()=>step(1);
  document.addEventListener('keydown',e=>{
    if(album.hidden||e.altKey||e.metaKey||e.ctrlKey||document.querySelector('dialog[open]'))return;
    if(e.key==='Escape'&&selected!==-1){choose(-1);album.focus();}
    else if(['ArrowRight','ArrowLeft'].includes(e.key)){
      e.preventDefault();
      step(e.key==='ArrowRight'?1:-1);
    }else if(selected>=0&&['+','=','-','0'].includes(e.key)){
      e.preventDefault();
      const origin={x:0,y:0};
      inspect(zoomPhoto(view,origin,origin,e.key==='0'?0:e.key==='-'?.625:1.6));
    }
  });
  return {
    showFirst(){choose(firstPhoto(),false);},
    update(next){
      if(down>=0)down=next.indexOf(photos[down]);
      if(selected>=0)selected=next.indexOf(photos[selected]);
      photos=next;
      count=photos.length;
      restoreView();
      label();
    },
    toggle(opened){
      cancel();
      album.hidden=opened;
      if(selected!==-1)choose(-1);
    },
    settle(){cancel();restoreView();},
    tap(e){
      if(skip){skip=false;return true;}
      return tapPhoto(e);
    },
  };
}
