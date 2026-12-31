import {maxShots,shot,sequence} from '../seasons/gallery/score.js';
import {petals} from '../seasons/gallery/blossoms.js';
import {layer} from '../seasons/gallery/pigment.js';
import {shell} from '../seasons/gallery/pyrotechnics.js';

// Shares the live postcard. No duplicate sky, editor, or copy of a photo.
export function sparkEditor($,change,replay){
  const canvas=$('card-preview'),tray=$('spark-samples'),line=$('spark-caption');
  const undo=$('spark-remove'),again=$('spark-again');
  let score,previous,selected=-1,active=false;
  function feedback(){
    const count=score?.length||0;
    undo.disabled=again.disabled=!count;
    line.textContent=!count?'想把第一朵烟花放在哪儿？点一下画里的夜空吧。':
      count===maxShots?'八朵都齐了，等零点一起看。':'已经放了'+count+'朵。挨着点两下，它们就一起开。';
    for(const [i,b] of [...tray.children].entries())b.setAttribute('aria-pressed',i===selected+1);
  }
  function sample(name,i){
    const btn=document.createElement('button'),ink=document.createElement('canvas');
    btn.type='button';ink.width=ink.height=148;ink.setAttribute('aria-hidden','true');
    const p=layer(ink.getContext('2d'),148,148,null,1.6);p.miniature=true;
    if(i<0)for(let k=0;k<3;k++)shell(p,[.29,.72,.53][k],[.35,.47,.25][k],1.15,k*2,172,.99);
    else shell(p,.5,i===0?.335:.434,i===4?1.62:1.43,i,268,.99);
    btn.append(ink,name);
    btn.onclick=()=>{selected=i;feedback();};
    tray.append(btn);
  }
  function put(x,y){
    const n=score?.length||0;
    if(n>=maxShots)return;
    const now=performance.now();
    const wait=n?previous==null?.6:(now-previous)/1000:0;
    previous=now;
    score=[...score||[],shot(x,Math.min(.69,y),wait,selected<0?n%petals.length:selected)];
    change();feedback();
    replay(sequence(score,0).at(-1).at);
  }
  canvas.addEventListener('click',e=>{
    if(!active||$('card-fields').disabled)return;
    const r=canvas.getBoundingClientRect();
    if(!e.detail)return put(.18+((score?.length||0)*.27)%.67,.24);
    put((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
  });
  canvas.addEventListener('keydown',e=>{
    if(!active||!['Enter',' '].includes(e.key))return;
    e.preventDefault();if(!e.repeat)canvas.click();
  });
  again.onclick=()=>replay(0);
  undo.onclick=()=>{
    score=score.length>1?score.slice(0,-1):undefined;
    previous=null;feedback();change();replay(null);
  };
  const label=canvas.getAttribute('aria-label');
  return {
    get active(){return active;},
    get score(){return score;},
    reset(imported){score=imported;selected=-1;previous=null;feedback();},
    toggle(value){
      active=value;previous=null;canvas.classList.toggle('sparking',active);
      if(active){
        if(!tray.children.length)['轮换',...petals].forEach((name,k)=>sample(name,k-1));
        canvas.setAttribute('role','button');canvas.tabIndex=0;
        canvas.setAttribute('aria-label','点夜空放烟花，或用回车、空格轮流点亮不同位置');
        feedback();
      }else{
        canvas.removeAttribute('role');canvas.removeAttribute('tabindex');
        canvas.setAttribute('aria-label',label);
      }
    }
  };
}
