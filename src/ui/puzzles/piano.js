import {viewControl} from '../view-control.js';
import {ASSETS,MOTIFS} from '../../data/assets.js';
import {PIANO_TOUCH_CAMERAS,PIANO_FRAGMENTS,PIANO_FRAGMENT_WIDTH,PIANO_WHITE_NOTES,PIANO_BLACK_NOTES,PIANO_WHITE_BACK,PIANO_WHITE_FRONT,PIANO_BLACK_POLYGONS,pianoNoteName,pianoScaleNumber,pianoKeyboardLabel} from '../../data/piano.js';
import {atlas} from '../dom.js';

function mark(name,side){
 return name?`<span class="piano-seam ${side}">${atlas('motifs',MOTIFS[name])}</span>`:`<small class="piano-seal ${side}">${side==='left'?'起':'止'}</small>`;
}
function fragment(p,id,slot,passive){
 const spec=PIANO_FRAGMENTS[id],face=p.faces[id],correct=face===spec.face;
 const paper=atlas('invitation',3,{className:'piano-paper-stock'});
 const ink=side=>`${paper}${mark(spec.left,'left')}${mark(spec.right,'right')}<span class="piano-note-ink ${side===spec.face?'':'ink-through'}">${spec.notes.map(n=>`<b>${pianoScaleNumber(n)}</b>`).join('')}</span>`;
 return `<button class="piano-fragment" data-piano-fragment="${id}" data-piano-slot="${slot}" data-focus="piano-fragment-${id}" aria-label="第${slot+1}段琴谱，${correct?'字迹朝上':'纸背透着字迹'}，${spec.notes.map(pianoScaleNumber).join('、')}" style="left:${400+slot*PIANO_FRAGMENT_WIDTH}px;width:${PIANO_FRAGMENT_WIDTH}px" ${passive?'disabled':''}>
  <span class="piano-card-turner" data-piano-face="${id}" style="transform:perspective(800px) rotateY(${face*180}deg)">
   <span class="piano-card-front">${ink(0)}</span><span class="piano-card-back">${ink(1)}</span>
  </span></button>`;
}

export function pianoKeyLayout(){
 const white=PIANO_WHITE_NOTES.map((note,i)=>{
  const l=PIANO_WHITE_FRONT[i],r=PIANO_WHITE_FRONT[i+1];
  return {note,black:false,polygon:[[PIANO_WHITE_BACK[i],548],[PIANO_WHITE_BACK[i+1],548],[r,665],[r,711],[l,711],[l,665]]};
 });
 const black=PIANO_BLACK_NOTES.map((note,i)=>({note,black:true,polygon:PIANO_BLACK_POLYGONS[i]}));
 return [...white,...black].sort((a,b)=>a.note-b.note);
}

function numeral(note){
 const dots='·'.repeat(Math.floor(note/12));
 return pianoScaleNumber(note)+(dots?`<i>${dots}</i>`:'');
}
function keys(camera){
 const [left,,width]=camera;
 return pianoKeyLayout().map(({note,black,polygon})=>{
  const xs=polygon.map(p=>p[0]),ys=polygon.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
  if(x+w<=left||x>=left+width)return '';
  const clip=polygon.map(([a,b])=>(a-x)+'px '+(b-y)+'px').join(',');
  const center=(polygon[2][0]+polygon[4][0])/2-x;
  const label=pianoKeyboardLabel(note);
  return `<button class="piano-key ${black?'piano-black':'piano-white'}" data-piano-note="${note}" data-focus="piano-key-${note}" aria-label="${pianoNoteName(note)}" aria-keyshortcuts="${label}" title="${pianoNoteName(note)} · ${label}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;clip-path:polygon(${clip});--mark-x:${center}px">
    <span class="piano-key-paint"><img src="${ASSETS.pianoNear}" alt="" draggable="false" style="left:${-x}px;top:${-y}px">${black?'':`<span class="piano-key-number">${numeral(note)}</span>`}<kbd>${label}</kbd></span></button>`;
 }).join('');
}

function phraseNotes(played){
 return played.map(n=>`<span title="${pianoNoteName(n)}" aria-label="${pianoNoteName(n)}">${numeral(n)}</span>`).join('');
}

