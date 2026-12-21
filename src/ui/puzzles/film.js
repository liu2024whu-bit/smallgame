import {viewControl} from '../view-control.js';
import {ASSETS} from '../../data/assets.js';
import {FILM_SIZE as SIZE,FILM_CLOSED_SIZE,FILM_NAMES,FILM_WINDOWS as W,FILM_PAPER as P,FILM_CAMERAS,FILM_REWARD_CAMERA,FILM_SOURCE,FILM_PLACEMENT,filmRoomBounds} from '../../data/film.js';
import {filmEnds,filmContinuity,FRAME_PERFORATIONS} from '../../puzzles/film.js';
import {reelPosition} from '../../services/film-player.js';
import {filmPose} from '../../services/film-pose.js';
import {sceneSource} from '../scene-source.js';
import {atlas,motif,itemSprite,escape,icon} from '../dom.js';

const place=([x,y,w,h])=>`left:${x/SIZE*100}%;top:${y/SIZE*100}%;width:${w/SIZE*100}%;height:${h/SIZE*100}%;`;
export const filmPaper=(index,angle=0,style='')=>`<span class="film-paper" style="${style}"><span class="film-paper-turn" style="transform:rotateY(${angle}deg)"><span class="film-paper-side">${atlas('filmPaper',index,{label:''})}</span><span class="film-paper-side film-paper-back">${atlas('filmPaper',index+4,{label:''})}</span></span></span>`;
const centered=([x,y,w,h])=>place([x+w/2,y+h/2,w,h]);
const pose=faces=>faces.map((v,i)=>filmPaper(i,v*180,`left:${i*24+4}%`)).join('');
export function filmMiniature(){const {left,top,width,foot,roll}=FILM_PLACEMENT,[w,h]=FILM_CLOSED_SIZE;return `<span class="world-film-case" style="left:${left}%;top:${top}%;width:${width}%;transform-origin:${foot[0]/w*100}% ${foot[1]/h*100}%;rotate:${roll}deg" inert aria-hidden="true">${atlas('filmClosed',0,{label:''})}</span>`;}
export const filmHoles=id=>`<span class="film-registration" aria-label="${FRAME_PERFORATIONS[id]}个定位孔">${Array.from({length:FRAME_PERFORATIONS[id]},()=>atlas('filmParts',3,{label:''})).join('')}</span>`;
export function filmContact(id){
 const ends=filmEnds(id);
 return `<span class="film-carrier">${atlas('filmParts',0,{label:''})}</span><span class="film-end film-end-first">${pose(ends.before)}</span><span class="film-end film-end-last">${pose(ends.after)}</span>`;
}
function clip(id,p,active,selected,detail=false){
 const contact=filmContact(id);
 return `<div class="${detail?'film-selected-clip':'film-frame '+(selected?'frame-inspecting':'')}" ${detail?`data-film-sample="${id}"`:`data-film-clip="${id}" data-focus="film-clip-${id}" ${active?'tabindex="0"':''}`} aria-label="第${id+1}段胶片${detail?'的两端':'，可拖动，Alt和方向键也能调序'}"><small class="frame-number">${['Ⅰ','Ⅱ','Ⅲ'][id]}</small><button class="film-inspect" data-film-inspect="${id}" data-focus="${detail?'film-sample':'film-inspect-'+id}" aria-label="放映第${id+1}段胶片" title="单独放这一段">${contact}</button>${filmHoles(id)}<span class="film-feed" style="left:${p.reverse[id]?80:20}%">${atlas('filmParts',1,{label:''})}${active?`<button class="film-direction" data-film-reverse="${id}" data-focus="film-reverse-${id}" aria-label="第${id+1}段换个放映方向，当前从${p.reverse[id]?'右':'左'}端起" aria-pressed="${p.reverse[id]}" title="从另一头放"></button>`:''}</span></div>`;
}
export function filmDetail(id,p){
 const sample=clip(id,p,!p.opened,false,true);
 if(p.opened)return sample;
 const pos=p.order.indexOf(id);
 const shift=(direction,label,side)=>`<button class="film-shift" data-film-shift="${direction}" data-focus="film-shift-${side}" aria-label="${label}" title="${label}" ${pos+direction<0||pos+direction>=p.order.length?'disabled':''}>${icon(side)}</button>`;
 return shift(-1,'往左挪一格','left')+sample+shift(1,'往右挪一格','right');
}
function leaves(p){
 const [x,y,w,h]=W.leaves,H=P.height,width=H*300/440;
 return `<div class="film-leaves" style="${place(W.leaves)}">${p.faces.map((face,i)=>`<span class="film-leaf" style="left:${(P.centers[i]-width/2-x)/w*100}%;top:${(P.base-H*433/440-y)/h*100}%;width:${width/w*100}%;height:${H/h*100}%">${filmPaper(i,face*180)}<button class="film-leaf-hit" data-film-face="${i}" data-focus="film-face-${i}" aria-label="${FILM_NAMES[i]}纸叶，当前${face?'背面':'正面'}" ${p.opened?'disabled':''}></button></span>`).join('')}</div>`;
}
function pocket(p,state){
 if(!p.opened)return `<button class="film-latch" data-film-submit data-focus="film-latch" style="${centered(W.latch)}" aria-label="试试片袋搭扣"></button>`;
 return `<div class="film-pocket-open" style="${place(W.pocket)}">${atlas('filmPocket',1,{label:''})}</div>${!state.collected.includes('pageC')?`<button class="film-reward" data-action="collect-item" data-id="pageC" aria-label="从片袋拿起画页C" style="${place([627,1068,274,80])}"><span class="film-reward-mask">${itemSprite(9)}</span></button>`:''}<div class="film-pocket-lip" style="${place([130,1092,995,117])}">${atlas('filmPocket',2,{label:''})}</div>`;
}
function filmReply(p,owned){
 if(p.opened)return '';
 if(!p.fitted[0])return owned?'三格空位，正好放得下那卷胶片。':'片匣还空着，放映机的片窗里好像有东西。';
 if(!p.attempts)return '';
 const cut=filmContinuity(p.order,p.reverse).joins.indexOf(false);
 return cut===-1?'画面连上了。片尾的纸叶，和匣子里的像吗？':cut===0?'开场就跳了一下。第一片接得上开头吗？':'接缝处跳了一下。花瓣刚才落到哪儿了？';
}
export function renderFilm(p,{state,view={}}){
 if(view.filmOpen===false){
  const painting=`<img class="film-source-backdrop" src="${ASSETS.filmNook}" alt="" draggable="false">${sceneSource(filmMiniature(),FILM_SOURCE)}`;
  const b=filmRoomBounds(),c=FILM_SOURCE,hit=`left:${(b.x-b.width/2-c.left)/c.width*100}%;top:${(b.y-b.height/2-c.top)/c.height*100}%;width:${b.width/c.width*100}%;height:${b.height/c.height*100}%`;
  return `<div class="film-closed" data-button-taps><div class="film-source-viewport">${painting}<button class="film-cover" style="${hit}" data-film-unfold aria-label="打开书架下层的片匣"></button></div><p class="film-cover-caption">${p.opened?'片袋，还在里面。':'一只合着的片匣。'}</p></div>`;
 }
 const mode=(p.fitted[0]||p.opened&&view.filmView==='tail')&&Object.hasOwn(FILM_CAMERAS,view.filmView)?view.filmView:'whole',[x,y,w,h]=p.opened&&mode==='tail'?FILM_REWARD_CAMERA:FILM_CAMERAS[mode];
 const playback=view.filmPlayback,id=playback?.id??-1,phase=playback?.phase??0,figure=filmPose(id,p.reverse[id],phase),mounted=p.fitted[0];
 const status=filmReply(p,state.collected.includes('filmStrip'));
 const detail=mode==='clips'||p.opened&&mode==='tail';
 const backToStrip=mode==='movie'&&view.filmFromClips&&!p.opened;
 const nav=[];
 if(mode!=='whole')nav.push(viewControl(backToStrip?'回到胶片':'回到整匣',`data-film-view="${backToStrip?'clips':'whole'}"`,'zoom-out'));
 if(mounted&&mode==='whole'){
  nav.push(viewControl('细看画面','data-film-view="movie"','zoom-in'));
  if(!p.opened)nav.push(viewControl('胶片和纸叶','data-film-view="clips"','book'));
 }
 return `<div class="film-workbench" data-button-taps data-film-mode="${mode}" data-film-state="${escape(JSON.stringify(p))}"><div class="film-viewport" style="--film-aspect:${w/h};--film-left:${-x/w*100}%;--film-top:${-y/h*100}%;--film-width:${SIZE/w*100}%;--film-height:${SIZE/h*100}%"><div class="film-case">
 <img class="film-body" src="${ASSETS.filmCase}" alt="展开的片匣，底下有三格胶片、四片纸叶和一只片袋" draggable="false">
 <div class="film-movie" style="${place(W.movie)}"><img class="film-cinema" src="${ASSETS.cinema}" alt="石桥上的小黑与伙伴" draggable="false"><div class="film-stage-papers">${figure.angles.map((angle,i)=>filmPaper(i,angle,`left:${i*23+9}%`)).join('')}</div><span class="film-petal" style="top:${7+figure.time*68}%;rotate:${-30+figure.time*90}deg">${motif('petal')}</span>${mode==='whole'&&mounted?'<button class="film-zoom" data-film-view="movie" aria-label="靠近片场"></button>':''}</div>
 <div class="film-clips" style="${place(W.clips)}" ${['movie','tail'].includes(mode)?'inert data-copy-hidden':''}>${mounted?p.order.map(clipId=>clip(clipId,p,!p.opened,clipId===id)).join(''):`<button class="film-empty-slot" data-action="use-direct" data-id="filmStrip" data-tool-target="film-load" aria-label="把胶片放进片匣" ${!state.collected.includes('filmStrip')?'disabled':''}>${atlas('filmParts',2,{label:''})}</button>`}</div>
 <div ${['movie','tail'].includes(mode)?'inert':''}>${leaves(p)}</div><div ${mode==='movie'?'inert':''}>${pocket(p,state)}</div></div></div>
 ${p.opened&&mode!=='movie'?'<p class="film-found-note">雏菊在玫瑰后面。</p>':''}
 ${mode==='movie'&&mounted?`<div class="film-selected-holder">${filmDetail(id<0?p.order[0]:id,p)}</div>`:''}
 <nav class="film-navigation" aria-label="片匣取景">${nav.join('')}</nav>
 <div class="film-transport" ${mounted&&!detail?'':'hidden'}><button class="quiet-button" data-film-play aria-pressed="false" ${!mounted?'disabled':''}>${icon('play')}放一遍</button><span class="film-seek"><span class="film-ticks" aria-hidden="true">${p.order.map(n=>`<span data-film-tick="${n}">${['Ⅰ','Ⅱ','Ⅲ'][n]}</span>`).join('')}</span><input type="range" min="0" max="1" step=".001" value="${reelPosition(p.order,id,phase)}" data-film-seek aria-label="整卷胶片，拖动可逐格看，翻页键换段" ${!mounted?'disabled':''}></span><button class="text-button" data-film-start ${!mounted?'disabled':''}>放整卷</button></div><output class="film-reply" role="status">${status}</output><span class="sr-only">开场时四片纸叶都朝正面。胶片上的铜夹标着起头的一端，可以换到另一端；胶片可以拖动换位，放大后也能用两边的箭头挪动。匣子下方的纸叶能翻面，片袋的搭扣可以试开。观察与放映不会替你改动纸叶。</span></div>`;
}
export function filmInspection(p,context){
 if(context.view?.filmOpen!==false)return null;
 return {title:'片匣',className:'workbench-dialog puzzle-film film-cover-dialog',html:renderFilm(p,context)};
}
