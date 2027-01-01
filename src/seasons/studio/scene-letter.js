import {visibleCrop} from '../photos/layout.js';
import {printedPhotos} from './design.js';

// A letter borrows only the quiet half of the landscape. The uncut plate
// and its original hit targets move together for a sender's optional puzzle.
export function sceneLetter($,{save,reply,inspect,listen,stop},radio){
  const root=$('studio'),page=$('scene-note'),search=$('scene-search');
  const prose=$('letter-lines'),pictures=$('letter-photos'),title=$('scene-title');
  const art=$('art'),clue=$('clue'),music=$('read-music');
  let returnHere;
  function more(){
    const unread=prose.scrollHeight-prose.clientHeight-prose.scrollTop;
    prose.classList.toggle('continues',unread>5);
  }
  prose.addEventListener('scroll',more,{passive:true});
  const measure=new ResizeObserver(more);
  for(const block of [prose,...prose.children])measure.observe(block);

  function close(focus=false){
    if(!root.dataset.reading)return false;
    if(!search.hidden){
      $('message').before(art);
      $('print-sheet').append(clue);
      search.hidden=clue.hidden=true;
    }
    if(!page.hidden){
      if(music.parentElement===$('scene-sound'))stop();
      page.hidden=true;
      pictures.replaceChildren();
      for(const key of ['title','to','body','from'])$('letter-'+key).textContent='';
    }
    $('projection').append(music);
    delete root.dataset.reading;
    radio.dim(false);
    if(focus)(returnHere?.offsetWidth?returnHere:title).focus({preventScroll:true});
    returnHere=null;
    return true;
  }
  function puzzle(skip,local=false){
    $('close-search').hidden=!local;
    root.dataset.reading='search';
    $('scene-print').append(art,clue);
    art.style.cssText='';
    clue.style.top='';
    search.hidden=clue.hidden=false;
    $('read-now').onclick=skip;
  }
  function photo(item,i){
    const button=document.createElement('button');
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=180;
    const {x,y,side}=visibleCrop(item);
    canvas.getContext('2d').drawImage(item.photo,x,y,side,side,0,0,180,180);
    button.setAttribute('aria-label','放大第'+(i+1)+'张照片');
    button.append(canvas);button.onclick=()=>inspect(i);
    return button;
  }
  function read(data,canReply,focus){
    close();
    const {card,photos}=data;
    returnHere=focus;
    root.dataset.reading='letter';
    radio.dim(true);
    const heading=card.title.trim();
    $('letter-title').textContent=[...heading].length>7?heading:'';
    $('letter-to').textContent=card.to.trim();
    $('letter-body').textContent=card.note.trim().replace(/\n{3,}/g,'\n\n');
    $('letter-from').textContent=card.from.trim();
    prose.dataset.face=card.face||0;
    pictures.replaceChildren(...(printedPhotos(card)?photos.map(photo):[]));
    $('letter-reply').hidden=!canReply;
    if(card.tune){
      $('scene-sound').append(music);
      listen();
    }
    page.hidden=false;
    prose.scrollTop=0;
    more();
    prose.focus({preventScroll:true});
  }
  $('put-away').onclick=()=>close(true);
  $('letter-reply').onclick=reply;
  $('letter-save').onclick=save;
  return {read,close,puzzle};
}
