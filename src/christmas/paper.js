import { hasBrushGlyphs } from './lettering.js';
import { HEADINGS,yearCard,springCard } from './stationery.js';
import { illustrate,keepsake } from './paper-art.js';

function showImage(file,theme){
  const preview=document.createElement('dialog');
  const url=URL.createObjectURL(file);
  preview.id='souvenir';
  preview.setAttribute('aria-label','信纸原图');
  preview.innerHTML='<figure><img alt="信纸和插画"></figure><footer><button autofocus>返回</button><p>长按图片可以保存</p><a>存原图</a></footer>';
  const link=preview.querySelector('a');
  link.href=preview.querySelector('img').src=url;
  link.download=theme==='spring'?'花灯迎春.png':theme==='newyear'?'零点来信.png':'雪夜来信.png';
  const touch=matchMedia('(pointer:coarse)').matches||/MicroMessenger/i.test(navigator.userAgent);
  preview.querySelector('p').hidden=!touch;
  link.hidden=/MicroMessenger/i.test(navigator.userAgent);
  preview.querySelector('button').onclick=()=>preview.close();
  preview.onclose=()=>{
    preview.remove();
    setTimeout(()=>URL.revokeObjectURL(url),15000);
  };
  document.body.append(preview);
  preview.showModal();
  if(!touch)link.click();
}

export function paperFields(fields,note){
  const year=yearCard(fields);
  const [name,edition]=HEADINGS[fields.heading];
  return {year,...(springCard(fields)?{spring:true}:{}),edition,greeting:fields.recipient?'给 '+fields.recipient:name,
    note:note||fields.wish||name,signature:fields.signature};
}

// The house, the sample invitations and the sender's preview use the
// same sheet. Personal salutations and the body are always plain text.
export function createPaper({greeting,note,signature,reply,year=false,spring=false,edition='Merry Christmas'}){
  const theme=spring?'spring':year?'newyear':'christmas';
  const paper=document.createElement('dialog');
  paper.id='letter';
  let session=0;
  paper.classList.toggle('first-snow',year||spring);
  paper.setAttribute('aria-labelledby','greeting');
  paper.innerHTML='<article tabindex="0" aria-label="信纸" autofocus>'+
    '<div class="letter-page">'+
      '<header><p class="edition" lang="en"></p><h2 id="greeting"></h2></header>'+
      '<div class="handwriting"></div><p class="postscript"></p>'+
      '<canvas class="vignette" aria-hidden="true"></canvas>'+
    '</div></article>'+
    '<footer><button id="fold">收好</button><button id="keep-note" aria-haspopup="dialog">存信纸</button><button id="answer">我也写一封</button></footer><p class="paper-status" role="status"></p>';
  const find=s=>paper.querySelector(s);
  const sheet=find('article');
  const page=find('.letter-page');
  page.classList.toggle('midnight',year);
  page.classList.toggle('spring-paper',spring);
  if(spring)find('.edition').lang='zh-CN';
  const art=illustrate(page,theme);
  const keep=find('#keep-note'),status=find('.paper-status');
  keep.onclick=async()=>{
    if(keep.disabled)return;
    const active=session;
    keep.disabled=true;keep.textContent='冲印中';
    status.textContent='';
    try{
      const file=await keepsake(page,theme);
      if(file&&paper.open&&active===session)showImage(file,theme);
    }catch{
      if(active===session)status.textContent='画纸还没铺好，稍后可以再试。';
    }finally{
      keep.disabled=false;keep.textContent='存信纸';
    }
  };
  paper.addEventListener('close',()=>{
    if(paper.open)return;
    art.hide();paper.remove();
  });
  find('.edition').textContent=edition;
  const title=find('#greeting');
  title.textContent=greeting;
  if(!hasBrushGlyphs(greeting))title.className='salutation';
  const body=find('.handwriting');
  for(const line of note.trim().split(/\r?\n/)){
    const p=document.createElement('p');
    // Give a Chinese phrase the chance to move intact to the next line.
    // An unusually long word can still wrap on a small phone.
    for(const phrase of line.match(/[^，。？！、；]*[，。？！、；]+|[^，。？！、；]+$/gu)||[]){
      if(!phrase)continue;
      const span=document.createElement('span');
      if(phrase.length<=14&&/[，。？！、；]$/.test(phrase))span.className='phrase';
      span.textContent=phrase;
      p.append(span);
    }
    body.append(p);
  }
  find('.postscript').textContent=signature||'';
  const respond=find('#answer');
  if(reply)respond.onclick=reply;
  else {respond.hidden=true;find('#fold').textContent='接着写';}
  find('#fold').onclick=()=>paper.close();
  let outside=false;
  paper.onpointerdown=e=>{outside=e.target===paper;};
  paper.onclick=e=>{if(outside&&e.target===paper)paper.close();};
  let played=false;
  paper.present=moving=>{
    if(paper.open)return;
    session++;
    paper.classList.toggle('arriving',!played&&moving);
    paper.classList.toggle('quiet',!moving);
    status.textContent='';
    document.body.append(paper);
    paper.showModal();art.show();
    sheet.scrollTop=0;
    played=true;
  };
  return paper;
}
