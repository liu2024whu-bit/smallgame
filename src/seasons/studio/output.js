import {keepsake} from '../export/still.js';
import {skyPrint} from '../export/sky-letter.js';

export function printOutput(card,photos,painting,stock,{edge,wide,style},at){
  if(style==='paper')return keepsake(card,photos,painting,stock,edge,wide,at);
  return skyPrint(card,photos,edge,wide,style==='view');
}

// Never lift a stale preview into the lightbox when the writer flicks
// through several formats, returns to the calendar or picks another day.
export function createProof($){
  const page=$('large-proof'),button=$('sample-output'),text=$('size-note');
  const sample=$('output-art'),full=$('proof-page');
  let revision=0;
  function clear(){
    ++revision;
    if(page.open)page.close();
    full.replaceChildren();
    button.disabled=true;sample.width=sample.height=1;
    text.textContent='';
  }
  button.onclick=()=>{
    if(button.disabled)return;
    const view=document.createElement('canvas');
    view.width=sample.width;view.height=sample.height;
    view.getContext('2d').drawImage(sample,0,0);
    view.classList.toggle('long-page',view.height>view.width*1.83);
    full.replaceChildren(view);page.showModal();full.scrollTop=0;
  };
  page.addEventListener('click',e=>{if(e.target===page)page.close();});
  page.addEventListener('close',()=>{if(!page.open)full.replaceChildren();});
  async function update(card,photos,painting,stock,format){
    const request=++revision;
    const edge=Math.min(1408,Math.max(1008,Math.ceil(button.clientWidth*devicePixelRatio/16)*16));
    button.disabled=true;
    try{
      const out=await printOutput({...card},photos,painting,stock,{...format,edge});
      if(request!==revision)return;
      sample.width=out.width;sample.height=out.height;
      sample.getContext('2d').drawImage(out,0,0);
      const long=out.height>out.width&&format.wide;
      text.textContent=long?'信有点长，存图时会展开成竖幅。':format.style==='view'?'只留画里的景物和挂件。':'轻点画面可以放大看。';
      button.disabled=false;
    }catch{
      if(request!==revision)return;
      clear();text.textContent='预览没画好，换一款再试试？';
    }
  }
  return {clear,update};
}
