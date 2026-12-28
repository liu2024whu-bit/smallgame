import {layer} from './pigment.js';
import {petals} from './blossoms.js';
import {shell} from './pyrotechnics.js';

export function flowerPicker($){
  const trigger=$('night-pick'),list=$('night-flowers');
  let selected=-1,next=0;
  function show(count){
    next=count%petals.length;
    trigger.textContent=selected<0?'花色':petals[selected];
    trigger.title=selected<0?'下一朵 · '+petals[next]:'烟花 · '+petals[selected];
    trigger.dataset.hue=String(selected<0?next:selected);
  }
  function close(){
    if(list.hidden)return false;
    list.hidden=true;trigger.setAttribute('aria-expanded','false');return true;
  }
  function tile(name,id){
    const option=document.createElement('button');
    option.type='button';
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=138;
    canvas.setAttribute('aria-hidden','true');
    const p=layer(canvas.getContext('2d'),138,138,null,1.6);
    p.miniature=true;
    if(id===-1){
      for(let i=0;i<3;i++)shell(p,[.31,.72,.53][i],[.34,.47,.25][i],1.16,i*2,172,.99);
    }else shell(p,.5,id===0?.335:.434,id===4?1.62:1.43,id,268,.99);
    option.append(canvas,name);
    option.onclick=()=>{
      selected=id;show(next);close();trigger.focus({preventScroll:true});
    };
    list.append(option);
  }
  trigger.onclick=()=>{
    if(close())return;
    if(!list.children.length)['轮换',...petals].forEach((n,i)=>tile(n,i-1));
    for(let i=0;i<list.children.length;i++)list.children[i].setAttribute('aria-pressed',String(selected===i-1));
    list.hidden=false;trigger.setAttribute('aria-expanded','true');
    list.children[selected+1].focus({preventScroll:true});
  };
  $('midnight-sky').addEventListener('keydown',e=>{
    if(list.contains(e.target)&&['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key)){
      e.preventDefault();
      const offset={ArrowLeft:-1,ArrowRight:1,ArrowUp:-3,ArrowDown:3}[e.key];
      const at=Array.from(list.children).indexOf(e.target),n=list.children.length;
      list.children[(at+n+offset)%n].focus({preventScroll:true});
    }
    if(e.key==='Escape'&&close()){e.preventDefault();trigger.focus({preventScroll:true});}
  });
  $('midnight-sky').addEventListener('focusin',e=>{
    if(!list.contains(e.target)&&e.target!==trigger&&e.target!==$('night-sky'))close();
  });
  return {index:count=>selected<0?count%petals.length:selected,close,show,
    reset(){selected=-1;close();show(0);}};
}
