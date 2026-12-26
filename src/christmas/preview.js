// Run the same reader in place, with the crop bitmaps still in memory.
// The URL contains neither text nor pictures, and no parcel is created.
export function createPreview(dialog,back,caption){
  let frame;
  back.onclick=()=>dialog.close();
  function remove(){
    if(!frame)return;
    frame.draft=null;
    frame.remove();
    frame=null;
  }
  dialog.addEventListener('close',()=>{if(!dialog.open)remove();});
  return (card,photos)=>{
    if(dialog.open)return;
    remove();
    const view=document.createElement('iframe');
    view.title='收信预览';
    view.id='letter-demo';
    view.referrerPolicy='no-referrer';
    view.draft={card,photos};
    const page=new URL('letter.html',location.href);
    page.hash='draft';
    const version=new URL(import.meta.url).searchParams.get('v');
    if(version)page.searchParams.set('v',version);
    view.src=page.href;
    caption.textContent='收信预览 · 仅本机';
    frame=view;
    dialog.append(view);
    dialog.showModal();
  };
}

export function previewDraft(){
  if(location.hash!=='#draft'||window.frameElement?.id!=='letter-demo')return;
  const frame=window.frameElement;
  const close=()=>frame.closest('dialog')?.close();
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!document.querySelector('dialog[open]')){
      e.preventDefault();
      close();
    }
  });
  return {...frame.draft,close};
}
