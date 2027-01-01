import {createAlbum} from './look-album.js';
import { LANTERN_SKY } from './sky-paper.js';
import { printOptions,printScene,encodePrint,showPrint } from './print.js';
import { INKS, LOOKS, OPTIONS, landscapeFor, invitationLook, isPreset, restoreAtelier, restoreLook, newYearLook, clockLook, springLook, festivalRoute, festivalPreset, festivalChoice, sameLook } from './looks.js';

const $=id=>document.getElementById(id);
const key='smallgame:public:christmas:look:v1';
const yearKey='smallgame:public:midnight:look:v1';
const keys={christmas:key,newyear:yearKey,spring:'smallgame:public:spring:look:v1'};
const groups=[['shape','palette','ornament','topper'],['scene','sky','snow','speed'],['glow','rhythm','fireflies','wind'],['trail','spark','garland','fall']];
const tabs=['branches','weather','lightshow','sparkles'];
const gems=['#719373','#7b9ec1','#d99298','#a395c3','#b95a47','#dfb365','linear-gradient(120deg,#d77365,#e9c668,#95bc95,#87aec6,#ae90ae)','#7bc7ba','#eb9051'];
const help='轻碰夜空，烟花就开了。';

async function scenery(scene,url,active){
  const holder=$('landscape');
  holder.dataset.scene=scene;
  const last=holder.lastElementChild;
  let image=last;
  if(last.getAttribute('src')!==url||(last.complete&&!last.naturalWidth)){
    image=new Image();
    image.alt='';
    image.src=url;
  }
  await image.decode();
  if(!active())return null;
  if(image!==last){
    holder.replaceChildren(last,image);
    if(document.body.classList.contains('still')||!image.animate)last.remove();
    else image.animate([{opacity:0},{opacity:1}],{duration:480,easing:'ease-out'}).onfinish=()=>last.remove();
  }
  return image;
}

// Keep the actual view, including the current angle, snow and lights, but
// leave all controls and the contrast veil behind the text out of the print.
function snapshot(picture,edge,sky,tree){
  const frame=printScene(innerWidth,innerHeight,edge,ctx=>{
    const rect=picture.getBoundingClientRect();
    ctx.fillStyle=getComputedStyle($('landscape')).backgroundColor;
    ctx.fillRect(0,0,innerWidth,innerHeight);
    ctx.drawImage(picture,rect.left,rect.top,rect.width,rect.height);
    if(rect.top+rect.height*.22>0){
      const fade=ctx.createLinearGradient(0,rect.top,0,rect.top+rect.height*.22);
      fade.addColorStop(0,ctx.fillStyle);
      fade.addColorStop(1,'rgba(28,54,88,0)');
      ctx.fillStyle=fade;
      ctx.fillRect(0,rect.top-1,innerWidth,rect.height*.22+1);
    }
  },[sky.print,tree.print]);
  return encodePrint(frame);
}