// A key press only changes the phrase. Keep the keybed and active touches alive.
export function updatePianoPhrase(root,p,move){
 if(!['play','clear','submit'].includes(move)||p.opened)return false;
 const model=root.querySelector('[data-piano-model]'),feedback=root.querySelector('[data-piano-feedback]');
 if(!model||!feedback)return false;
 model.dataset.pianoPlayed=p.played.join(',');
 root.querySelector('.piano-phrase').innerHTML=phraseNotes(p.played);
 feedback.textContent=move==='submit'?'踏板又弹了回来。':'';
 const clear=root.querySelector('[data-piano-clear]');
 if(!p.played.length&&document.activeElement===clear)model.querySelector('.piano-key')?.focus({preventScroll:true});
 clear.disabled=!p.played.length;
 root.querySelector('[data-action="undo"]').disabled=false;
 return true;
}

function views(camera,done){
 const buttons=[['whole','全琴'],['low','低音'],['high','高音']].map(([id,name])=>
  `<button class="quiet-button" data-piano-camera="${id}" data-focus="piano-camera-${id}" aria-pressed="${camera===id}">${name}</button>`);
 if(camera!=='whole'&&!done)buttons.push('<button class="quiet-button" data-piano-pedal data-focus="piano-touch-pedal">踏板</button>');
 return `<nav class="piano-touch-views" aria-label="钢琴取景">${buttons.join('')}</nav>`;
}

function controls(p,done,back){
 if(done)return `<div class="piano-reading">
  ${viewControl('生日快乐','data-piano-song data-focus="piano-song" aria-pressed="false"','music')}
  <span class="piano-song-caption" data-piano-song-caption role="status">还可以弹一段，回头听听。</span>
  ${viewControl('听听刚才','data-piano-echo data-focus="piano-echo" aria-pressed="false" disabled','play')}
 </div>`;
 return `<div class="piano-reading">
  ${viewControl(back?'翻回来':'谱架背面',`data-action="piano-score-back" aria-pressed="${back}"`,'book')}
  <div class="piano-score"><span class="piano-phrase" role="status" aria-label="刚才弹过的音">${phraseNotes(p.played)}</span><span role="status" data-piano-feedback></span></div>
  ${viewControl('重新弹',`data-piano-clear ${p.played.length?'':'disabled'}`,'undo')}
 </div>`;
}
export function renderPiano(p,{state,view={}}){
 const done=state.solved.includes('piano'),back=!done&&!!view.pianoBack;
 const name=back||!PIANO_TOUCH_CAMERAS[view.pianoCamera]?'whole':view.pianoCamera,camera=PIANO_TOUCH_CAMERAS[name],[,,w,h]=camera;
 const pages=back?'<span class="piano-verso">回声从最后一个音开始，<br>比原来的琴声高了一层。</span>':p.order.map((id,slot)=>fragment(p,id,slot,done)).join('');
 const note=done?`<button class="piano-encore-note" data-piano-letter data-focus="piano-letter" aria-label="琴腹里的短笺" aria-expanded="${!!view.pianoLetter}">${view.pianoLetter?'生日快乐。':'有张短笺'}</button>`:'<button class="piano-pedal" data-piano-pedal data-focus="piano-pedal" aria-label="轻试琴下的踏板"></button>';
 return `<div class="piano-workbench" data-button-taps data-piano-zoom="${name}">
  ${views(name,done)}
  <div class="piano-viewport" style="--piano-aspect:${w/h}">
   <div class="piano-world" data-source-camera="${camera}" data-piano-model data-piano-open="${done}" data-piano-played="${p.played.join(',')}">
    <img class="piano-case-paint" src="${done?ASSETS.pianoDone:ASSETS.pianoNear}" alt="${done?'琴腹的小盖板打开了，里面露出一页纸':'两八度小钢琴，琴谱夹在谱架上，黄铜踏板连在琴底'}" draggable="false">
    ${name==='whole'?pages:''}${keys(camera)}${name==='whole'?note:''}
   </div>
  </div>
  ${controls(p,done,back)}
  <details class="piano-keyboard" data-fold="piano-keyboard"><summary>电脑键位</summary><span class="sr-only">低音 Z S X D C V G B H N J M，高音 Q 2 W 3 E R 5 T 6 Y 7 U I。</span></details>
  <span class="sr-only">四段纸谱可以拖动换位，轻点翻面，也可聚焦后用左右方向键换位、空格翻面。琴键用鼠标或回车弹奏，左右方向键逐音移动，不用限时，不需要听辨音高。</span>
 </div>`;
}
