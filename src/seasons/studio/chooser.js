import {backdrop,sceneOf,views} from '../scenes.js';
import {occasion} from '../catalog.js';
import {develop,pigmentsReady} from '../gallery/atmosphere.js';
import {background,colors,theme,themes} from './design.js';

// CSS custom properties can be consumed in a stylesheet one folder below the page.
const landscape=view=>'url("'+new URL(backdrop(view),document.baseURI).href+'")';

// Keep native select behaviour, including type-ahead and the system picker on older phones.
export function decorateField(input,key){
  if(key!=='view'&&key!=='palette')return;
  const sample=(id,n)=>key==='view'?landscape(views[n-1]||sceneOf(id).view):colors[n];
  for(const option of input.options){
    if(key==='view'&&!option.index)continue;
    option.style.setProperty('--sample',sample(null,option.index));
  }
  return id=>{
    if(key==='view')input.options[0].style.setProperty('--sample',sample(id,0));
    input.style.setProperty('--sample',sample(id,input.selectedIndex));
  };
}

export function createChooser($,choose){
  const rail=document.createElement('div');
  rail.className='scene-samples';
  rail.setAttribute('role','group');
  rail.setAttribute('aria-label','布景小样');
  const header=$('look-name').parentElement;
  header.parentElement.after(rail);
  const position=header.querySelector('small');
  let current,selected;
  const samples=themes.map(([label],i)=>{
    const button=document.createElement('button'),canvas=document.createElement('canvas');
    canvas.width=240;canvas.height=160;canvas.setAttribute('aria-hidden','true');
    button.dataset.theme=i;
    button.append(canvas,document.createTextNode(label));
    button.onclick=()=>choose(i);
    rail.append(button);
    return button;
  });
  rail.onkeydown=e=>{
    const i=samples.indexOf(e.target),last=samples.length-1;
    if(i<0||e.altKey||e.ctrlKey||e.metaKey)return;
    const to={ArrowLeft:i?i-1:last,ArrowRight:i<last?i+1:0,Home:0,End:last}[e.key];
    if(to===undefined)return;
    e.preventDefault();samples[to].focus({preventScroll:true});choose(to);
  };
  // Use the original print for the first sample and the painted surroundings for the rest.
  // Never pass the sender's draft, photos or writing.
  function illustrate(id){
    const proofs=samples.map((button,i)=>{
      const card={id,motion:'live',design:theme({id},i)};
      const canvas=button.firstChild;
      canvas.style.backgroundImage=i?landscape(background(card)):'url("'+occasion(id).art+'")';
      canvas.style.setProperty('--wash',colors[card.design.palette]);
      canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height);
      return {card,canvas,outside:i!==0};
    });
    pigmentsReady().then(()=>{
      if(current!==id)return;
      for(const {card,canvas,outside} of proofs)
        develop(canvas.getContext('2d'),{w:canvas.width,h:canvas.height},card,2.2,-1,[],outside);
    });
  }
  return (id,index)=>{
    const changed=current!==id;
    if(changed){current=id;illustrate(id);}
    position.textContent=index<0?'':(index+1)+' / '+samples.length;
    for(const [i,b] of samples.entries()){
      b.setAttribute('aria-pressed',i===index);
      b.tabIndex=i===Math.max(0,index)?0:-1;
    }
    const button=samples[index];
    if(button){
      const left=button.offsetLeft+(button.offsetWidth-rail.clientWidth)/2;
      const smooth=!changed&&selected!==index&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
      rail.scrollTo({left,behavior:smooth?'smooth':'instant'});
    }else if(changed)rail.scrollLeft=0;
    selected=index;
  };
}
