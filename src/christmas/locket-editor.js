import { readPhoto, albumPhotos } from './card-art.js';
import { maxLockets } from './lockets.js';
import { ALBUMS } from './stationery.js';

const labels=['午睡的小狗','阳光下的书桌','窗前的花','湖边的雪人','林间的小鹿','雪中的小屋','巧克力','烛光','生日蛋糕','提灯的小羊','枝头红梅','河边石桥'];
const themes=['小屋一日','林间漫游','烛光甜点','水乡春灯'];

// The live arrangement is a prefix of the draft. Reducing the count conceals
// the tail without destroying its crops, and never adds it to a shared letter.
export function createLockets({$,canvas,paint,lock,session,artist,openPage,occasion}){
  let count=0,level=1,index=-1;
  const draft=[];
  const visible=()=>draft.slice(0,count);
  // Fill spaces with paintings, never evict a hidden user photograph.
  const available=()=>maxLockets-draft.filter(p=>!p.artId).length;
  const space=()=>maxLockets-count-draft.slice(count).filter(p=>!p.artId).length;
  const amount=$('locket-count'),sizes=$('locket-size'),row=$('lockets');
  const picker=$('photo-files'),add=$('add-photo'),menu=$('miniatures'),note=$('privacy');
  // Fit the glass to the available short side. The export stays at its native size.
  let room;
  const fit=new ResizeObserver(entries=>{
    room=entries.find(e=>e.target!==canvas)?.contentRect??room;
    const side=Math.min(canvas.clientWidth,canvas.clientHeight);
    if(side&&room)canvas.style.setProperty('--glass-scale',Math.max(1,Math.min(1.78,Math.min(room.width,room.height)/side)));
  });
  fit.observe(canvas.parentElement);
  fit.observe(canvas);
  for(let i=0;i<=maxLockets;i++)amount.add(new Option(i?i+' 枚':'不挂',i));

  function showSizes(){
    const first=draft[index]?.mount?.level??(count?draft[0].mount.level:level);
    const mixed=index<0&&visible().some(p=>p.mount.level!==first);
    [...sizes.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(!mixed&&i===first)));
    sizes.ariaLabel=index<0?'统一大小':'第 '+(index+1)+' 枚的大小';
  }
  function select(next,placing=false,bring=false){
    index=next;
    artist()?.mark(placing?index:-1,bring);
    const target=draft[index];
    if(target)openPage();
    const focused=!!target;
    canvas.classList.toggle('framing',focused&&!placing);
    $('crop-control').hidden=!focused;
    $('unhook').hidden=!focused;
    amount.hidden=amount.previousElementSibling.hidden=focused;
    $('which-mount').hidden=!focused;
    $('which-mount').textContent=focused?'第 '+(index+1)+' 枚':'';
    showSizes();
    picker.multiple=!focused;
    add.textContent=focused?'换照片':visible().some(p=>p.artId)?'换成照片':'＋ 选照片';
    add.disabled=!available()&&(!focused||!!target.artId);
    menu.hidden=!focused&&!space();
    $('ornaments').hidden=menu.hidden&&add.disabled;
    menu.replaceChildren(new Option(focused?'换画片':'添画片','0'));
    if(focused){
      labels.forEach((name,i)=>menu.add(new Option(name,i+1)));
      menu.value=String(target.artId||0);
    }else themes.forEach((name,i)=>menu.add(new Option(name,i+1)));
    const preset=!!target?.artId;
    $('locate').textContent=placing?(preset?'看大图':'取景'):'挪位置';
    $('crop-zoom').hidden=$('crop-zoom').previousElementSibling.hidden=preset||placing;
    if(focused&&!preset)$('crop-zoom').value=Math.round(100*Math.min(target.photo.width,target.photo.height)/target.side);
    [...row.children].forEach((node,i)=>node.setAttribute('aria-pressed',String(index===i)));
    note.textContent=placing?'拖动发亮的小相框，它会在灯串上找个空位。':
      focused?(preset?'这枚可以单独调大小，也可以换张照片。':'双指或滚轮调远近，拖一拖，看看哪一角最好看。'):
      draft.length>count?'还有 '+(draft.length-count)+' 枚收在草稿里，调回数量就能再看见。':
      count?'拖相框换位置，拖空处转动灯串。点小图可单独调大小。':'从相册挑一张，或先挂几幅小画试试看。最多六枚。';
  }

  function update(i){
    const {photo,x,y,side}=draft[i];
    const ctx=row.children[i].firstElementChild.getContext('2d');
    ctx.clearRect(0,0,96,96);
    ctx.drawImage(photo,x,y,side,side,0,0,96,96);
  }
  function render(){
    amount.value=String(count);
    if(count){
      const slots=artist().fill(visible().map(p=>p.mount),level);
      slots.forEach((m,i)=>{draft[i].mount=m;});
    }
    row.replaceChildren();
    row.hidden=!count;
    visible().forEach(({artId},i)=>{
      const choose=document.createElement('button');
      choose.ariaLabel=choose.title='第 '+(i+1)+' 枚 · '+(artId?labels[artId-1]:'我的照片');
      const thumb=document.createElement('canvas');
      thumb.width=thumb.height=96;
      choose.append(thumb);
      choose.onclick=()=>{
        if(index===i&&artist().enlarged)artist().done();
        else artist().focusPhoto(i);
      };
      row.append(choose);
      update(i);
    });
    select(-1);
    canvas.classList.toggle('adjust',count>0);
  }
  function place(i,mount){
    if(draft[i])draft[i].mount=mount;
  }
  function position(i){
    const art=artist();
    art.done();
    select(i,true,true);
  }
  function refresh(focus=-1){
    render();
    paint();
    if(focus>=0)artist().focusPhoto(focus);
  }
  async function load(action){
    const active=session();
    lock(true);
    try {
      const apply=await action();
      if(active===session())apply();
    }catch(error){
      if(active!==session())return;
      amount.value=String(count);
      menu.value=String(draft[index]?.artId||0);
      note.textContent=error.name==='Error'?error.message:'这张图还没打开，稍后再试试吧。';
    }finally{if(active===session())lock(false);}
  }
  function insert(pictures){
    if(index>=0){
      draft[index]={...pictures[0],mount:draft[index].mount};
      refresh(index);
    }else{
      draft.splice(count,0,...pictures);
      count+=pictures.length;
      // Discard spare paintings first, keeping the remaining crop order.
      while(draft.length>maxLockets){
        const i=draft.map((p,j)=>j>=count&&!!p.artId).lastIndexOf(true);
        if(i<0)break;
        draft.splice(i,1);
      }
      refresh();
    }
  }
  amount.onchange=()=>{
    const requested=Number(amount.value);
    if(requested<=draft.length){count=requested;refresh();return;}
    const order=occasion()==='spring'?[4,2,1,3]:occasion()==='newyear'?[2,4,1,3]:[1,2,3,4];
    const unused=order.flatMap(n=>ALBUMS[n].map((_,i)=>(n-1)*3+i+1)).filter(id=>!draft.some(p=>p.artId===id));
    load(async()=>{
      const next=await albumPhotos(0,unused.slice(0,requested-draft.length));
      return ()=>{draft.push(...next);count=requested;refresh();};
    });
  };
  [...sizes.children].forEach((button,i)=>button.onclick=()=>{
    const active=index;
    if(active<0){
      level=i;
      for(const p of visible())p.mount={...p.mount,level:i};
      showSizes();
      paint();
    }else{
      draft[active].mount={...draft[active].mount,level:i};
      paint();
      position(active);
    }
  });
  menu.onchange=()=>{
    const id=Number(menu.value);
    if(!id)return;
    const ids=index>=0?[id]:[1,2,3].map(n=>(id-1)*3+n)
      .filter(id=>!visible().some(p=>p.artId===id)).slice(0,space());
    if(!ids.length){menu.value='0';note.textContent='这组小画已经挂好了。';return;}
    load(async()=>{
      const next=await albumPhotos(0,ids);
      return ()=>insert(next);
    });
  };
  add.onclick=()=>picker.click();
  picker.onchange=()=>{
    const files=Array.from(picker.files);
    picker.value='';
    if(!files.length)return;
    const limit=index>=0?1:available();
    note.textContent='正在装裱…';
    load(async()=>{
      const next=[];
      let issue=files.length>limit?'灯串上还剩 '+limit+' 个位置，先挂了前面的照片。':'';
      for(const file of files.slice(0,limit)){
        try{next.push(await readPhoto(file));}
        catch{issue='有照片没能打开，试试 16 MB 以内的 JPG、PNG 或 WebP。';}
      }
      return ()=>{
        if(index<0&&next.length){
          // Local photos take the places of illustrations in reading order.
          for(let i=0;i<count&&next.length;i++)if(draft[i].artId)draft[i]={...next.shift(),mount:draft[i].mount};
          if(!next.length){refresh();if(issue)note.textContent=issue;return;}
        }
        if(next.length)insert(next);
        if(issue)note.textContent=issue;
      };
    });
  };
  $('locate').onclick=()=>artist().enlarged?position(index):artist().focusPhoto(index);
  $('crop-done').onclick=()=>{select(-1);artist().done();};
  $('unhook').onclick=()=>{
    if(index<0)return;
    draft.splice(index,1);
    count--;
    refresh();
  };
  return {
    visible,render,select,place,
    snapshot:()=>({count,level,photos:draft.slice()}),
    restore(value){
      count=value?.count??0;
      level=value?.level??1;
      index=-1;
      draft.splice(0,draft.length,...(value?.photos??[]));
    },
    refreshCrop(){update(index);},
    mounts:()=>visible().map(p=>p.mount),
    placed(i,mount){place(i,mount);paint();select(i,true);},
    get level(){return level;},
    get count(){return count;},
    get editable(){return index>=0&&!draft[index].artId?draft[index]:null;},
    reset(){count=0;level=1;draft.length=0;render();},
  };
}
