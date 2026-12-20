// Convert only the equivalent full-width keys. Other characters must
// still fail validation (NFKC would also turn a circled number into a digit).
export function normaliseEntry(value){
  return value.replace(/[０-９Ａ-Ｚａ-ｚ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xfee0))
    .replace(/\s+/gu,'').replace(/[a-z]/g,c=>c.toUpperCase());
}

// The same lock, entered with a device keyboard. No answer or deduction is
// supplied; the physical drums and their existing rules remain authoritative.
export function bindTouchEntry(root,{kind,length,move,view}){
  if(!matchMedia('(any-pointer:coarse)').matches&&innerWidth>700)return ()=>{};
  const footer=root.querySelector('.workbench-footer');if(!footer)return ()=>{};
  const form=document.createElement('form');form.className='touch-code-entry';form.dataset.buttonTaps='';
  const letters=kind==='letter',label=letters?`${length}个字母`:`${length}位数字`;
  form.innerHTML=`<label><span>${label}</span><input type="text" inputmode="${letters?'text':'numeric'}" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="${label}" aria-label="输入${label}"><button class="quiet-button" type="submit">试试</button></label><p role="status"></p>`;
  footer.before(form);
  const input=form.querySelector('input');
  input.value=view.entryDraft??'';
  const edit=event=>{
    if(event.isComposing)return;
    const next=normaliseEntry(input.value);
    if(next!==input.value){
      const caret=normaliseEntry(input.value.slice(0,input.selectionStart)).length;
      input.value=next;input.setSelectionRange(caret,caret);
    }
    view.entryDraft=next;form.querySelector('p').textContent='';
  };
  input.addEventListener('input',edit);
  input.addEventListener('compositionend',edit);
  const send=event=>{
    event.preventDefault();event.stopPropagation();
    const value=normaliseEntry(input.value);
    if(!(letters?/^[A-Z]+$/:/^\d+$/).test(value)||value.length!==length){form.querySelector('p').textContent=`这里留着${label}的位置。`;return;}
    input.blur();
    delete view.entryDraft;
    move({type:'enter-code',values:Array.from(value,c=>letters?c.charCodeAt(0)-65:Number(c))});
  };
  form.addEventListener('submit',send);
  return ()=>{form.removeEventListener('submit',send);form.remove();};
}
