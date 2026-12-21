import { LANTERN_SKY } from './sky-paper.js';
import { printOptions,printScene,encodePrint } from './print.js';
import { INKS, LOOKS, OPTIONS, SCENES, invitationLook, isPreset, nextLook, restoreAtelier, restoreLook } from './looks.js';

const $=id=>document.getElementById(id);
const key='smallgame:public:christmas:look:v1';
const groups=[['shape','palette','ornament','topper'],['scene','sky','snow','speed'],['glow','rhythm','fireflies','wind'],['trail','spark','garland','fall']];
const tabs=['branches','weather','lightshow','sparkles'];
const gems=['#719373','#7b9ec1','#d99298','#a395c3','#b95a47','#dfb365','linear-gradient(120deg,#d77365,#e9c668,#95bc95,#87aec6,#ae90ae)','#7bc7ba','#eb9051'];
const help='轻碰夜空，烟花就开了。';

async function scenery(scene,active){
  const holder=$('landscape');
  const url=SCENES[scene];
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

export function createAtelier({tree,sky,note,refresh}){
  let data;
  try {data=JSON.parse(localStorage.getItem(key));} catch { /* Keep the scene in memory. */ }
  let {current:look,custom}=restoreAtelier(data);
  let personal=look,invitation=invitationLook(location.hash);
  if(invitation)look=invitation;
  const line=$('first-line'),ordinary=line.textContent;
  let original=look,previousCustom=custom,editing=false,watching=false;
  let group=0,animating=true;
  const snap=$('snap'),label=snap.textContent;
  const quality=printOptions($('scene-quality'));
  let backdrop,saveId=0,restoreLabel;
  function background(scene){
    if(backdrop?.scene===scene)return backdrop.ready;
    // Check the request identity as the player can cycle back to the same
    // scenery before its first download finishes.
    const request=backdrop={scene};
    request.ready=scenery(scene,()=>backdrop===request).catch(()=>{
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
    snap.textContent=label;
    snap.removeAttribute('aria-busy');
    snap.disabled=false;
  }
  async function savePicture(){
    resetSave();
    const id=saveId;
    snap.textContent='冲印中';
    snap.setAttribute('aria-busy','true');
    snap.disabled=true;
    try {
      const [picture]=await Promise.all([background(look.scene),tree.ready,sky.ready]);
      if(id!==saveId)return;
      if(!picture)throw Error();
      tree.finishTransitions();
      const blob=await snapshot(picture,quality(),sky,tree);
      if(id!==saveId)return;
      if(!blob)throw Error();
      const link=document.createElement('a');
      link.download='雪夜来信.png';
      link.href=URL.createObjectURL(blob);
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),60000);
      snap.textContent='下载中';
      refreshMotion();
      restoreLabel=setTimeout(resetSave,1600);
    } catch {
      if(id!==saveId)return;
      snap.textContent='重试';
      $('detail').textContent='没存下来，试试换小一档画质。';
    } finally {
      if(id===saveId){
        snap.removeAttribute('aria-busy');
        snap.disabled=false;
      }
    }
  }
  function firework(x,y){
    const tone=sky.burst(x,y);
    if(tone!==undefined){tree.reflect(x,y);note(tone);return;}
    note(look.sky===LANTERN_SKY?Math.max(0,Math.min(3,Math.floor((1-y/innerHeight)*4))):3);
  }
  function refreshMotion(){
    for(const button of $('options').querySelectorAll('[data-part=speed]'))button.disabled=!animating;
    const dust=look.trail===3?'星轨藏起来了，光屑会留在指尖。':look.fall===2&&look.snow?'风一吹，花瓣就飘起来了。':'转一转树，指尖也会沾上星屑。';
    $('detail').textContent=!animating&&group?'动效关着，树也歇一会儿。':
      look.sky===LANTERN_SKY&&(!group||group===1)?'轻点夜空，放一盏自己的灯。':
      look.sky===3&&(!group||group===1)?'再点一下夜空，看看这回开出什么花。':
      group===1&&look.sky===4?'银河慢慢流过树梢。点一下夜空，还有一小束烟花。':
      group===2&&look.rhythm===4?'手指轻轻划过树枝，灯火会一圈圈荡开。':
      group===3?dust:group===2?(look.snow?'风从哪边来，看看飘落的光就知道了。':'雪停了，流萤还可以亮起来。'):help;
  }
  function apply(next,quiet=false){
    const before=look;
    look=restoreLook(next);
    document.body.classList.toggle('sky-lanterns',look.sky===LANTERN_SKY);
    document.body.classList.toggle('sky-fireworks',look.sky===3);
    line.textContent=look.sky===LANTERN_SKY?'轻点夜空，纸灯就亮了。':look.sky===3?'轻碰夜空，树上的灯也会跟着亮。':ordinary;
    document.body.style.setProperty('--script-ink',INKS[look.palette]);
    tree.style(look);
    resetSave();
    background(look.scene);
    const preset=isPreset(look);
    if(!preset)custom=previousCustom&&Object.keys(look).every(k=>look[k]===previousCustom[k])?previousCustom:look;
    $('look').textContent=preset?LOOKS[look.palette].name:'我的雪夜';
    $('look').ariaLabel=$('look').textContent+'，换下一套搭配';
    for(const button of $('options').querySelectorAll('button[data-part]')){
      button.setAttribute('aria-pressed',look[button.dataset.part]===Number(button.value));
    }
    $('revert').disabled=custom===previousCustom&&Object.keys(look).every(k=>look[k]===original[k]);
    if(quiet)return;
    personal=look;
    if(invitation){
      invitation=null;
      // After the first edit a reload should restore the player's own choice.
      try{history.replaceState(history.state,'',location.pathname+location.search);}catch{}
    }
    if(before.sky!==look.sky||before.wind!==look.wind)refresh();
    note(look.palette%4);
    refreshMotion();
    try {localStorage.setItem(key,JSON.stringify({edition:2,current:look,custom}));}
    catch {$('detail').textContent='这幅雪景只能留到关上网页之前。';}
  }

  function controls(index){
    group=index;
    tabs.forEach((id,i)=>$(id).setAttribute('aria-pressed',index===i));
    $('options').replaceChildren();
    for(const part of groups[group]){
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
      if(part==='ornament'){
        const photos=document.createElement('button');
        photos.id='dress-photos';
        photos.textContent='照片';
        photos.title=photos.ariaLabel='照片挂件';
        photos.setAttribute('aria-haspopup','dialog');
        photos.setAttribute('aria-controls','post');
        choices.append(photos);
      }
      row.append(choices);
      $('options').append(row);
    }
    refreshMotion();
  }

  function changeMode(edit,watch=false){
    resetSave();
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
    else story.insertBefore($('chooser'),$('encore'));
    $('resume').hidden=!watch;
    document.querySelector('.winter-nav').hidden=watch;
    refresh();
    $(watch?'resume':!edit?'dress':tabs[group]).focus({preventScroll:true});
  }
  const cycle=delta=>apply(nextLook(look,custom,delta));
  $('previous').onclick=()=>cycle(-1);
  $('next').onclick=$('look').onclick=()=>cycle(1);
  tabs.forEach((id,i)=>$(id).onclick=()=>controls(i));
  $('dress').onclick=$('resume').onclick=()=>changeMode(true);
  $('watch').onclick=()=>{changeMode(true,true);tree.grow(true);};
  $('done').onclick=()=>changeMode(false);
  $('revert').onclick=()=>{custom=previousCustom;apply(original);};
  snap.onclick=savePicture;
  document.addEventListener('keydown',event=>{
    if(editing&&event.key==='Escape'&&!document.querySelector('dialog[open]'))changeMode(watching);
  });
  document.querySelector('main').addEventListener('click',e=>{
    if(document.body.classList.contains('open')||e.target.closest('button, #atelier, .story'))return;
    firework(e.clientX,e.clientY);
  });
  controls(0);
  apply(look,true);
  return {
    firework,
    get invited(){return !!invitation;},
    followLink(hash){
      const next=invitationLook(hash);
      if(!next&&!invitation)return false;
      invitation=next;
      apply(invitation??personal,true);
      original=look;previousCustom=custom;
      $('revert').disabled=true;
      return true;
    },
    get look(){return {...look};},
    get editing(){return editing;},
    render(open,moving){
      $('chooser').hidden=open||watching;
      $('dress').hidden=open;
      sky.set(open?0:look.sky,!open&&moving,look.wind);
      document.body.classList.toggle('still',!moving);
      animating=moving;
      refreshMotion();
    },
  };
}
