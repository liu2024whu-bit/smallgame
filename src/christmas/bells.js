import { SCENE_ART } from '../data/assets.js';
import { CARDS, inTune, ringBell, placeBell } from '../puzzles/christmas.js';
import { bindBellOrder, bindPhotoBells } from './bell-order.js';

// A handwritten note is always text, including names that resemble markup.
export function createPaper({greeting,note,signature,reply,year=false,edition='Merry Christmas'}){
  const paper=document.createElement('dialog');
  paper.id='letter';
  paper.classList.toggle('first-snow',year);
  paper.setAttribute('aria-labelledby','greeting');
  paper.innerHTML=`<article>
    <button id="close" aria-label="收起信纸" autofocus>×</button>
    <p class="edition" lang="en"></p>
    <h2 id="greeting"></h2>
    <div class="handwriting"></div>
    <p class="postscript"></p>
    <footer><button id="fold">收好这封信</button><button id="answer">我也写一封</button></footer>
  </article>`;
  paper.querySelector('.edition').textContent=edition;
  paper.querySelector('#greeting').textContent=greeting;
  for(const line of note.trim().split(/\n+/).filter(Boolean)){
    const p=document.createElement('p');
    p.textContent=line;
    paper.querySelector('.handwriting').append(p);
  }
  paper.querySelector('.postscript').textContent=signature||'';
  paper.querySelector('#answer').onclick=reply;
  paper.querySelector('#close').onclick=paper.querySelector('#fold').onclick=()=>paper.close();
  document.body.append(paper);
  return paper;
}

// One set of prints, gestures and clues for the house and for mailed letters.
// The caller decides whether this particular melody should ever be saved.
export function bindBells(state,{finish,save=()=>{},cue,animated}){
  const $=id=>document.getElementById(id);
  const names=order=>order.map(id=>CARDS.find(card=>card.id===id).name);
  const focus=id=>$(id).focus({preventScroll:true});

  function showOrder(){
    const order=names(state.order);
    const buttons=$('score').children;
    for(const [i,card] of CARDS.entries()){
      const at=state.order.indexOf(card.id);
      const ring=$('ring-'+card.id);
      ring.setAttribute('aria-pressed',at!==-1);
      ring.querySelector('small').textContent=at===-1?'摇铃':'第'+'一二三四'[at]+'声';
      ring.ariaLabel=at===-1?card.name+'摇铃':'取下'+card.name+'的铃铛';
      buttons[i].dataset.bell=state.order[i]??'';
      buttons[i].disabled=!order[i];
      buttons[i].textContent=order[i]??['Ⅰ','Ⅱ','Ⅲ','Ⅳ'][i];
      buttons[i].ariaLabel='第'+(i+1)+'声'+(order[i]?'，取下'+order[i]:'，空');
    }
    $('clear').disabled=!order.length;
    const busy=order.length===CARDS.length&&!inTune(state.order);
    $('feedback').textContent=busy?'听起来还差一点。换个顺序呢？':
      order.length>1?'左右拖能换位置，轻碰就能取下。':
      order.length?'第一声响了，接下来呢？':
      state.flipped.length?'照片下的铃铛，轻碰或拖过来都行。':'照片背后，露出了一点字迹。';
    $('notice').textContent=(order.length?order.join('、')+'。':'')+$('feedback').textContent;
  }
  function flip(card){
    const photo=$('photo-'+card.id), back=state.flipped.includes(card.id);
    photo.setAttribute('aria-pressed',back);
    photo.ariaLabel=card.name+(back?'，'+card.line+' 翻回正面':'，翻看背面');
  }
  function select(id){
    const order=ringBell(state.order,id);
    arrange(order,order.indexOf(id));
  }
  function arrange(order,note){
    state.order=order;
    if(inTune(order)){
      state.opened=false;
      finish();
    }else{
      if(note>=0)cue('note',CARDS.findIndex(card=>card.id===order[note]));
      showOrder();
      if(note>=0&&animated()){
        const bell=$('score').children[note];
        bell.animate([{transform:'translateY(-5px) rotate(-6deg)'},{transform:'translateY(1px) rotate(3deg)'},{transform:'none'}],{duration:360,easing:'ease-out'});
      }
    }
    save();
  }

  for(const [i,card] of CARDS.entries()){
    const print=document.createElement('div');
    print.className='print';
    print.dataset.bell=card.id;
    print.innerHTML=`<button class="photo" id="photo-${card.id}"><img src="${SCENE_ART[card.id]}" loading="lazy" alt=""><span>${card.line}</span></button>
      <button class="ring" id="ring-${card.id}">${card.name}<small></small></button>`;
    $('photos').append(print);
    flip(card);
    $('photo-'+card.id).onclick=()=>{
      state.flipped=state.flipped.includes(card.id)
        ? state.flipped.filter(id=>id!==card.id) : [...state.flipped,card.id];
      flip(card);showOrder();save();
    };
    $('ring-'+card.id).onclick=()=>select(card.id);
    const slot=document.createElement('button');
    slot.onclick=()=>{
      if(!state.order[i])return;
      const id=state.order[i];select(id);focus('ring-'+id);
    };
    $('score').append(slot);
  }
  bindPhotoBells($('photos'),$('score'),{
    place(id,index){
      const order=placeBell(state.order,id,index);
      if(order!==state.order)arrange(order,order.indexOf(id));
    },
  });
  bindBellOrder($('score'),{
    read:()=>state.order,
    commit(order,to){
      arrange(order,to);
      if(state.opened)$('score').children[to].focus({preventScroll:true});
    },
  });


  $('clear').onclick=()=>{state.order=[];showOrder();save();focus('photo-'+CARDS[0].id);};
  function reset(){
    state.order=[];state.flipped=[];state.delivered=false;
    CARDS.forEach(flip);
    showOrder();
  }
  return {showOrder,reset};
}
