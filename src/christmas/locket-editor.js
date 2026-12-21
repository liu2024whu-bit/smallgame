import { readPhoto, albumPhotos } from './card-art.js';
import { maxLockets } from './lockets.js';
import { ALBUMS } from './stationery.js';

const labels=['午睡的小狗','阳光下的书桌','窗前的花','湖边的雪人','林间的小鹿','雪中的小屋','巧克力','烛光','生日蛋糕'];
const themes=['小屋一日','林间漫游','烛光甜点'];

// The live arrangement is a prefix of the draft. Reducing the count conceals
// the tail without destroying its crops, and never adds it to a shared letter.
export function createLockets({$,canvas,paint,lock,session,artist,openPage}){
  let count=0,level=1,index=-1;
  const draft=[];
  const visible=()=>draft.slice(0,count);
  // Fill spaces with paintings, never evict a hidden user photograph.
  const available=()=>maxLockets-draft.filter(p=>!p.artId).length;
  const space=()=>maxLockets-count-draft.slice(count).filter(p=>!p.artId).length;
  const amount=$('locket-count'),sizes=$('locket-size'),row=$('lockets');
  const picker=$('photo-files'),add=$('add-photo'),menu=$('miniatures'),note=$('privacy');
  for(let i=0;i<=maxLockets;i++)amount.add(new Option(i?i+' 枚':'不挂',i));

  function select(next){
    index=next;
    const target=draft[index];
    if(target)openPage();
    const focused=!!target;
    $('crop-control').hidden=!focused;
    $('unhook').hidden=!focused;
    $('mount-controls').hidden=focused;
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
    $('crop-done').textContent=preset?'看整棵树':'挂好';
    $('crop-zoom').hidden=$('crop-zoom').previousElementSibling.hidden=preset;
    if(focused&&!preset)$('crop-zoom').value=Math.round(100*Math.min(target.photo.width,target.photo.height)/target.side);
    [...row.children].forEach((node,i)=>node.setAttribute('aria-pressed',String(index===i)));
    note.textContent=focused?(preset?'也可以把这幅小画换成自己的照片。':'拖动大图，选一小片想留住的风景。'):
      draft.length>count?'还有 '+(draft.length-count)+' 枚收在草稿里，调回数量就能再看见。':
      count?'拖动树枝转一转。点小相框，还能单独换一张。':'最多六枚。可以从相册选，也可以先挑几幅小画。刷新后草稿会清空。';
  }

  function update(i){
    const {photo,x,y,side}=draft[i];
    const ctx=row.children[i].firstElementChild.getContext('2d');
    ctx.clearRect(0,0,96,96);
    ctx.drawImage(photo,x,y,side,side,0,0,96,96);
  }
  function render(){
    amount.value=String(count);
    [...sizes.children].forEach((button,i)=>button.setAttribute('aria-pressed',String(i===level)));
    row.replaceChildren();
    row.hidden=!count;
    visible().forEach(({artId},i)=>{
      const choose=document.createElement('button');
      choose.ariaLabel=choose.title='第 '+(i+1)+' 枚 · '+(artId?labels[artId-1]:'我的照片');
      const thumb=document.createElement('canvas');
      thumb.width=thumb.height=96;
      choose.append(thumb);
      choose.onclick=()=>artist().focusPhoto(index===i?-1:i);
      row.append(choose);
      update(i);
    });
    select(-1);
    canvas.classList.toggle('adjust',count>0);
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
      draft[index]=pictures[0];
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
    const unused=ALBUMS.flat().map((_,i)=>i+1).filter(id=>!draft.some(p=>p.artId===id));
    load(async()=>{
      const next=await albumPhotos(0,unused.slice(0,requested-draft.length));
      return ()=>{draft.push(...next);count=requested;refresh();};
    });
  };
  [...sizes.children].forEach((button,i)=>button.onclick=()=>{level=i;refresh();});
  menu.onchange=()=>{
    const id=Number(menu.value);
    if(!id)return;
    const ids=index>=0?[id]:[1,2,3].map(n=>(id-1)*3+n)
      .filter(id=>!visible().some(p=>p.artId===id)).slice(0,space());
    if(!ids.length){menu.value='0';note.textContent='这组小画都在树上了。';return;}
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
      let issue=files.length>limit?'树上只剩 '+limit+' 个位置，先挂了前面的照片。':'';
      for(const file of files.slice(0,limit)){
        try{next.push(await readPhoto(file));}
        catch{issue='有照片没能打开，试试 16 MB 以内的 JPG、PNG 或 WebP。';}
      }
      return ()=>{
        if(index<0&&next.length){
          // Local photos take the places of illustrations in reading order.
          for(let i=0;i<count&&next.length;i++)if(draft[i].artId)draft[i]=next.shift();
          if(!next.length){refresh();if(issue)note.textContent=issue;return;}
        }
        if(next.length)insert(next);
        if(issue)note.textContent=issue;
      };
    });
  };
  $('crop-zoom').oninput=e=>{
    artist().zoom(Number(e.target.value)/100);
    update(index);
  };
  $('crop-done').onclick=()=>artist().done();
  $('unhook').onclick=()=>{
    if(index<0)return;
    draft.splice(index,1);
    count--;
    refresh();
  };
  return {
    visible,render,select,update,
    get level(){return level;},
    get count(){return count;},
    get editable(){return index>=0&&!draft[index].artId;},
    reset(){count=0;level=1;draft.length=0;render();},
  };
}
