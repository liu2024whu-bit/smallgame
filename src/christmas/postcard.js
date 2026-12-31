import {sparkEditor} from './spark-editor.js';
import {springEdition} from './spring-edition.js';
import { printOptions,encodePrint,showPrint } from './print.js';
import { foldLetter } from './night-letter.js';
import { landscapeFor } from './looks.js';
import { keepNextTap } from './touch.js';
import { createPen } from './hand-light.js';
import { createChimes } from './sound.js';
import { createLockets } from './locket-editor.js';
import { cropInput } from './crop-input.js';
import { cardArt } from './card-art.js';
import { createPreview } from './preview.js';
import { createMail } from './mail.js';
import { HEADINGS,SIGNS,lightSign,cardSeason,festivals } from './stationery.js';
import { MOVIE_MS, recordMovie, supportsMovie } from './movie.js';

const greetings=[[
  '窗外下没下雪呀？\n我这儿倒是下了，分你一点。',
  '树顶的星星归你。\n最底下那块巧克力可得留给我。',
  '圣诞快乐。\n今年的第一场雪，就从这儿下吧。',
  '下次见面，\n请你喝热可可。',
],[
  '新年的第一场烟花，\n给你留了个好位置。',
  '今年也多见几次面吧。\n哪怕只够吃一顿早饭。',
  '希望明年这时候，\n你正忙着挑哪件好事先讲。',
  '零点一到，\n第一声新年快乐就送给你。',
],[
  springEdition.salutation,
  '窗外的灯一盏盏亮了。\n今年也要常常见面呀。',
  '愿你这一年，\n有空回家吃饭，也有空去远方。',
  '饺子出锅啦。\n第一碗给你，多放了两只。',
]];

