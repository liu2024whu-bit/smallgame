import { printOptions,encodePrint } from './print.js';
import { foldLetter } from './night-letter.js';
import { SCENES } from './looks.js';
import { keepNextTap } from './touch.js';
import { createPen } from './hand-light.js';
import { createChimes } from './sound.js';
import { cardArt, readPhoto } from './card-art.js';
import { MOVIE_MS, recordMovie, supportsMovie } from './movie.js';

const wishes=[
  '今年的第一场雪，\n想和你一起看。',
  '树上有一颗星星，\n是特意给你留的。',
  '愿你每次推门回家，\n屋里都亮着一盏灯。',
  '下次见面，\n请你喝热可可。',
  '圣诞快乐。\n明年也一起挂彩灯吧。',
];

export function createPostcard(dialog,pauseScene){
  const $=id=>dialog.querySelector('#'+id);
  const canvas=$('card-preview'),message=$('post-message'),link=$('file-link');
  const quality=printOptions($('card-quality'));
  const movie=supportsMovie();
  const bells=createChimes();
  const photos=[];
  let session,art,job,drag,frame,last,autoplay,started;
  let vertical=matchMedia('(orientation:portrait)').matches;
  let wishIndex=0;
  $('wish').value=wishes[0];
  $('film-card').hidden=!movie;
  function status(){
    message.textContent='轻点来信，树灯就会写出你的祝福。';
    $('card-quality').title=(vertical?'竖版 ':'横版 ')+dimensions()+' 像素';
    $('save-card').title='保存 PNG · '+dimensions();
    $('film-card').title='约 10 秒 · 1080p';
  }
  function lock(busy,filming=false){
    $('card-fields').disabled=busy;
    $('card-quality').disabled=$('save-letter').disabled=busy;
    $('save-letter').parentElement.hidden=filming;
    $('play-card').disabled=$('save-card').disabled=$('film-card').disabled=busy;
    $('play-card').hidden=filming;
    $('save-card').hidden=filming;
    $('film-card').hidden=filming||!movie;
    $('cancel-film').hidden=!filming;
    if(busy)drag=null;
  }
  function clearFile(){
    if(!link.href)return;
    const url=link.href;
    link.removeAttribute('href');
    link.hidden=true;
    // Give mobile download managers a moment to consume the URL.
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  function download(blob,ext){
    if(!blob?.size)throw Error('没有存好，稍后再试一次吧。');
    clearFile();
    link.href=URL.createObjectURL(blob);
    link.download='雪夜来信.'+ext;
    link.hidden=false;
    message.textContent=ext==='png'?'贺卡已存好 · '+dimensions():ext==='html'?'来信存好了，用浏览器打开就能拆信。':'短片已录好 · '+ext.toUpperCase();
    link.click();
  }
  function fields(){
    const wish=$('wish').value.trim();
    const lines=wish.split(/\n+/).filter(line=>line.trim());
    return {
      recipient:$('recipient').value.trim(),
      signature:$('signature').value.trim(),
      wish:lines.length>4?lines.join(' '):wish,
    };
  }
  const field=$('spark-text'),placeholder=field.placeholder;
  let drawing=null;
  const lampText=()=>drawing||(field.value.trim()||placeholder);
  function selectDrawing(value){
    drawing=value;
    field.placeholder=drawing?'手绘星光':placeholder;
    $('spark-pen').textContent=drawing?'续画':'手绘';
  }
  const pad=document.getElementById('ink-pad');
  const pen=createPen(pad,strokes=>{
    field.value='';
    selectDrawing(strokes);
    illuminate(true,autoplay);
    clearFile();status();
  });
  $('spark-pen').onclick=()=>{
    pen(drawing);
    cancelAnimationFrame(frame);
    frame=0;
  };
  pad.addEventListener('close',()=>{
    last=0;
    if(!pad.open&&session&&autoplay&&!frame)frame=requestAnimationFrame(tick);
  });
  let lit=false;
  function illuminate(value,animate=false){
    lit=value;
    $('spark-toggle').setAttribute('aria-pressed',lit);
    $('spark-toggle').textContent=lit?'看树':'点亮';
    art.inscription(lampText(),lit,animate);
  }
  $('spark-toggle').onclick=()=>{
    illuminate(!lit,autoplay);
    clearFile();
    status();
  };
  function write(){
    clearFile();
    if(lit)art.inscription(lampText(),true);
    art?.write(fields(),photos);
    status();
  }
  function orient(portrait){
    vertical=portrait;
    $('vertical').setAttribute('aria-pressed',portrait);
    $('horizontal').setAttribute('aria-pressed',!portrait);
    art.layout(portrait);
    write();
  }
  function thumbnails(){
    $('lockets').replaceChildren();
    photos.forEach(({photo},i)=>{
      const remove=document.createElement('button');
      remove.ariaLabel=remove.title='取下第'+(i+1)+'张照片';
      remove.append(photo);
      remove.onclick=()=>{photos.splice(i,1);thumbnails();write();};
      $('lockets').append(remove);
    });
    $('add-photo').disabled=photos.length===3;
    canvas.classList.toggle('adjust',photos.length>0);
    $('privacy').textContent=photos.length?'点树上的照片放大，拖动取景。点小图取下。草稿只留在本页。':'最多三张。草稿只在本页，刷新就会清空。';
  }
  $('photo-files').onchange=async event=>{
    const files=Array.from(event.target.files);
    event.target.value='';
    if(!files.length)return;
    const active=session;
    lock(true);
    const limit=3-photos.length;
    let issue=files.length>limit?'树上最多挂三张照片。':'';
    message.textContent='正在装裱照片…';
    for(const file of files.slice(0,limit)){
      try {
        const photo=await readPhoto(file);
        if(active!==session)return;
        photos.push(photo);
      }catch(error){
        issue=error.name==='Error'?error.message:'没能读出这张照片，换一张试试？';
      }
      if(active!==session)return;
    }
    if(lit)illuminate(false);
    thumbnails();write();lock(false);
    if(issue)message.textContent=issue;
  };
  canvas.onpointerdown=e=>{
    if(!art||drag||$('card-fields').disabled||e.button!==0)return;
    const rect=canvas.getBoundingClientRect();
    const ratio=canvas.width/rect.width;
    const grip=art.grab((e.clientX-rect.left)*ratio,(e.clientY-rect.top)*ratio);
    if(!grip)return;
    drag={grip,moved:false,id:e.pointerId,x:e.clientX,y:e.clientY,ratio};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return;
    if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4)return;
    drag.moved=true;
    clearFile();status();
    drag.grip.move((e.clientX-drag.x)*drag.ratio,(e.clientY-drag.y)*drag.ratio);
  };
  canvas.onpointerup=e=>{
    if(e.pointerId===drag?.id&&!drag.moved)drag.grip.tap();
  };
  canvas.onlostpointercapture=()=>{drag=null;};
  keepNextTap(canvas,()=>drag?.moved);

  $('add-photo').onclick=()=>$('photo-files').click();
  $('vertical').onclick=()=>orient(true);
  $('horizontal').onclick=()=>orient(false);
  $('suggest').onclick=()=>{
    $('wish').value=wishes[++wishIndex%wishes.length];
    write();
  };
  $('card-reset').onclick=()=>{
    $('recipient').value=$('signature').value=$('spark-text').value=$('wish').value='';
    selectDrawing(null);
    photos.length=0;
    if(lit)illuminate(false);
    thumbnails();write();
  };
  for(const id of ['wish','recipient','signature'])$(id).oninput=write;
  field.oninput=()=>{selectDrawing(null);write();};
  function dimensions(){
    const edge=quality(),short=edge*9/16;
    return vertical?short+' × '+edge:edge+' × '+short;
  }
  $('card-quality').addEventListener('change',()=>{clearFile();status();});
  $('with-chimes').onchange=()=>{clearFile();status();};
  $('save-card').onclick=()=>print(false);
  $('save-letter').onclick=()=>print(true);
  async function print(letter){
    const active=session,edge=quality(),copy=fields(),bells=$('with-chimes').checked;
    clearFile();
    lock(true);
    cancelAnimationFrame(frame);
    frame=0;
    message.textContent=letter?'正在把祝福藏进灯里…':'正在冲印 '+dimensions()+' 的贺卡…';
    try {
      art.collapse();
      if(letter){
        const settings={...art.letterLights(lampText()),vertical,bells,moving:autoplay};
        const first=await encodePrint(art.print(edge,{...copy,wish:'',signature:''},false),'image/jpeg');
        if(active!==session)return;
        const inside=await encodePrint(art.print(edge,copy,true),'image/jpeg');
        if(active!==session)return;
        const file=await foldLetter(first,inside,settings);
        if(active===session)download(file,'html');
      }else{
        const image=await encodePrint(art.print(edge,copy));
        if(active===session)download(image,'png');
      }
    }catch{
      if(active===session)message.textContent=edge===1920?'没能存好，草稿还在。':'没存下来，试试换小一档画质。';
    }finally{
      if(active===session){
        lock(false);
        last=0;
        if(autoplay&&!frame)frame=requestAnimationFrame(tick);
      }
    }
  }
  function tick(now){
    frame=0;
    if(!art || (job ? !started : !autoplay))return;
    if(!last||now-last>=32){
      art.paint(last?Math.min(.12,(now-last)/1000):0,job?Math.max(0,now-started)/1000:-1);
      last=now;
    }
    frame=requestAnimationFrame(tick);
  }
  $('play-card').onclick=()=>play(true);
  $('film-card').onclick=()=>play(false);
  async function play(preview){
    const active=session;
    clearFile();lock(true,true);
    job=new AbortController();
    const {signal}=job;
    $('cancel-film').textContent=preview?'结束试看':'取消录制';
    const onProgress=f=>{message.textContent='正在做短片，离开这页会中断。 '+Math.round(f*100)+'%';};
    const start=()=>{
      art.paint(0,0);
      last=started=performance.now();
      if(!frame)frame=requestAnimationFrame(tick);
    };
    try {
      art.inscription(lampText());
      started=0;
      if(preview){
        start();
        if($('with-chimes').checked&&bells.setEnabled(true))bells.celebrate();
        message.textContent='从第一盏小灯，到最后那句祝福。';
        await new Promise(resolve=>{
          const timeout=setTimeout(resolve,MOVIE_MS);
          signal.addEventListener('abort',()=>{clearTimeout(timeout);resolve();},{once:true});
        });
        if(active===session)status();
        return;
      }
      onProgress(0);
      const result=await recordMovie({canvas,onProgress,signal,start,draw:art.paint,sound:$('with-chimes').checked});
      if(active===session)download(result.blob,result.extension);
    } catch(error){
      if(active!==session)return;
      message.textContent=error.name==='AbortError'?'录制停了，贺卡还在。':
        error.name==='Error'?error.message:'短片没录好，试试关掉铃声，或存成图片。';
    } finally {
      if(active===session){
        bells.stop();job=null;lock(false);
        art.inscription(lampText(),lit);
        last=0;
        if(autoplay&&!frame)frame=requestAnimationFrame(tick);
      }
    }
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)job?.abort();});
  $('cancel-film').onclick=()=>job?.abort();
  $('card-close').onclick=()=>dialog.close();
  dialog.onclose=()=>{
    bells.stop();
    session=null;drag=null;
    job?.abort();job=null;
    cancelAnimationFrame(frame);
    frame=0;
    clearFile();
    art?.dispose();art=null;
    canvas.width=canvas.height=1;
    pauseScene(false);
  };
  return {
    async open(look,angle,moving,sound){
      const active=session={};
      $('with-chimes').checked=sound;
      canvas.hidden=true;
      lock(true);
      message.textContent='正在铺开雪景…';
      const paper=new URL(SCENES[look.scene],document.baseURI);
      canvas.parentElement.style.setProperty('--land','url("'+paper.href+'")');
      dialog.showModal();
      pauseScene(true);
      try {
        const painter=await cardArt(canvas,look,angle);
        if(active!==session){painter.dispose();return;}
        art=painter;
        if(lit)illuminate(false);
        thumbnails();
        orient(vertical);
        canvas.hidden=false;
        lock(false);
        autoplay=moving;last=0;
        tick(performance.now());
      } catch {
        if(active===session)message.textContent='雪景没能载入，稍后再打开试试。';
      }
    },
  };
}
