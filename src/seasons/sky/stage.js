import {keepNextTap} from '../../christmas/touch.js';
import {daylight,subjectFrame} from './daylight.js';
import {syncTurn} from '../../christmas/turn-control.js';
import {turntable,stroke} from './turn.js';
import {ground,skySource,skyImage,frameFor,vapour,mountFrame} from './view.js';
import {departure,reframe,travel} from './passage.js';
import {cadence} from './budget.js';
import {createDelivery} from './delivery.js';
import {holdTime} from './press.js';
import {pigments} from './plates.js';
import {paintToken} from './token.js';
import {renderSky} from './draw.js';
import {inPicture,timeRate} from '../studio/design.js';
import {hitPendant,gripPendant} from '../photos/pendants.js';

// The scene borrows the same clock and canvas as the other skies.
// A static watercolour is repainted only after resizing or a change of setting.
export function createStage($,redraw,radio){
  const panel=$('studio'),button=$('sky-subject'),paper=$('sky-paper'),air=$('air');
  const delivery=createDelivery($,air);
  const dial=turntable(),face=$('scene-front');
  let id,asset,image,mist,signature,held,t=0,start=0,trails=[],latest=null,blocked=false;
  let entry,view,move,mode,press,quiet,art,arrival,prior,shift,welcomeAt;
  const fullView=()=>panel.dataset.viewing==='lights';
  const active=()=>panel.dataset.stage==='lights'&&!document.body.classList.contains('in-gallery');
  let slowFrames=cadence(),space;
  const desk=$('editor'),header=$('prelude').querySelector('header');
  // A resize or a new sheet can change the available height. Never force
  // layout on the animation loop or reframe for every keystroke.
  function measure(){
    if(!panel.clientHeight||desk.classList.contains('on-keyboard')||!desk.offsetHeight)return;
    const height=panel.clientHeight;
    const top=header.offsetTop+header.offsetHeight-12;
    const bottom=desk.offsetTop-4;
    const next={top:top/height,bottom:bottom/height};
    if(space?.top===next.top&&space.bottom===next.bottom)return;
    space=next;
    if(active()&&panel.dataset.making==='arrange')redraw();
  }
  const sizing=new ResizeObserver(measure);
  for(const node of [desk,header,panel])sizing.observe(node);
  function reset(){
    delivery.end();
    slowFrames=cadence();
    cancel();press=null;dial.reset();trails=[];start=null;signature=null;blocked=false;
    entry=view=move=mode=prior=welcomeAt=null;
  }
  function continueFrom(scene){
    // Both rooms use the same painted subject, not a screenshot over the
    // canvas. Keep its phase while the camera settles into the new space.
    entry=scene;welcomeAt=scene.time;
    art=scene.paint.art;arrival=0;start=0;
    asset=skySource(scene);image=scene.paint.paper;mist=scene.paint.haze;
    paintToken($('scene-token'),id,art.paint);
  }
  function open(next,resume=false){
    // Trying a letter or returning to its draft only moves the camera.
    // A new URL still resets all state, even if it names this same day.
    if(resume&&next===id){cancel();return;}
    if(next!==id)asset=image=null;
    reset();id=next;t=0;latest=null;arrival=0;
    // A new address must never display photographs from a previous one.
    air.getContext('2d').clearRect(0,0,air.width,air.height);
    art=null;
    const token=$('scene-token');
    token.hidden=true;
    pigments(id).then(result=>{
      if(!result||next!==id||art)return;
      art=result;arrival=t;
      paintToken(token,next,art.paint);
      redraw();
    });
    if(!mist)vapour().then(m=>{mist=m;redraw();});
  }
  function draw(card,time,beat,photos,atlas,small,paused,still){
    if(id!==card.id)open(card.id);
    t=time;start??=time;
    // A very early tap should already have something to animate.
    if(beat>=0&&time-start<2.4)start=Math.min(start,time-Math.min(2.4,beat*3.5));
    quiet=paused||still||card.motion==='still'||card.motion==='soft';
    if((still||paused&&time===start)&&start>time-2.8)start=time-2.8;
    if(quiet||press?.end!==undefined&&t-press.end>1.61)press=null;
    const src=skySource(card);
    if(asset!==src){
      asset=src;
      skyImage(card).then(img=>{if(src===asset){image=img;redraw();}});
    }
    const w=air.width,h=air.height;
    if(!w||!h)return;
    const arrange=panel.dataset.making==='arrange';
    if(arrange&&panel.dataset.page==='photo'&&mode!=='desk-photo')dial.step(t,0,quiet);
    const target=frameFor(w,h,arrange&&!fullView(),fullView(),space);
    const next=fullView()?'show':arrange?(panel.dataset.page==='photo'?'desk-photo':'desk'):'scene';
    if(quiet||next!=='scene'||panel.dataset.reading||panel.dataset.receiver)delivery.end();
    const landing=entry&&next==='scene'&&!quiet;
    if(landing)view=reframe(w,entry.shot);
    entry=null;
    const shifted=!move&&arrange&&target.tall&&view?.tall&&Math.abs(view.y-target.y)>1;
    if(view&&(mode!==next||shifted))move={view,time,w,h,duration:landing?.69:.44};
    mode=next;
    if(move&&(quiet||move.w!==w||move.h!==h||time-move.time>=move.duration))move=null;
    view=move?travel(id,w,h,move.view,target,(time-move.time)/move.duration):target;
    const key=[w,h,id,next,daylight(card)?.sky,target.y,target.size,card.design?.palette,card.design?.vignette,image?.src,!!mist].join();
    if(move||key!==signature){
      // Only dissolve between different washes. The camera carries a single
      // image so railings and their reflections can never appear twice.
      if(!move&&signature&&paper.width===w&&paper.height===h&&!quiet){
        prior=document.createElement('canvas');
        prior.width=w;prior.height=h;
        prior.getContext('2d').drawImage(paper,0,0);
        shift=time;
      }else prior=null;
      signature=move?null:key;
      if(paper.width!==w||paper.height!==h){paper.width=w;paper.height=h;}
      ground(paper.getContext('2d'),w,h,card,image,view,mist);
    }
    trails=trails.filter(e=>time-e.time<e.life);
    const slow=!quiet&&slowFrames(t);
    const bearing=dial.frame(card,time,time-start,quiet,!!panel.dataset.reading||arrange&&panel.dataset.page!=='scene');
    const turn=dial.event;
    const manual=turn&&!turn.auto&&!turn.round&&(!turn.home||t-turn.time<turn.duration)&&
      (card.motion!=='ink'||card.design?.speed===0||t-turn.time<3.8);
    syncTurn(face,manual?bearing:0,turn?.arc&&t-turn.time<turn.duration,quiet);
    const props={view,bearing,delivery,live:true,slow,pulse:quiet?0:radio.pulse(),painted:image?.src?.endsWith(src)??false,groundView:view,small,arrange,press,art,loaded:paused?0:arrival,print:fullView(),beat,photos,atlas,turn,start,events:trails,still};
    if(held?.photo)props.mountClock=held.photo.clock;
    latest={card,time,props};
    const ctx=air.getContext('2d');
    ctx.clearRect(0,0,w,h);
    if(prior){
      const f=(time-shift)/.44;
      if(quiet||f<0||f>=1)prior=null;
      else{
        ctx.globalAlpha=1-f*f*(3-2*f);
        ctx.drawImage(prior,0,0,w,h);
        ctx.globalAlpha=1;
      }
    }
    // Keep the painting already visible on the calendar. Its light travels
    // in a separate phase so neither the subject nor the weather restarts.
    // Direct links get the longer grain-by-grain entrance in renderSky.
    if(quiet||next!=='scene'||beat>=0||press||turn||time-welcomeAt>=2.36)welcomeAt=null;
    if(welcomeAt!==null&&card.motion==='live'&&card.design?.pulse!==3){
      renderSky(ctx,w,h,card,time,{...props,landing:time-welcomeAt});
    }else renderSky(ctx,w,h,card,time,props);
  }
  function point(e){
    const r=air.getBoundingClientRect();
    // Measure a stroke against its starting frame, even when the subject
    // moves closer during the turn. Otherwise the finger feeds back into yaw.
    const v=held?.frame??(latest?
      subjectFrame(latest.card,latest.props.view,latest.props.bearing):
      frameFor(air.width,air.height,panel.dataset.making==='arrange',fullView()));
    return {frame:v,x:((e.clientX-r.left)*air.width/r.width-v.x)/v.size,
      y:((e.clientY-r.top)*air.height/r.height-v.y)/v.size,size:v.size*r.width/air.width};
  }
  function glow(pt,hand){
    const prev=trails.at(-1),join=hand&&prev?.hand&&t-prev.time<.13&&Math.hypot(pt.x-prev.x,pt.y-prev.y)<.21;
    if(trails.length>=20)trails.splice(Math.max(0,trails.findIndex(e=>e.hand)),1);
    trails.push({x:pt.x,y:pt.y,hand,time:t,life:hand?.55:2.12,dx:join?pt.x-prev.x:0,dy:join?pt.y-prev.y:0});
  }
  function pendant(pt){
    if(!latest||!inPicture(latest.card)||!latest.props.photos.length)return null;
    const {card,props,time}=latest,span=Math.min(1.04,air.width*.94/pt.frame.size);
    const yaw=props.bearing,mount=mountFrame(card,yaw,time);
    const clock=props.still||card.motion==='still'?3.6:time*timeRate(card);
    const index=hitPendant(card,props.photos,clock,pt.x/span+.5-mount.x,
      (pt.y/span-mount.y)*1.5+.5,20/(pt.size*span),yaw,mount);
    if(index<0)return null;
    const grip=panel.dataset.receiver?null:gripPendant(card,props.photos,index,mount,yaw,clock);
    return {index,card,clock,original:card.pins,grip,span};
  }
  function cancel(){
    const photo=held?.photo;
    if(photo?.grip&&blocked){
      if(photo.original)photo.card.pins=photo.original;
      else delete photo.card.pins;
      redraw();
    }
    dial.release(t);held=null;blocked=false;press=null;
  }
  button.addEventListener('pointerdown',e=>{
    if(held||!active()||e.button!==0||!e.isPrimary)return;
    const p=point(e);
    held={...p,photo:pendant(p),last:p.x,id:e.pointerId,at:e.timeStamp,travel:0,angle:dial.grab(t)};
    press=!quiet&&!held.photo?{x:p.x,y:p.y,time:t}:null;
    blocked=false;button.setPointerCapture(e.pointerId);
  });
  function track(e,final=false){
    if(!active()||!e.isPrimary)return;
    const p=point(e);
    if(!final&&!held?.photo&&(!trails.length||t-trails.at(-1).time>.027))glow(p,true);
    if(!held||e.pointerId!==held.id)return;
    const dx=p.x-held.x,dy=p.y-held.y;
    if(!blocked&&Math.hypot(dx,dy)*p.size<(e.pointerType==='touch'?8:5))return;
    if(!blocked&&Math.abs(dy)>Math.abs(dx)*1.35&&!held.photo&&(!press||t-press.time<=holdTime)){
      held.vertical=true;
    }
    if(held.vertical){blocked=true;return;}
    if(press){
      if(t-press.time>holdTime&&Math.abs(dy)>Math.abs(dx)*1.35){press.x=p.x;press.y=p.y;blocked=true;return;}
      press=null;
    }
    blocked=true;
    if(held.photo){
      const {card,grip,span}=held.photo;
      if(grip){card.pins=grip(dx/span,dy/span);redraw();}
      return;
    }
    if(p.x===held.last)return;
    held.travel=stroke(held.travel,p.x-held.last,e.timeStamp-held.at);
    held.last=p.x;held.at=e.timeStamp;
    dial.drag(held.angle+dx*5,t);
    redraw();
  }
  button.addEventListener('pointermove',track);
  keepNextTap(button,()=>held&&blocked&&!held.vertical);
  // Holding still opens the same invitation as a tap. Panning the
  // stardust, spinning the object and moving photographs stay independent.
  function settle(){
    if(!fullView()&&!panel.dataset.reading&&!panel.dataset.receiver&&panel.dataset.making==='scene'&&!$('stir').hidden)$('stir').click();
  }
  button.addEventListener('pointerup',e=>{
    if(e.pointerId!==held?.id)return;
    track(e,true);
    const coast=blocked&&!held.vertical&&!held.photo&&!press&&!quiet&&e.timeStamp-held.at<85;
    dial.release(t,coast?held.travel:0);
    if(held.photo){
      const {index}=held.photo;
      const tap=!blocked;
      held=null;blocked=true;
      if(tap)$('look-photos').dispatchEvent(new CustomEvent('inspect',{detail:index}));
      return;
    }
    if(held.vertical){held=null;press=null;blocked=true;return;}
    if(press&&(blocked||t-press.time>holdTime+.103)){
      if(!blocked)settle();
      press.end=t;held=null;blocked=true;redraw();return;
    }
    press=null;
    if(!blocked){
      const p=point(e);
      if(panel.dataset.receiver||panel.dataset.reading||fullView()){blocked=true;glow(p,false);$('stir').dispatchEvent(new Event('illuminate'));}
      else glow(p,false);
    }
    held=null;
  });
  for(const type of ['lostpointercapture','pointercancel'])button.addEventListener(type,e=>{
    if(held?.id===e.pointerId)cancel();
  });
  for(const name of ['resize','blur'])window.addEventListener(name,()=>{if(held)cancel();});
  button.oncontextmenu=e=>{if(press)e.preventDefault();};
  button.onclick=e=>{
    if(!blocked||!e.detail){
      if(fullView()||panel.dataset.receiver||panel.dataset.reading||panel.dataset.making==='arrange')$('stir').dispatchEvent(new Event('illuminate'));
      else $('stir').click();
    }
    blocked=false;
  };
  function releaseSpace(){
    if(!press?.keyboard||press.end!==undefined)return;
    if(t-press.time>holdTime+.103){
      press.end=t;
      settle();redraw();
    }else{
      press=null;
      button.click();
    }
  }
  button.onkeyup=e=>{
    if(e.code!=='Space'||!press?.keyboard)return;
    e.preventDefault();releaseSpace();
  };
  button.onblur=()=>{if(press?.keyboard)press=null;};
  button.onkeydown=e=>{
    if(e.code==='Space'&&!quiet&&!held){
      e.preventDefault();e.stopPropagation();
      if(!e.repeat)press={time:t,x:0,y:0,keyboard:true};
      return;
    }
    if(!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;
    e.preventDefault();e.stopPropagation();
    dial.step(t,e.key==='Home'?0:e.key==='ArrowLeft'?-1:1,quiet);
    redraw();
  };
  face.onclick=()=>{
    if(face.dataset.home==='true')dial.step(t,0,quiet);
    else if(quiet)dial.step(t,1,true);
    else dial.revolve(t);
    redraw();
  };
  function restart(){
    delivery.end();
    start=t;welcomeAt=null;trails=[];dial.reset();press=null;redraw();
  }
  async function save(edge){
    if(!latest)return null;
    const {time,props}=latest,card={...latest.card},ratio=air.clientWidth/air.clientHeight;
    const result=document.createElement('canvas');
    result.width=Math.round(edge*Math.min(1,ratio));result.height=Math.round(edge*Math.min(1,1/ratio));
    const {width:w,height:h}=result,ctx=result.getContext('2d',{alpha:false});
    const view=frameFor(w,h,false,true);
    const sky=await skyImage(card);
    ground(ctx,w,h,card,sky,view,await vapour());
    renderSky(ctx,w,h,card,time,{...props,live:false,pulse:0,painted:sky?.src?.endsWith(skySource(card))??false,art:await pigments(card.id),loaded:0,start:Math.min(props.start,time-2.8),small:false,view,groundView:view,arrange:false,print:true});
    return result;
  }
  function leave(){
    delivery.end();
    const card=latest?.card;
    if(!card||card.id!==id||!view||!art||!asset||!image?.src?.endsWith(asset)||
      card.design?.view||card.motion!=='live'||quiet||!air.width||!air.height)return;
    // Only public brushes, never the card, photographs or their placement.
    return {id,at:Math.max(t-3.6,0),shot:departure(id,air.width,air.height,view),
      paint:{art,paper:image,haze:mist,painted:true}};
  }
  return {active,draw,open,save,delivery,restart,continueFrom,leave};
}
