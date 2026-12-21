import { printOptions,encodePrint } from './print.js';
import { foldLetter } from './night-letter.js';
import { SCENES } from './looks.js';
import { keepNextTap } from './touch.js';
import { createPen } from './hand-light.js';
import { createChimes } from './sound.js';
import { cardArt, readPhoto, albumPhotos } from './card-art.js';
import { createMail } from './mail.js';
import { HEADINGS,SIGNS,lightSign } from './stationery.js';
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
  let look,album=0,miniatures=[],sign=0,pattern=null,tint=0;
  const mounts=()=>album?miniatures:photos;
  let session,art,job,drag,frame,last,autoplay,started;
  let vertical=matchMedia('(orientation:portrait)').matches;
  let wishIndex=0;
  $('wish').value=wishes[0];
  $('film-card').hidden=!movie;
  function status(){
    message.textContent='图片、离线信和短片 · '+dimensions();
    $('card-quality').title=(vertical?'竖版 ':'横版 ')+dimensions()+' 像素';
    $('save-card').title='保存 PNG · '+dimensions();
    $('film-card').title='约 10 秒 · '+dimensions();
  }
  function lock(busy,filming=false){
    $('card-fields').disabled=busy;
    $('card-quality').disabled=$('share-letter').disabled=busy;
    $('share-letter').parentElement.hidden=filming;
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
    message.textContent=ext==='png'?'贺卡已存好 · '+dimensions():ext==='html'?'来信存好了，用浏览器打开就能拆信。':'短片已录好 · '+dimensions()+' · '+ext.toUpperCase();
    link.click();
  }
  function fields(){
    const wish=$('wish').value.trim();
    const lines=wish.split(/\n+/).filter(line=>line.trim());
    return {
      recipient:$('recipient').value.trim(),
      signature:$('signature').value.trim(),
      cover:$('invitation').value.trim(),
      heading:Number($('inscription').value),face:Number($('script-kind').value),tint,
      tune:Number($('tune').value),
      wish:lines.length>4?lines.join(' '):wish,
    };
  }
  const field=$('spark-text'),placeholder=field.placeholder;
  let drawing=null,customLamp='';
  const lampText=()=>pattern||drawing||field.value.trim()||placeholder;
  function selectDrawing(value){
    drawing=value;
    field.placeholder=drawing?'手绘星光':placeholder;
    $('spark-pen').textContent=drawing?'续画':'手绘';
  }
  const pad=document.getElementById('ink-pad');
  const pen=createPen(pad,strokes=>{
    field.value='';
    selectDrawing(strokes);
    setSign(0);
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
    if(lit)art.inscription(lampText(),true,autoplay);
    art?.write(fields(),mounts());
    status();
  }
  function orient(portrait){
    vertical=portrait;
    $('vertical').setAttribute('aria-pressed',portrait);
    $('horizontal').setAttribute('aria-pressed',!portrait);
    art.layout(portrait);
    write();
  }
  function showCrop(index){
    const target=album?null:photos[index];
    $('crop-control').hidden=!target;
    $('unhook').onclick=target?()=>{
      if(photos[index]!==target)return;
      photos.splice(index,1);thumbnails();write();
    }:null;
    if(target)$('crop-zoom').value=Math.round(100*Math.min(target.photo.width,target.photo.height)/target.side);
    [...$('lockets').children].forEach((node,i)=>node.classList.toggle('active',index===i));
  }
  function updateCrop(i){
    const {photo,x,y,side}=photos[i];
    const thumb=$('lockets').children[i].firstElementChild;
    const ctx=thumb.getContext('2d');
    ctx.clearRect(0,0,96,96);
    ctx.drawImage(photo,x,y,side,side,0,0,96,96);
  }
  $('crop-zoom').oninput=e=>{
    art.zoom(Number(e.target.value)/100);clearFile();status();
    photos.forEach((_,i)=>updateCrop(i));
  };
  $('crop-done').onclick=()=>art.done();
  function thumbnails(){
    $('lockets').replaceChildren();
    photos.forEach((_,i)=>{
      const choose=document.createElement('button');
      choose.ariaLabel=choose.title='调整第'+(i+1)+'张照片';
      const thumb=document.createElement('canvas');
      thumb.width=thumb.height=96;
      choose.append(thumb);
      choose.onclick=()=>{
        if(lit)illuminate(false);
        art.focusPhoto(i);
        $('crop-control').scrollIntoView({block:'nearest'});
      };
      $('lockets').append(choose);
      updateCrop(i);
    });
    $('add-photo').disabled=photos.length===3;
    $('lockets').hidden=!!album;
    canvas.classList.toggle('adjust',mounts().length>0);
    $('miniatures').options[0].textContent=photos.length?'我的照片':'不挂';
    $('sample-note').textContent=album?'点画片可以凑近看，分享时也会一起寄出。':'选一幅灯画，就能看见拆信时的样子。';
    $('privacy').textContent=album?'画片可在「封面与灯画」里换下。':photos.length?'点小相框，可以调取景，也可以取下照片。':'最多三张，刷新后草稿会清空。';
  }
  $('photo-files').onchange=async event=>{
    const files=Array.from(event.target.files);
    event.target.value='';
    if(!files.length)return;
    const active=session,original=photos.length;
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
    if(original!==photos.length){
      album=0;miniatures=[];$('miniatures').value='0';
      if(lit)illuminate(false);
    }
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
    if(album)return;
    drag.moved=true;
    clearFile();status();
    drag.grip.move((e.clientX-drag.x)*drag.ratio,(e.clientY-drag.y)*drag.ratio);
    updateCrop(drag.grip.index);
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
    customLamp='';
    setSign(0);setTint(0);
    album=0;miniatures=[];
    $('tune').value=$('miniatures').value=$('inscription').value=$('script-kind').value='0';
    $('invitation').value='';
    $('recipient').placeholder=HEADINGS[0][0];
    photos.length=0;
    if(lit)illuminate(false);
    thumbnails();write();
  };
  for(const id of ['wish','recipient','signature','invitation'])$(id).oninput=write;
  field.oninput=()=>{selectDrawing(null);setSign(0);write();};
  function page(style){
    $('post-words').hidden=style;
    $('post-style').hidden=!style;
    $('edit-words').setAttribute('aria-pressed',!style);
    $('edit-style').setAttribute('aria-pressed',style);
    $('card-fields').scrollTop=0;
  }
  $('edit-words').onclick=()=>page(false);
  $('edit-style').onclick=()=>page(true);
  HEADINGS.forEach(([text],id)=>$('inscription').add(new Option(text,id)));
  $('inscription').onchange=()=>{
    $('recipient').placeholder=HEADINGS[Number($('inscription').value)][0];
    write();
  };
  $('script-kind').onchange=write;
  $('tune').onchange=()=>{
    write();
    if($('with-chimes').checked&&bells.setEnabled(true))bells.opening(fields().tune);
    else message.textContent='在「写祝福」勾上铃声，就能听到这段旋律。';
  };
  function choose(holder,id){
    [...$(holder).children].forEach((button,i)=>button.setAttribute('aria-pressed',i===id));
  }
  function setSign(id){
    sign=id;pattern=lightSign(id);choose('signs',id);
    if(sign){
      if(field.value)customLamp=field.value;
      field.value='';
    }else{
      if(!field.value&&!drawing)field.value=customLamp;
      customLamp='';
    }
    field.placeholder=sign?SIGNS[id]:drawing?'手绘星光':placeholder;
    $('spark-pen').textContent=drawing?'续画':'手绘';
    $('signs').firstElementChild.textContent=drawing?'手绘':'文字';
  }
  function setTint(id){tint=id;choose('light-tints',id);}
  function choices(holder,names,change){
    names.forEach((name,id)=>{
      const btn=document.createElement('button');
      btn.textContent=name;
      btn.onclick=()=>change(id);
      $(holder).append(btn);
    });
    choose(holder,0);
  }
  choices('signs',SIGNS,id=>{
    setSign(id);
    illuminate(true,autoplay);write();
  });
  choices('light-tints',['随树','蜜金','冰蓝','樱粉'],id=>{setTint(id);write();});
  $('miniatures').onchange=async()=>{
    const id=Number($('miniatures').value);
    const active=session;
    lock(true);
    try{
      const next=await albumPhotos(id);
      if(active!==session)return;
      miniatures=next;album=id;
      if(lit)illuminate(false,autoplay);
      thumbnails();write();
    }catch{
      if(active!==session)return;
      $('miniatures').value=String(album);
      message.textContent='画片还没到，稍后再试试看。';
    }finally{if(active===session)lock(false);}
  };
  function dimensions(){
    const edge=quality(),short=edge*9/16;
    return vertical?short+' × '+edge:edge+' × '+short;
  }
  $('card-quality').addEventListener('change',()=>{clearFile();status();});
  $('with-chimes').onchange=()=>{
    clearFile();status();
    if($('with-chimes').checked&&bells.setEnabled(true))bells.opening(fields().tune);
    else bells.stop();
  };
  $('save-card').onclick=()=>print(false);
  const send=document.getElementById('send');
  const sheet=document.getElementById('photo-sheet');
  const picture=sheet.querySelector('img'),downloadPhoto=sheet.querySelector('a');
  sheet.querySelector('button').onclick=()=>sheet.close();
  sheet.onclose=()=>{
    const url=downloadPhoto.href;
    picture.removeAttribute('src');downloadPhoto.removeAttribute('href');
    setTimeout(()=>URL.revokeObjectURL(url),15000);
  };
  const mail=createMail(send,()=>print(true),async()=>{
    const active=session;
    const encode=compact=>encodePrint(art.photoLetter(fields(),compact),'image/jpeg');
    const blob=await encode(false).catch(()=>encode(true));
    if(!send.open||!session||active!==session)return;
    picture.src=downloadPhoto.href=URL.createObjectURL(blob);
    downloadPhoto.hidden=/MicroMessenger/i.test(navigator.userAgent);
    sheet.showModal();sheet.scrollTop=0;
  });
  $('share-letter').onclick=()=>{
    bells.stop();
    art.collapse();
    cancelAnimationFrame(frame);frame=0;
    mail({look,angle:art.angle,fields:fields(),lamp:sign||drawing?'':lampText(),album,sign,
      drawing:sign?null:drawing,moving:autoplay,bells:$('with-chimes').checked},album?[]:photos,art.preview);
  };
  send.addEventListener('close',()=>{
    last=0;
    if(!send.open&&session&&autoplay&&!frame&&!$('card-fields').disabled)frame=requestAnimationFrame(tick);
  });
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
        const settings={...art.letterLights(lampText()),vertical,bells,moving:autoplay,cover:copy.cover,tune:copy.tune};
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
    const edge=quality();
    bells.stop();
    const onProgress=f=>{
      if(active===session)message.textContent='录制中 · '+dimensions()+' · '+Math.round(f*100)+'%';
    };
    const start=()=>{
      signal.throwIfAborted();
      art.paint(0,0);
      last=started=performance.now();
      if(!frame)frame=requestAnimationFrame(tick);
    };
    try {
      art.inscription(lampText());
      started=0;
      if(preview){
        start();
        if($('with-chimes').checked&&bells.setEnabled(true))bells.celebrate(fields().tune);
        message.textContent='从第一盏小灯，到最后那句祝福。';
        await new Promise(resolve=>{
          const timeout=setTimeout(resolve,MOVIE_MS);
          signal.addEventListener('abort',()=>{clearTimeout(timeout);resolve();},{once:true});
        });
        if(active===session)status();
        return;
      }
      onProgress(0);
      art.layout(vertical,edge);
      const result=await recordMovie({canvas,onProgress,signal,start,draw:art.paint,
        tune:fields().tune,sound:$('with-chimes').checked});
      if(active===session)download(result.blob,result.extension);
    } catch(error){
      if(active!==session)return;
      message.textContent=error.name==='AbortError'?'录制停了，贺卡还在。':
        edge>1920?'这台设备没能录好，换小一档画质再试试。':
        error.name==='Error'?error.message:'短片没录好，试试关掉铃声，或存成图片。';
    } finally {
      if(active===session){
        bells.stop();job=null;lock(false);
        if(!preview)art.layout(vertical);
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
    async open(chosen,angle,moving,sound){
      const active=session={};
      look=chosen;
      page(false);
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
        art.crop=showCrop;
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
