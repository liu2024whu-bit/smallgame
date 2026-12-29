import {exposures} from './frames.js';
import {preparePrint,expose} from './print.js';
import {atlasPath} from '../gallery/pigment.js';

const artwork=async url=>{
  const image=new Image();
  image.src=url;
  await image.decode();
  return image;
};

export function createReel(trigger,session){
  const popup=document.createElement('dialog');
  popup.id='light-reel';
  popup.setAttribute('aria-labelledby','reel-topic');
  popup.innerHTML=`
    <div class="reel-night" aria-hidden="true"></div>
    <div class="reel-head">
      <button id="reel-back">‹ 返回</button>
      <h2 id="reel-topic"></h2>
      <div class="reel-right"><button id="reel-film" hidden>短片</button><button id="reel-save">存图</button></div>
    </div>
    <section>
      <button id="reel-window" aria-label="放大照片" aria-pressed="false"><canvas></canvas></button>
      <button id="reel-prev" aria-label="上一张">‹</button>
      <button id="reel-next" aria-label="下一张">›</button>
    </section>
    <p id="reel-line" role="status"></p>
    <div class="reel-controls">
      <div id="reel-strip" role="group" aria-label="选一张照片"></div>
      <button id="reel-run" aria-pressed="false">连播</button>
      <button id="reel-add">添照片</button>
    </div>
    <div class="reel-screen" hidden>
      <video playsinline muted controls hidden></video>
      <p id="reel-progress" role="status"></p>
      <div><button id="reel-stop">取消</button><a id="reel-file" hidden>存短片</a></div>
    </div>`;
  document.body.append(popup);
  const $=id=>popup.querySelector('#reel-'+id);
  const surface=popup.querySelector('canvas'),strip=$('strip'),focus=$('window');
  const media=matchMedia('(prefers-reduced-motion:reduce)');
  let data,collection=[],record,atlas,token=0,idx=0,playing=false,large=false,hand,skip;
  let cue=0,time=0,zoom=0,frame=0,last=0,saving=false,ready=false;
  const screen=popup.querySelector('.reel-screen'),player=screen.querySelector('video');
  let job,url;
  const small=()=>focus.clientWidth<510;
  const quiet=()=>media.matches||!data.motion;
  const options=()=>({time:quiet()?2.4:time,age:time-cue,quiet:quiet(),small:small(),atlas,scale:zoom,palette:data.palette});
  function size(){
    if(!popup.open||!record)return;
    const n=Math.max(16,Math.min(1920,Math.round(focus.clientWidth*Math.min(2.5,devicePixelRatio))));
    if(surface.width!==n)surface.width=surface.height=n;
    paint();
  }
  const observer=new ResizeObserver(size);
  function paint(){
    if(!popup.open||!record||document.hidden||!screen.hidden)return;
    expose(surface,record,options());
    if(!frame&&(!quiet()||playing))frame=requestAnimationFrame(tick);
  }
  function tick(ms){
    frame=0;
    if(!popup.open||document.hidden||!record)return;
    const delta=last?ms-last:0;
    if(last&&delta<(small()?31:20)){frame=requestAnimationFrame(tick);return;}
    if(last)time+=Math.min(.15,delta/1000);
    const gap=Number(large)-zoom;
    zoom=quiet()||Math.abs(gap)<.004?Number(large):zoom+gap*(1-Math.exp(-delta/104));
    last=ms;
    if(playing&&time-cue>5.6)show(idx+1);
    else if(!quiet())paint();
    else if(playing)frame=requestAnimationFrame(tick);
  }
  function autoplay(on){
    playing=on&&collection.length>1;
    $('run').textContent=playing?'暂停':'连播';
    $('run').setAttribute('aria-pressed',String(playing));
    if(playing)paint();
  }
  function enlarge(on){
    large=on;
    if(quiet())zoom=Number(on);
    popup.classList.toggle('enlarged',large);
    focus.setAttribute('aria-label',on?'还原照片':'放大照片');
    focus.setAttribute('aria-pressed',String(on));
    if(on)autoplay(false);
    size();
  }
  function show(number,manual=false){
    if(!collection.length)return;
    if(manual)autoplay(false);
    const before=idx;
    idx=(number+collection.length)%collection.length;
    const frame=collection[idx];
    const caption=frame.caption||'第 '+(idx+1)+' 张　共 '+collection.length+' 张';
    $('line').textContent=caption;
    for(const [i,b] of [...strip.children].entries())b.setAttribute('aria-pressed',String(idx===i));
    record=preparePrint(data.id,frame,small(),quiet());
    cue=time;
    if(!quiet()&&surface.animate){
      const side=number<before?-1:1;
      for(const a of surface.getAnimations())a.cancel();
      surface.animate([{opacity:.21,transform:'translateX('+side*3+'%) scale(.97)'},{opacity:1,transform:'none'}],
        {duration:520,easing:'cubic-bezier(.2,.76,.27,1)'});
    }
    size();
  }
  function thumbs(frame,i){
    const button=document.createElement('button'),picture=document.createElement('canvas');
    const {image,x,y,side,caption}=frame;
    picture.width=picture.height=102;
    const c=picture.getContext('2d');
    c.beginPath();c.arc(51,51,51,0,Math.PI*2);c.clip();
    c.drawImage(image,x,y,side,side,0,0,102,102);
    button.append(picture);
    button.setAttribute('aria-label',caption||'第 '+(i+1)+' 张');
    button.onclick=()=>show(i,true);
    return button;
  }
  function stopFilm(){
    job?.abort();job=null;
    if(url){
      player.pause();player.removeAttribute('src');player.load();
      $('file').removeAttribute('href');URL.revokeObjectURL(url);url=null;
    }
    screen.hidden=true;
    for(const sibling of popup.children)sibling.inert=false;
    if(popup.open){
      last=0;paint();$('film').focus({preventScroll:true});
    }
  }
  $('stop').onclick=stopFilm;
  $('film').onclick=async()=>{
    if(!ready||saving||!data.film||job)return;
    autoplay(false);
    const run=job=new AbortController();
    cancelAnimationFrame(frame);frame=0;
    for(const sibling of popup.children)sibling.inert=sibling!==screen;
    screen.hidden=false;
    player.hidden=$('file').hidden=true;
    $('stop').textContent='取消';$('stop').focus({preventScroll:true});
    $('progress').textContent='正在准备照片…';
    try{
      const result=await data.film(data,collection,atlas,run.signal,f=>{
        if(run===job)$('progress').textContent='正在制作短片　'+Math.round(100*f)+'%';
      });
      if(run!==job)return;
      url=URL.createObjectURL(result.blob);
      player.src=$('file').href=url;
      $('file').download=data.name+'·留影.'+result.extension;
      player.hidden=$('file').hidden=false;
      $('progress').textContent=(data.edge*9/16)+' × '+data.edge+'　'+result.extension.toUpperCase()+'　无声';
      player.play().catch(()=>{});
    }catch{
      if(run===job)$('progress').textContent=data.edge>1920?'这个尺寸没录好，在画质里换成 1920 试试。':'这个浏览器没能录好，照片还在。';
    }finally{
      if(run===job){job=null;$('stop').textContent='返回相册';}
    }
  };
  function release(){
    stopFilm();
    token++;
    cancelAnimationFrame(frame);
    observer.disconnect();
    frame=last=0;record=hand=null;
    surface.width=surface.height=1;
    strip.replaceChildren();collection=[];
    data?.pause?.(false);
    data=null;
  }
  function close(){
    if(!popup.open)return;
    popup.close();
    release();
  }
  async function open(){
    if(popup.open)return;
    const serial=++token;
    data=session();
    data.pause?.(true);
    time=cue=zoom=idx=0;
    ready=saving=skip=false;
    $('save').textContent='存图';$('film').disabled=false;
    $('save').disabled=focus.disabled=true;
    $('prev').hidden=$('next').hidden=$('run').hidden=true;
    $('add').hidden=!data.add;
    $('add').textContent=data.photos.length?'换照片':'添照片';
    $('topic').textContent=data.name;
    $('line').textContent='正在洗照片…';
    $('save').hidden=!data.save;
    $('film').hidden=true;
    popup.showModal();
    enlarge(false);
    $('back').focus({preventScroll:true});
    observer.observe(focus);
    if(!atlas)artwork(atlasPath).then(image=>{atlas=image;if(serial===token)paint();}).catch(()=>{});
    try{
      const image=data.photos.length?null:data.image||await artwork(data.url);
      if(serial!==token)return;
      collection=exposures(data.id,image,data.photos);
      if(!collection.length)throw Error();
      strip.replaceChildren(...collection.map(thumbs));
      $('prev').hidden=$('next').hidden=$('run').hidden=strip.hidden=collection.length<2;
      $('save').disabled=focus.disabled=false;
      $('film').hidden=!data.film;
      ready=true;
      show(0);
      autoplay(!quiet());
    }catch{
      if(serial===token)$('line').textContent='这张照片还没洗好，稍后再来看看。';
    }
  }
  $('back').onclick=close;
  $('add').onclick=()=>{
    const edit=data.add;
    close();edit?.();
  };
  $('run').onclick=()=>{
    if(!playing&&large)enlarge(false);
    if(!playing)cue=time-(quiet()?0:1.6);
    autoplay(!playing);
  };
  $('save').onclick=async()=>{
    if(!ready||saving)return;
    const serial=token,btn=$('save');
    saving=btn.disabled=$('film').disabled=true;autoplay(false);
    btn.textContent='保存中…';
    const picture=document.createElement('canvas');
    try{
      picture.width=picture.height=data.edge;
      expose(picture,record,{...options(),age:3,small:false,scale:0});
      await data.save(picture,data.name+'·留影'+(idx+1),()=>serial===token);
    }catch{
      if(serial===token)$('line').textContent='没有存好，可以换小一点的尺寸再试。';
    }finally{
      picture.width=picture.height=1;
      if(serial===token){btn.textContent='存图';saving=btn.disabled=$('film').disabled=false;}
    }
  };
  $('prev').onclick=()=>show(idx-1,true);
  $('next').onclick=()=>show(idx+1,true);
  focus.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||!ready)return;
    hand={x:e.clientX,y:e.clientY,id:e.pointerId};skip=false;
    focus.setPointerCapture(e.pointerId);
  };
  focus.onpointerup=e=>{
    if(hand?.id!==e.pointerId)return;
    const dx=e.clientX-hand.x,dy=e.clientY-hand.y;
    skip=Math.hypot(dx,dy)>14;
    if(Math.abs(dx)>Math.max(32,Math.abs(dy))&&collection.length>1)show(idx+(dx<0?1:-1),true);
    hand=null;
  };
  focus.onlostpointercapture=()=>{hand=null;};
  focus.onclick=e=>{if(ready&&(!e.detail||!skip))enlarge(!large);skip=false;};
  popup.onkeydown=e=>{
    if(!screen.hidden||e.altKey||e.metaKey||e.ctrlKey||!ready||collection.length<2)return;
    if(['ArrowRight','ArrowLeft'].includes(e.key)){
      e.preventDefault();e.stopPropagation();show(idx+(e.key==='ArrowLeft'?-1:1),true);
    }
  };
  popup.oncancel=e=>{e.preventDefault();if(!screen.hidden)stopFilm();else if(large)enlarge(false);else close();};
  popup.onclose=()=>{if(!popup.open&&data)release();};
  const resume=()=>{
    last=0;
    if(!popup.open||!ready)return;
    if(document.hidden&&job)stopFilm();
    if(quiet()){zoom=Number(large);autoplay(false);}
    else if(!record.dots.length)record=preparePrint(data.id,collection[idx],small(),false);
    paint();
  };
  document.addEventListener('visibilitychange',resume);
  media.addEventListener('change',resume);
  window.addEventListener('hashchange',close);
  if(trigger)trigger.onclick=open;
  return {open,close};
}
