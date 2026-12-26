import {cropPhoto,maxLockets} from '../christmas/lockets.js';

export function imageAt(url){
  return new Promise((resolve,reject)=>{
    const img=new Image();
    img.onload=()=>resolve(img);
    img.onerror=()=>reject(Error('没能打开这张图。'));
    img.src=url;
  });
}
async function prepare(blob){
  const url=URL.createObjectURL(blob);
  try{
    const original=await imageAt(url);
    // Keep a bounded local working copy. Only an explicit delivery flattens the final crop.
    const ratio=Math.min(1,2304/Math.max(original.width,original.height));
    const photo=document.createElement('canvas');
    photo.width=Math.max(1,Math.round(original.width*ratio));
    photo.height=Math.max(1,Math.round(original.height*ratio));
    const pen=photo.getContext('2d',{alpha:false});
    pen.imageSmoothingQuality='high';pen.fillStyle='#fff3d9';pen.fillRect(0,0,photo.width,photo.height);
    pen.drawImage(original,0,0,photo.width,photo.height);
    const side=Math.min(photo.width,photo.height);
    return {photo,side,x:(photo.width-side)/2,y:(photo.height-side)/2};
  }finally{URL.revokeObjectURL(url);}
}
export async function printsOf(card){
  return Promise.all(card.prints.map(frame=>prepare(new Blob([frame],{type:'image/jpeg'}))));
}
export function photoEditor($,refresh,tell){
  const panel=$('photo-view'),crop=$('crop'),scale=$('scale'),file=$('file');
  const pen=crop.getContext('2d');
  let working,slot,list,drag,editable=false,task=0;
  const zoom=()=>Math.min(working.photo.width,working.photo.height)/working.side;
  function paint(){
    const {photo,x,y,side}=working;
    pen.drawImage(photo,x,y,side,side,0,0,crop.width,crop.height);
    scale.value=Math.round(zoom()*100);
  }
  function open(index,source,edit){
    editable=edit;
    working={...source};slot=index;
    $('photo-title').textContent=edit?'照片取景':'夹在信里的照片';
    $('crop-controls').hidden=!edit;
    $('discard').hidden=slot<0;
    panel.classList.toggle('inspect',!edit);
    paint();panel.showModal();
  }
  panel.onclose=()=>{working=null;drag=null;pen.clearRect(0,0,crop.width,crop.height);};
  $('pick').onclick=()=>file.click();
  file.onchange=async()=>{
    const blob=file.files[0];file.value='';
    if(!blob||!editable||list.length>=maxLockets)return;
    const id=++task;
    try{
      if(!/^image\/(jpeg|png|webp)$/.test(blob.type)||blob.size>30*1024*1024)throw Error();
      const source=await prepare(blob);
      if(task===id)open(-1,source,true);
    }catch{if(task===id)tell('这张照片没能打开，试试 30 MB 以内的 JPG、PNG 或 WebP。');}
  };
  $('discard').onclick=()=>{list.splice(slot,1);panel.close();refresh();};
  $('attach').onclick=()=>{if(slot<0)list.push(working);else list[slot]=working;panel.close();refresh();};
  const center={x:0,y:0};
  scale.oninput=()=>{
    Object.assign(working,cropPhoto(working,center,center,scale.value/100));paint();
  };
  function point(e){
    const r=crop.getBoundingClientRect();
    return {x:(e.clientX-r.left)/r.width-.5,y:(e.clientY-r.top)/r.height-.5};
  }
  crop.onpointerdown=e=>{
    if(!editable||drag||e.button!==0)return;
    drag={id:e.pointerId,pos:point(e),source:{...working},zoom:zoom()};
    crop.setPointerCapture(e.pointerId);
  };
  crop.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return;
    Object.assign(working,cropPhoto(drag.source,drag.pos,point(e),drag.zoom));paint();
  };
  crop.onlostpointercapture=()=>{drag=null;};
  return (photos,editing,layout)=>{
    if(list!==photos||editable!==editing)task++;
    list=photos;editable=editing;
    $('pick').textContent=photos.length>=maxLockets?'已夹满 6 张':photos.length?'＋ 再夹一张':'＋ 夹张照片';
    $('pick').disabled=photos.length>=maxLockets;
    const holder=$('portraits');
    const count=layout?.pictures.length||0;
    while(holder.childElementCount>count)holder.lastElementChild.remove();
    layout?.pictures.forEach(({x,y,radius},i)=>{
      const btn=holder.children[i]||document.createElement('button');
      btn.style.cssText='left:'+x/layout.width*100+'%;top:'+y/layout.height*100+'%;width:'+2*radius/layout.width*100+'%';
      btn.ariaLabel=(editing?'取景或取下':'放大')+'第'+(i+1)+'张照片';
      btn.onclick=()=>open(i,photos[i],editing);
      if(!btn.parentElement)holder.append(btn);
    });
  };
}