export function createPostcard(dialog,pauseScene,stage){
  const $=id=>dialog.querySelector('#'+id);
  const canvas=$('card-preview'),message=$('post-message'),link=$('file-link');
  const quality=printOptions($('card-quality'));
  const movie=supportsMovie();
  const bells=createChimes();
  let look,sign=0,pattern=null,tint=0;
  const lockets=createLockets({
    $,canvas,lock,occasion:()=>season,artist:()=>art,session:()=>session,openPage:()=>page('photos'),
    paint(){if(lit)illuminate(false);write();},
  });
  let session,art,job,drag,frame,last,autoplay,started;
  const portrait=()=>matchMedia('(orientation:portrait)').matches;
  let vertical=portrait();
  let season='christmas',wishIndex=0,wishes=greetings[0];
  const drafts=new Map(),opened=new Set();
  const sparks=sparkEditor($,write,time=>art.fireworks(autoplay?time:null));
  $('wish').value=wishes[0];
  $('film-card').hidden=!movie;
  function status(){
    message.textContent=dimensions()+' · 草稿只留在当前页面';
    $('card-quality').title=(vertical?'竖版 ':'横版 ')+dimensions()+' 像素';
    $('save-card').title='保存 PNG · '+dimensions();
    $('film-card').title='约 10 秒 · '+dimensions();
  }
  function lock(busy,filming=false){
    $('card-fields').disabled=busy;
    $('check-card').disabled=$('card-quality').disabled=$('share-letter').disabled=busy;
    $('check-card').hidden=filming;
    $('share-letter').parentElement.hidden=filming;
    $('play-card').disabled=$('save-card').disabled=$('film-card').disabled=busy;
    $('play-card').hidden=filming;
    $('save-card').hidden=filming;
    $('film-card').hidden=filming||!movie;
    $('cancel-film').hidden=!filming;
    if(busy)cancelDrag();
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
    if(ext==='png'&&/MicroMessenger/i.test(navigator.userAgent)){
      showPrint(blob,festivals[season].title+'来信.png','节日贺卡');
      return;
    }
    link.href=URL.createObjectURL(blob);
    link.download=festivals[season].title+'来信.'+ext;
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
      locketSize:lockets.level,mounts:lockets.mounts(),
      tune:Number($('tune').value),
      salvo:season==='newyear'?sparks.score:undefined,
      wish:lines.length>4?lines.join(' '):wish,
    };
  }
  const field=$('spark-text');
  let placeholder=field.placeholder;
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
  function showInscription(value){
    lit=value;
    $('spark-toggle').setAttribute('aria-pressed',lit);
    $('spark-toggle').textContent=lit?'还原':'点亮';
  }
  function illuminate(value,animate=false){
    showInscription(value);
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
    art?.write(fields(),lockets.visible());
    status();
  }
  function orient(portrait){
    vertical=portrait;
    $('vertical').setAttribute('aria-pressed',portrait);
    $('horizontal').setAttribute('aria-pressed',!portrait);
    art.layout(portrait);
    write();
  }
  const crop=cropInput(canvas,$('crop-zoom'),
    ()=>art?.enlarged&&!$('card-fields').disabled&&lockets.editable,
    ()=>{
      lockets.refreshCrop();
      if(!autoplay)art.paint(0);
      if(link.href){clearFile();status();}
    },()=>art.done());
  canvas.parentElement.addEventListener('click',e=>{
    if(e.target===canvas.parentElement&&art?.enlarged)art.done();
  });
  canvas.onpointerdown=e=>{
    if(sparks.active||!art||drag||$('card-fields').disabled||e.button!==0||crop.begin(e))return;
    const rect=canvas.getBoundingClientRect();
    const ratio=canvas.width/rect.width;
    const grip=art.grab((e.clientX-rect.left)*ratio,(e.clientY-rect.top)*ratio);
    if(!grip&&(lit||art.enlarged||!lockets.count))return;
    drag={grip,moved:false,id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,ratio};
    canvas.setPointerCapture(e.pointerId);
  };
  function track(e){
    if(e.pointerId!==drag?.id)return;
    if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4)return;
    if(!drag.moved){drag.moved=true;clearFile();status();}
    if(drag.grip?.hanging){
      drag.grip.move((e.clientX-drag.x)*drag.ratio,(e.clientY-drag.y)*drag.ratio);
    }else if(!art.enlarged){
      const dx=e.clientX-drag.last;
      drag.last=e.clientX;
      if(dx)art.turn(dx*drag.ratio,autoplay);
    }
  }
  function cancelDrag(){
    crop.cancel();
    if(!drag)return;
    const {grip}=drag;
    drag=null;
    grip?.release(true);
    if(grip?.hanging)art?.paint(0);
  }
  canvas.onpointermove=track;
  canvas.onpointerup=e=>{
    if(e.pointerId!==drag?.id)return;
    track(e);
    const {grip,moved}=drag;
    drag=null;
    const mount=grip?.release(false);
    if(!moved)grip?.tap();
    else if(mount)lockets.placed(grip.index,mount);
    else if(grip?.hanging)art.paint(0);
  };
  canvas.onpointercancel=canvas.onlostpointercapture=e=>{
    if(drag?.id===e.pointerId)cancelDrag();
  };
  window.addEventListener('blur',cancelDrag);
  window.addEventListener('resize',cancelDrag);
  keepNextTap(canvas,()=>drag?.moved||crop.moved);

  $('vertical').onclick=()=>orient(true);
  $('horizontal').onclick=()=>orient(false);
  let ownLine=null;
  function suggestLabel(){
    $('suggest').textContent=ownLine!==null?'换回原句':'换一句';
  }
  $('suggest').onclick=()=>{
    const field=$('wish');
    if(ownLine!==null){
      field.value=ownLine;ownLine=null;
    }else{
      if(field.value&&!wishes.includes(field.value))ownLine=field.value;
      field.value=wishes[++wishIndex%wishes.length];
    }
    suggestLabel();write();
  };
  $('wish').addEventListener('input',()=>{ownLine=null;suggestLabel();});
  const reset=$('card-reset');
  let resetTimer;
  function cancelReset(){
    clearTimeout(resetTimer);resetTimer=null;
    reset.textContent='清空草稿';
  }
  reset.onblur=cancelReset;
  reset.onclick=()=>{
    if(!resetTimer){
      reset.textContent='确认清空？';
      resetTimer=setTimeout(cancelReset,3800);
      return;
    }
    cancelReset();
    ownLine=null;suggestLabel();placeholder=festivals[season].lamp;
    $('recipient').value=$('signature').value=$('spark-text').value=$('wish').value='';
    selectDrawing(null);
    customLamp='';
    setSign(0);setTint(0);
    $('tune').value=season==='newyear'?'3':'0';
    $('inscription').value=String(festivals[season].heading);
    $('miniatures').value=$('script-kind').value='0';
    $('invitation').value='';
    if(season==='newyear')sparks.reset();
    mail.reset();
    $('recipient').placeholder=HEADINGS[Number($('inscription').value)][0];
    lockets.reset();
    if(lit)illuminate(false);
    write();
  };
  for(const id of ['wish','recipient','signature','invitation'])$(id).oninput=write;
  field.oninput=()=>{selectDrawing(null);setSign(0);write();};
  const pages=['words','photos','style','sparks'];
  const tabs=new Map();
  $('spark-keep').onclick=()=>$('edit-words').click();
  function page(current){
    tabs.set(season,current);
    if(sparks.active&&art)art.fireworks(null);
    sparks.toggle(current==='sparks');
    for(const name of pages){
      $('post-'+name).hidden=name!==current;
      $('edit-'+name).setAttribute('aria-pressed',String(name===current));
    }
    $('card-fields').scrollTop=0;
  }
  for(const name of pages)$('edit-'+name).onclick=()=>{
    if(art.enlarged)art.done();
    lockets.select(-1);
    if((name==='photos'||name==='sparks')&&lit)illuminate(false);
    page(name);
  };
  function headings(){
    $('edit-sparks').hidden=season!=='newyear';
    $('inscription').replaceChildren();
    HEADINGS.forEach(([text],id)=>{
      if(cardSeason({heading:id})===season)$('inscription').add(new Option(text,id));
    });
    $('post-title').textContent='写张'+festivals[season].title+'贺卡';
    $('invitation').placeholder=festivals[season].cover;
    $('wish').placeholder=season==='spring'?'过年了，想跟你说……':season==='newyear'?'今年的第一句话，想说给你听。':'有句话，想趁下雪说给你听。';
  }
  headings();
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
  choices('light-tints',['随景','蜜金','冰蓝','樱粉'],id=>{setTint(id);write();});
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
  const mail=createMail(send,()=>print(true),async()=>{
    const active=session;
    const encode=compact=>encodePrint(art.photoLetter(fields(),compact),'image/jpeg');
    const blob=await encode(false).catch(()=>encode(true));
    if(!send.open||!session||active!==session)return;
    showPrint(blob,festivals[season].title+'来信.jpg','贺卡和相框里的高清照片');
  },tryLetter);
  const tester=document.getElementById('try-letter');
  const preview=createPreview(tester,document.getElementById('return-draft'),document.getElementById('preview-status'));
  function prepareCard(){
    bells.stop();
    art.collapse();
    cancelAnimationFrame(frame);frame=0;
    const mounted=lockets.visible();
    const layout=mounted.map(p=>p.artId||0);
    return {card:{look,angle:art.angle,fields:fields(),lamp:sign||drawing?'':lampText(),layout,sign,
      drawing:sign?null:drawing,moving:autoplay,bells:$('with-chimes').checked},mounted};
  }
  function tryLetter(){
    const {card,mounted}=prepareCard();
    const {note,sealed,mode,first}=mail.draft();
    if(sealed)card.note=note.trim();
    if(!mode){
      card.fields.mounts=card.fields.mounts?.filter((_,i)=>card.layout[i]);
      card.layout=card.layout.filter(Boolean);
      preview(card,mounted.filter(p=>p.artId));
      return;
    }
    card.high=mode===2&&mounted.some(p=>!p.artId);
    card.photoFirst=card.high&&first;
    preview(card,mounted);
  }
  $('check-card').onclick=tryLetter;
  $('share-letter').onclick=()=>{
    const {card,mounted}=prepareCard();
    mail(card,mounted.filter(p=>!p.artId),art.preview);
  };
  for(const sheet of [send,tester])sheet.addEventListener('close',()=>{
    if(sheet.open||send.open||tester.open)return;
    last=0;
    if(session&&autoplay&&!frame&&!$('card-fields').disabled)frame=requestAnimationFrame(tick);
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
        const settings={...art.letterLights(lampText()),vertical,bells,moving:autoplay,cover:copy.cover||'轻点灯光，拆开来信',tune:copy.tune};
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
    lockets.select(-1);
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
  dialog.onclose=finishSession;
  function finishSession(){
    // A queued close event can arrive after the next invitation opens.
    if(!session||dialog.open)return;
    cancelReset();
    bells.stop();
    cancelDrag();session=null;
    job?.abort();job=null;
    cancelAnimationFrame(frame);
    frame=0;
    clearFile();
    art?.attach(stage);
    art?.dispose();art=null;
    // Only the draft travels between openings. A lit preview belongs to
    // its canvas and must not paint before the next layout has mounts.
    showInscription(false);
    canvas.width=canvas.height=1;
    pauseScene(false);
  }
  // Keep separate drafts in this tab only, including each set of photos.
  // Explicitly switching nights must never send the other night's note.
  function chooseSeason(next){
    if(next!==season&&dialog.open){
      if(tester.open)tester.close();
      if(send.open)send.close();
      if(pad.open)pad.close();
      dialog.close();
    }
    finishSession();
    if(next===season)return;
    const ids=['recipient','signature','wish','spark-text','invitation','inscription','tune','script-kind'];
    drafts.set(season,{values:ids.map(id=>$(id).value),wishIndex,sign,drawing,tint,customLamp,
      locks:lockets.snapshot(),mail:mail.draft(),attach:stage.arrangement(),vertical,placeholder,sound:$('with-chimes').checked,ownLine});
    season=next;
    wishes=greetings[festivals[season].example];
    const draft=drafts.get(season);
    headings();
    const values=draft?.values??['','',wishes[0],'','',String(festivals[season].heading),season==='newyear'?'3':'0','0'];
    ids.forEach((id,i)=>$(id).value=values[i]);
    $('recipient').placeholder=HEADINGS[Number($('inscription').value)][0];
    wishIndex=draft?.wishIndex??0;
    placeholder=draft?.placeholder??festivals[season].lamp;
    vertical=draft?.vertical??portrait();
    ownLine=draft?.ownLine??null;
    $('with-chimes').checked=draft?.sound??true;
    suggestLabel();selectDrawing(draft?.drawing??null);
    customLamp=draft?.customLamp??'';
    setSign(draft?.sign??0);setTint(draft?.tint??0);
    lockets.restore(draft?.locks);
    mail.restore(draft?.mail);
    if(draft)draft.attach();
    else stage.decorate(0,1,null);
  }
  return {
    chooseSeason,finishSession,
    place:lockets.place,
    photos:lockets.visible,
    async open(chosen,angle,moving,sound,{photos,index,puzzle,sparks:showSparks,salvo,season:next,blessing}){
      chooseSeason(next);
      if(blessing&&!sign&&!drawing&&!field.value&&!customLamp){
        placeholder=field.placeholder=blessing;
      }
      if(dialog.open)return;
      const active=session={};
      if(typeof puzzle==='boolean')mail.asPuzzle(puzzle);
      if(salvo&&season==='newyear')sparks.reset(salvo);
      look=chosen;
      // Explicit invitations start on their own tools. Otherwise resume the
      // page the writer was using on this particular evening.
      const tab=photos?'photos':showSparks&&season==='newyear'?'sparks':null;
      page(tab??(typeof puzzle==='boolean'?'words':tabs.get(season)??'words'));
      if(!opened.has(season)){
        $('with-chimes').checked=sound;
        opened.add(season);
      }
      canvas.hidden=true;
      lock(true);
      message.textContent='正在铺开信纸…';
      const paper=new URL(landscapeFor(look),document.baseURI);
      canvas.parentElement.style.setProperty('--land','url("'+paper.href+'")');
      dialog.showModal();
      pauseScene(true);
      try {
        const painter=await cardArt(canvas,look,angle,{animateEditor:moving});
        if(active!==session){painter.dispose();return;}
        art=painter;
        art.crop=lockets.select;
        lockets.render();
        orient(vertical);
        if(index>=0)art.focusPhoto(index);
        canvas.hidden=false;
        lock(false);
        autoplay=moving;last=0;
        tick(performance.now());
      } catch {
        if(active===session)message.textContent='画面没能载入，稍后再打开试试。';
      }
    },
  };
}