export function createAtelier({tree,sky,note,refresh,leaveShow}){
  const load=(key,fallback)=>{
    let data;
    try {data=JSON.parse(localStorage.getItem(key));} catch { /* Memory only. */ }
    return restoreAtelier(data??{edition:2,current:fallback});
  };
  let season=festivalRoute(location.hash);
  const arrangements={christmas:load(key),newyear:load(yearKey,clockLook),spring:load(keys.spring,springLook)};
  // Keep the palette and weather of older custom displays, only replace the silhouette.
  const eve=arrangements.newyear;
  for(const part of ['current','custom'])if(eve[part]){
    if(part==='custom'&&sameLook(eve[part],newYearLook))eve[part]=null;
    else eve[part].shape=clockLook.shape;
  }
  let {current:look,custom}=arrangements[season];
  let personal=look,invitation=invitationLook(location.hash);
  if(invitation)look=invitation;
  const line=$('first-line'),ordinary=line.textContent;
  let original=look,previousCustom=custom,editing=false,watching=false;
  let group=0,animating=true;
  const snap=$('snap'),capture=$('capture'),hold=$('hold-view');
  let frozen=false,midnight=false,fromScene=false;
  function freeze(value){
    frozen=value;
    hold.textContent=value?'继续':'定格';
    hold.setAttribute('aria-pressed',value);
    $('tree').inert=value||midnight;
    sky.pause(value);
    tree.freeze(value);
  }
  hold.onclick=()=>freeze(!frozen);
  const quality=printOptions($('scene-quality'));
  let backdrop,saveId=0,restoreLabel;
  function background(){
    const {scene}=look,url=landscapeFor(look);
    if(backdrop?.url===url)return backdrop.ready;
    // Check the request identity as the player can cycle back to the same
    // scenery before its first download finishes.
    const request=backdrop={url};
    request.ready=scenery(scene,url,()=>backdrop===request).catch(()=>{
      if(backdrop===request){
        backdrop=null;
        $('detail').textContent='风景还没来，稍后再试试看。';
      }
      return null;
    });
    return request.ready;
  }
  function resetSave(){
    saveId++;
    clearTimeout(restoreLabel);
    for(const button of [snap,capture]){
      button.textContent='存图';
      button.removeAttribute('aria-busy');
      button.disabled=false;
    }
  }
  async function savePicture(){
    resetSave();
    const id=saveId,button=watching?capture:snap;
    button.textContent='冲印中';
    button.setAttribute('aria-busy','true');
    button.disabled=true;
    try {
      const [picture]=await Promise.all([background(),tree.ready,sky.ready]);
      if(id!==saveId)return;
      if(!picture)throw Error();
      const blob=await snapshot(picture,quality(),sky,tree);
      if(id!==saveId)return;
      if(!blob)throw Error();
      const name=season==='spring'?'丁未花灯.png':season==='newyear'?'零点烟花-2027.png':'雪夜来信.png';
      if(matchMedia('(pointer:coarse)').matches||/MicroMessenger/i.test(navigator.userAgent)){
        showPrint(blob,name,'节日留影');
      }else{
        const link=document.createElement('a');
        link.download=name;
        link.href=URL.createObjectURL(blob);
        link.click();
        setTimeout(()=>URL.revokeObjectURL(link.href),60000);
        button.textContent='下载中';
      }
      refreshMotion();
      restoreLabel=setTimeout(resetSave,1600);
    } catch {
      if(id!==saveId)return;
      button.textContent='重试';
      $('detail').textContent='没存下来，试试换小一档画质。';
    } finally {
      if(id===saveId){
        button.removeAttribute('aria-busy');
        button.disabled=false;
      }
    }
  }
  function firework(x,y){
    if(frozen)return;
    const tone=sky.burst(x,y);
    if(tone!==undefined){tree.reflect(x,y);note(tone);return;}
    note(look.sky===LANTERN_SKY?Math.max(0,Math.min(3,Math.floor((1-y/innerHeight)*4))):3);
  }
  function refreshMotion(){
    for(const button of $('options').querySelectorAll('[data-part=speed]'))button.disabled=!animating;
    const other=season!=='christmas';
    const dust=look.trail===3?'星轨藏起来了，光屑会留在指尖。':look.fall===2&&look.snow?'风一吹，花瓣就飘起来了。':'转一转灯串，指尖也会沾上星屑。';
    $('detail').textContent=!animating&&group?'动效关着，灯火也歇一会儿。':
      other&&!group?'左右轻扫，灯串和相框会跟着转。':
      look.sky===LANTERN_SKY&&(!group||group===1)?'轻点夜空，放一盏自己的灯。':
      look.sky===3&&(!group||group===1)?'再点一下夜空，看看这回开出什么花。':
      group===1&&look.sky===4?'银河慢慢流过头顶。点一下夜空，还有一小束烟花。':
      group===2&&look.rhythm===4?'灯火会一圈圈荡开。':
      group===3?dust:group===2?(look.snow?'风从哪边来，看看飘落的光就知道了。':'雪停了，流萤还可以亮起来。'):help;
  }
  function apply(next,quiet=false){
    const before=look;
    look=restoreLook(next);
    document.body.classList.toggle('sky-lanterns',look.sky===LANTERN_SKY);
    document.body.classList.toggle('sky-fireworks',look.sky===3);
    line.textContent=season==='spring'?'小羊捎来一盏灯。':season==='newyear'?'湖那头的钟快响了。':look.sky===LANTERN_SKY?'轻点夜空，纸灯就亮了。':look.sky===3?'轻碰夜空，树上的灯也会跟着亮。':ordinary;
    document.body.style.setProperty('--script-ink',INKS[look.palette]);
    tree.style(look);
    resetSave();
    background();
    const preset=isPreset(look),special=festivalPreset(season,look);
    if(!preset&&!special)custom=sameLook(look,previousCustom)?previousCustom:look;
    $('look').textContent=preset?LOOKS[look.palette].name:special||(season==='spring'?'我的花灯':season==='newyear'?'我的星光钟':'我的雪夜');
    $('look').ariaLabel=$('look').textContent+'，打开画册';
    for(const button of $('options').querySelectorAll('button[data-part]')){
      button.setAttribute('aria-pressed',look[button.dataset.part]===Number(button.value));
    }
    $('revert').disabled=custom===previousCustom&&sameLook(look,original);
    if(quiet)return;
    personal=look;
    if(invitation){
      invitation=null;
      // After the first edit a reload should restore the player's own choice.
      try{history.replaceState(history.state,'',location.pathname+location.search+(season==='christmas'?'':'#'+season));}catch{}
    }
    if(before.sky!==look.sky||before.wind!==look.wind)refresh();
    note(look.palette%4);
    refreshMotion();
    try {localStorage.setItem(keys[season],JSON.stringify({edition:2,current:look,custom}));}
    catch {$('detail').textContent='这套搭配暂时只能留到关上页面的时候。';}
  }

  function controls(index){
    group=index;
    tabs.forEach((id,i)=>$(id).setAttribute('aria-pressed',index===i));
    $('options').replaceChildren();
    const special=season!=='christmas';
    const available=special?[['palette','garland'],groups[1],groups[2],['trail','spark','fall']]:groups;
    let photoButton;
    for(const part of available[group]){
      const [title,...items]=OPTIONS[part];
      const row=document.createElement('div');
      row.className='row '+part;
      row.setAttribute('role','group');
      row.ariaLabel=title;
      const label=document.createElement('span');
      label.textContent=title;
      row.append(label);
      const choices=document.createElement('div');
      items.forEach((name,n)=>{
        if(part==='shape'&&n>=clockLook.shape||part==='scene'&&n===3&&season!=='spring')return;
        if(part==='garland'&&!n&&special)name='随光';
        if(part==='trail'&&special)name=['点点','星河','流金','隐去'][n];
        const button=document.createElement('button');
        button.value=n;
        button.dataset.part=part;
        button.setAttribute('aria-pressed',look[part]===n);
        if(part==='palette'){
          button.style.setProperty('--gem',gems[n]);
          button.title=button.ariaLabel=name;
        }else if(part==='topper'||(part==='ornament'&&n<4)){
          button.style.setProperty('--x',n*100/3+'%');
          button.style.setProperty('--y',part==='topper'?'0%':'100%');
          button.title=button.ariaLabel=name;
          button.className='sample';
        }else button.textContent=name;
        button.onclick=()=>{
          const next={...look,[part]:n};
          if(part==='fall'&&!look.snow)next.snow=1;
          if(part==='spark'&&look.trail===3)next.trail=0;
          apply(next);
        };
        choices.append(button);
      });
      if(part==='ornament'||special&&part==='palette'){
        const photos=document.createElement('button');
        photos.id='dress-photos';
        photos.textContent='照片';
        photos.title=photos.ariaLabel='照片挂件';
        photos.setAttribute('aria-haspopup','dialog');
        photos.setAttribute('aria-controls','post');
        if(special)photoButton=photos;
        else choices.append(photos);
      }
      row.append(choices);
      $('options').append(row);
    }
    if(photoButton){
      photoButton.textContent='照片挂件';
      $('options').append(photoButton);
    }
    refreshMotion();
  }

  function changeMode(edit,watch=false,show=false,direct=false){
    fromScene=direct;
    resetSave();
    if(frozen)freeze(false);
    if(midnight&&!show)leaveShow();
    midnight=show;
    if(!editing&&edit){
      original=look;previousCustom=custom;
      $('revert').disabled=true;
      refreshMotion();
    }
    editing=edit;
    watching=watch;
    document.body.classList.toggle('editing',edit);
    document.body.classList.toggle('watching',watch);
    $('atelier').hidden=!edit||watch;
    const story=document.querySelector('.story');
    story.hidden=edit;
    if(edit)document.querySelector('.stage').append($('chooser'));
    else story.querySelector('.art-links').prepend($('chooser'));
    $('viewfinder').hidden=!watch;
    $('resume').textContent=direct?'‹ 返回':show?(season==='spring'?'‹ 回到河边':'‹ 回到湖边'):'‹ 继续布置';
    $('open-year').hidden=$('send-sky').hidden=true;
    $('viewfinder').classList.toggle('counting',show);
    document.querySelector('.winter-nav').hidden=watch;
    refresh();
    $(watch?'resume':!edit?'dress':tabs[group]).focus({preventScroll:true});
  }
  const cycle=delta=>apply(festivalChoice(season,look,custom,delta));
  $('previous').onclick=()=>cycle(-1);
  $('next').onclick=()=>cycle(1);
  const album=createAlbum($,next=>apply(next),freeze);
  $('look').onclick=()=>album.open(season,look,custom);
  tabs.forEach((id,i)=>$(id).onclick=()=>controls(i));
  $('dress').onclick=()=>changeMode(true);
  $('scene-view').onclick=()=>changeMode(true,true,false,true);
  const back=()=>{
    const restore=fromScene;
    changeMode(watching&&!midnight&&!restore);
    if(restore)$('scene-view').focus({preventScroll:true});
  };
  $('resume').onclick=back;
  $('watch').onclick=()=>{changeMode(true,true);tree.grow(true);};
  $('done').onclick=()=>changeMode(false);
  $('revert').onclick=()=>{custom=previousCustom;apply(original);};
  snap.onclick=capture.onclick=savePicture;
  document.addEventListener('keydown',event=>{
    if(editing&&event.key==='Escape'&&!document.querySelector('dialog[open]'))back();
  });
  document.querySelector('main').addEventListener('click',e=>{
    if(document.body.classList.contains('open')||e.target.closest('button, #atelier, .story'))return;
    firework(e.clientX,e.clientY);
  });
  controls(0);
  apply(look,true);
  return {
    firework,
    get season(){return season;},
    get newYear(){return season==='newyear';},
    get spring(){return season==='spring';},
    showMidnight(){changeMode(true,true,true);},
    back,
    get invited(){return !!invitation;},
    followLink(hash){
      album.close();
      const next=invitationLook(hash);
      if(season!==festivalRoute(hash)){
        if(editing)changeMode(false);
        arrangements[season]={current:personal,custom};
        season=festivalRoute(hash);
        ({current:personal,custom}=arrangements[season]);
        previousCustom=custom;
        controls(0);
      }else if(!invitation&&!next)return false;
      invitation=next;
      apply(invitation??personal,true);
      original=look;previousCustom=custom;
      $('revert').disabled=true;
      return true;
    },
    get look(){return {...look};},
    get editing(){return editing;},
    get edge(){return quality();},
    render(open,moving){
      $('chooser').hidden=open||watching;
      $('dress').hidden=open;
      sky.set(open?0:look.sky,!open&&moving,look.wind);
      document.body.classList.toggle('still',!moving);
      animating=moving;
      hold.hidden=!moving;
      if(!moving&&frozen)freeze(false);
      refreshMotion();
    },
  };
}
