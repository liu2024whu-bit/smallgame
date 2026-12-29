import {lookAlbum,landscapeFor,sameLook,OPTIONS} from './looks.js';
import {createTree} from './tree.js';
import {createSky} from './sky.js';
import {winterArt} from './sky-paper.js';
import {loadOrnaments} from './ornaments.js';
import {festivalArt,isFestival} from './festival.js';

// Print a moment from each actual scene, using a single pair of manual
// renderers. No separate animation, network service, or user photos.
function createPrinter(){
  const width=324,height=216;
  function layer(){
    const canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=height;
    return canvas;
  }
  const lights=layer(),air=layer();
  const view=createTree(lights,null,{manual:true,moving:false});
  const sky=createSky(air,{manual:true});
  return (paper,look,image,images)=>{
    const ctx=paper.getContext('2d');
    paper.width=width;paper.height=height;
    ctx.fillStyle='#122344';ctx.fillRect(0,0,width,height);
    if(image.naturalWidth){
      const h=image.naturalHeight*width/image.naturalWidth;
      ctx.drawImage(image,0,height-h,width,h);
      const fade=ctx.createLinearGradient(0,height-h,0,height-h*.74);
      fade.addColorStop(0,'#12233b');fade.addColorStop(1,'rgba(18,35,59,0)');
      ctx.fillStyle=fade;ctx.fillRect(0,height-h-1,width,.26*h+1);
    }
    const edge=height*.924;
    view.layout({left:(width-edge)*.5,top:height*.045,width:edge,height:edge},look,.46);
    sky.layout(look.sky,width,height,look.wind,images);
    sky.paint(2.27);view.paint(0);
    ctx.drawImage(air,0,0);ctx.drawImage(lights,0,0);
  };
}
export function createAlbum($,choose,freeze){
  const dialog=$('look-album'),rail=$('album-prints');
  let printer,frame,turn=0;
  const close=()=>{if(dialog.open)dialog.close();};
  $('album-close').onclick=close;
  dialog.onclick=e=>{
    if(e.target!==dialog)return;
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close();
  };
  rail.onkeydown=e=>{
    const dir={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key];
    if(!dir)return;
    const items=Array.from(rail.children),at=items.indexOf(e.target);
    if(at<0)return;
    const cols=items.filter(b=>b.offsetTop===items[0].offsetTop).length;
    const jump=dir*(e.key==='ArrowDown'||e.key==='ArrowUp'?cols:1);
    e.preventDefault();items[(at+jump+items.length)%items.length].focus();
  };
  dialog.addEventListener('close',()=>{
    if(dialog.open)return;
    turn++;cancelAnimationFrame(frame);frame=0;rail.replaceChildren();freeze(false);
  });
  function open(season,current,custom){
    if(dialog.open)return;
    cancelAnimationFrame(frame);frame=0;rail.replaceChildren();
    const token=++turn,queue=[],scenes=new Map();
    const entries=lookAlbum(season,custom);
    rail.classList.toggle('many',entries.length>6);
    $('album-title').textContent=season==='spring'?'一河灯火':season==='newyear'?'零点的天空':'松林里的灯';
    function paint(){
      frame=0;
      if(token!==turn||!dialog.open||!queue.length)return;
      printer??=createPrinter();
      printer(...queue.shift());
      if(queue.length)frame=requestAnimationFrame(paint);
    }
    for(const [name,look] of entries){
      const button=document.createElement('button'),canvas=document.createElement('canvas');
      canvas.setAttribute('aria-hidden','true');button.setAttribute('aria-pressed',String(sameLook(look,current)));
      button.title=OPTIONS.palette[look.palette+1]+' · '+OPTIONS.sky[look.sky+1];
      button.append(canvas,document.createTextNode(name));
      button.onclick=()=>{close();if(!sameLook(look,current))choose(look);};
      rail.append(button);
      const src=landscapeFor(look);
      if(!scenes.has(src)){
        const image=new Image();
        image.src=src;
        scenes.set(src,image.decode().catch(()=>{}).then(()=>image));
      }
      const drawing=isFestival(look.shape)?festivalArt(look.shape):loadOrnaments();
      Promise.all([scenes.get(src),winterArt(look.sky),drawing]).then(([image,images])=>{
        if(token!==turn||!dialog.open)return;
        queue.push([canvas,look,image,images]);
        if(!frame)frame=requestAnimationFrame(paint);
      });
    }
    freeze(true);dialog.showModal();
    dialog.scrollTop=0;
    const active=rail.querySelector('[aria-pressed=true]');
    active?.focus({preventScroll:true});
    active?.scrollIntoView({block:'nearest'});
  }
  return {open,close};
}
