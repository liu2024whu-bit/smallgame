import {maxLockets} from '../christmas/lockets.js';
import {backdrop} from './scenes.js';
import {photoViewer} from './photos/viewer.js';
import {photoPositions} from './photos/positions.js';
import {movePhoto,visibleCrop} from './photos/layout.js';
import {pendantPins} from './photos/pendants.js';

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
  return Promise.all(card.prints.map(frame=>prepare(new Blob([frame],{type:frame[0]===0x52?'image/webp':'image/jpeg'}))));
}

const landscapes=[
  ['orchard','春山花开',.68],['rain','小桥听雨',.34],['summer','湖上白帆',.58],['lake','星河入水',.51],
  ['autumn','秋日庭院',.47],['pine','雪夜窗灯',.66],['canal','河畔花灯',.33],['evening','一盏烛光',.67],
];

export function photoEditor($,refresh,tell){
  const tools=$('photo-tools'),pick=$('pick'),file=$('file');
  tools.innerHTML=`
    <div class="photo-source">
      <button id="add-landscape" type="button" aria-expanded="false" aria-controls="photo-landscapes">＋ 添画片</button>
      <span id="photo-count" role="status"></span>
    </div>
    <div id="photo-landscapes" role="group" aria-label="选画片" hidden></div>
    <div id="photo-settings" hidden>
      <div id="photo-strip" role="group" aria-label="选一张照片"></div>
      <div id="photo-sizes" role="group" aria-label="调整选中照片的大小">
        <span></span><button type="button">小</button><button type="button">中</button><button type="button">大</button>
        <button type="button" id="align-photos">恢复默认</button>
      </div>
      <div class="photo-actions">
        <button type="button" id="frame-photo">取景</button><button type="button" id="replace-photo">换照片</button>
        <button type="button" id="lead-photo">移到首张</button><button type="button" id="remove-photo">取下</button>
      </div>
      <p>按住贺卡上的照片拖动，也可以用方向键移动。</p>
      <label><input id="first-photo" type="checkbox">开信先看第一张照片</label>
    </div>`;
  const strip=$('photo-strip'),sizes=$('photo-sizes'),first=$('first-photo');
  const add=$('add-landscape'),gallery=$('photo-landscapes');
  const levels=[...sizes.querySelectorAll('button')].slice(0,3);
  let list=[],layout,draft,selected=0,task=0,busy=false,replacing=-1;
  function change(mounts){
    if(mounts)draft.mounts=mounts;
    else delete draft.mounts;
    refresh();
  }
  function append(photos){
    if(!list.length)toggleGallery(false);
    selected=list.length;
    list.push(...photos);
    if(draft.mounts)draft.mounts=draft.mounts.concat(photos.map(()=>[500,500,1]));
    if(draft.pins)draft.pins=pendantPins(draft,list);
    refresh();
  }
  function remove(index){
    if(!draft||!list[index])return;
    list.splice(index,1);
    if(!list.length){delete draft.firstPhoto;delete draft.pins;}
    else if(draft.pins)draft.pins=draft.pins.filter((_,i)=>i!==index);
    selected=Math.max(0,Math.min(index,list.length-1));
    change(list.length?draft.mounts?.filter((_,i)=>i!==index):null);
  }
  const open=photoViewer($,(index,source)=>{
    if(!draft)return;
    if(index<0)append([source]);
    else{list[index]=source;refresh();}
  },remove);
  function edit(i){
    if(!draft||busy||!list[i])return;
    select(i);
    open(list,i,true);
  }
  const positions=photoPositions($,select,i=>{
    if(busy)return;
    if(draft)edit(i);
    else open(list,i,false);
  },change);
  function select(i){
    selected=i;
    if(!draft||!list[i])return;
    const level=draft.mounts?.[i]?.[2]??1;
    [...strip.children].forEach((button,j)=>button.setAttribute('aria-pressed',j===i));
    sizes.firstElementChild.textContent='第 '+(i+1)+' 张';
    levels.forEach((button,j)=>button.setAttribute('aria-pressed',level===j));
    $('lead-photo').hidden=list.length===1;
    $('lead-photo').disabled=busy||i===0;
  }
  levels.forEach((button,level)=>button.onclick=()=>{
    if(!layout.pictures.length){
      // Until a mount moves, keep its scene anchor through a resize.
      change(list.map((_,i)=>{
        const [x,y,n]=draft.mounts?.[i]??[Math.round(1000*(i+1)/(list.length+1)),500,1];
        return [x,y,i===selected?level:n];
      }));
      return;
    }
    const {x,y}=layout.pictures[selected];
    change(movePhoto(layout,selected,x,y,level));
  });
  $('align-photos').onclick=()=>{delete draft.pins;change(null);};
  $('frame-photo').onclick=()=>edit(selected);
  $('remove-photo').onclick=()=>remove(selected);
  $('lead-photo').onclick=()=>{
    for(const key of ['mounts','pins']){
      const values=draft[key];
      if(values)draft[key]=[values[selected],...values.filter((_,i)=>i!==selected)];
    }
    list.unshift(...list.splice(selected,1));selected=0;
    refresh();
  };
  first.onchange=()=>{
    if(first.checked)draft.firstPhoto=true;
    else delete draft.firstPhoto;
    refresh();
  };
  function toggleGallery(show){
    gallery.hidden=!show;
    add.textContent=show?'收起画片':'＋ 添画片';
    add.setAttribute('aria-expanded',show);
  }
  function status(){
    const full=list.length>=maxLockets;
    pick.disabled=add.disabled=busy||full;
    for(const id of ['replace-photo','remove-photo','frame-photo'])$(id).disabled=busy;
    $('lead-photo').disabled=busy||selected===0;
    pick.textContent=full?'已夹满 6 张':list.length?'＋ 再夹照片':'＋ 夹张照片';
    $('photo-count').textContent=busy?'正在取图…':list.length?list.length+' / '+maxLockets+' 张':'可多选，最多 6 张';
    if(full)toggleGallery(false);
  }
  add.onclick=()=>toggleGallery(gallery.hidden);
  for(const [scene,name,u] of landscapes){
    const button=document.createElement('button'),img=new Image();
    button.type='button';img.alt='';img.loading='lazy';img.src=backdrop(scene);
    img.style.objectPosition=u*100+'% 50%';
    button.append(img,name);
    button.onclick=async()=>{
      if(!draft||busy||list.length>=maxLockets)return;
      const id=++task;
      busy=true;status();
      try{
        const photo=await imageAt(backdrop(scene));
        if(task!==id)return;
        const side=Math.min(photo.width,photo.height);
        append([{photo,side,x:(photo.width-side)*u,y:(photo.height-side)/2}]);
      }catch{if(task===id)tell('这张画片还没到，换一张试试。');}
      finally{if(task===id){busy=false;status();}}
    };
    gallery.append(button);
  }
  pick.onclick=()=>{replacing=-1;file.multiple=true;file.click();};
  $('replace-photo').onclick=()=>{replacing=selected;file.multiple=false;file.click();};
  file.multiple=true;
  file.onchange=async()=>{
    const files=Array.from(file.files),index=replacing;
    file.value='';replacing=-1;file.multiple=true;
    if(!files.length||!draft||busy)return;
    const id=++task,limit=index>=0?1:maxLockets-list.length,loaded=[];
    busy=true;status();
    let failed=0;
    for(const blob of files.slice(0,limit)){
      try{
        if(!/^image\/(jpeg|png|webp)$/.test(blob.type)||blob.size>30*1024*1024)throw Error();
        loaded.push(await prepare(blob));
      }catch{failed++;}
      if(id!==task)return;
    }
    busy=false;status();
    if(failed)tell('有照片没能打开，试试 30 MB 以内的 JPG、PNG 或 WebP。');
    else if(files.length>limit)tell('剩下 '+limit+' 个位置，先夹上前 '+limit+' 张。');
    if(!loaded.length)return;
    if(files.length===1)open(list,index,true,loaded[0]);
    else append(loaded);
  };
  function thumbnail(source,i){
    let button=strip.children[i];
    if(!button){
      button=document.createElement('button');
      const thumb=document.createElement('canvas');
      thumb.width=thumb.height=120;
      button.type='button';button.ariaLabel='选中第 '+(i+1)+' 张照片';
      button.onclick=()=>select(i);
      button.append(thumb);strip.append(button);
    }
    if(button.source===source)return;
    button.source=source;
    const {x,y,side}=visibleCrop(source);
    button.firstElementChild.getContext('2d').drawImage(source.photo,x,y,side,side,0,0,120,120);
  }
  let currentPreview;
  function positionPreview(){
    const preview=$('display'),page=$('studio').dataset.page;
    const mode=page==='photo'&&list.length?(layout.pictures.length?'paper':'painting'):'';
    const target=(draft?.id||'')+':'+page+':'+mode+':'+list.length;
    if(target===currentPreview||document.body.classList.contains('in-gallery'))return;
    currentPreview=target;
    preview.scrollTop=mode==='paper'?preview.scrollHeight:0;
  }
  function attach(photos,editing,print,card){
    const editor=editing?card:null;
    if(list!==photos||draft!==editor){
      task++;busy=false;selected=0;toggleGallery(!!editor&&!photos.length);
    }
    if(!photos.length&&list===photos&&strip.childElementCount)toggleGallery(true);
    list=photos;layout=print;draft=editor;
    positions(layout,draft);
    const count=draft?photos.length:0;
    while(strip.childElementCount>count)strip.lastElementChild.remove();
    if(!draft){currentPreview=null;return;}
    status();positionPreview();
    $('photo-settings').hidden=!count;
    const caption=$('photo-settings').querySelector('p');
    if($('studio').dataset.stage==='lights'){
      caption.textContent=draft.design?.pendant?'画里的小照片可以轻轻拖动，点一下还能放大。':'这张照片夹在信里。想把它放进夜景，可以换个位置。';
    }else caption.textContent=layout?.pictures.length?'轻拖照片可以挪位置，方向键也能微调。':'轻拖画里的小挂件，放在哪儿由你。';
    if(count){
      // Persist the collision-free positions after a change of paper, size or count.
      if(draft.mounts&&layout.pictures.length)draft.mounts=layout.pictures.map(p=>p.mount);
      if(draft.pins)draft.pins=pendantPins(draft,list);
      photos.forEach(thumbnail);
      first.checked=!!draft.firstPhoto;
      select(Math.min(selected,count-1));
    }
  }
  attach.inspect=index=>open(list,index,false);
  attach.select=index=>{if(draft&&list[index])select(index);};
  attach.edit=edit;
  return attach;
}
