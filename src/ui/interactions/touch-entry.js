// The same lock, entered with a device keyboard. No answer or deduction is
// supplied; the physical drums and their existing rules remain authoritative.
export function bindTouchEntry(root,{kind,length,move,view}){
  if(!matchMedia('(any-pointer:coarse)').matches&&innerWidth>700)return ()=>{};
  const footer=root.querySelector('.workbench-footer');if(!footer)return ()=>{};
  const form=document.createElement('form');form.className='touch-code-entry';form.dataset.buttonTaps='';
  const letters=kind==='letter',label=letters?`${length}个字母`:`${length}位数字`;
  form.innerHTML=`<label><span>${label}</span><input type="text" inputmode="${letters?'text':'numeric'}" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="${length}" placeholder="${label}" aria-label="输入${label}"><button class="quiet-button" type="submit">试试</button></label><p role="status"></p>`;
  footer.before(form);
  const input=form.querySelector('input');
  input.value=view.entryDraft??'';
  input.addEventListener('input',()=>{view.entryDraft=input.value;form.querySelector('p').textContent='';});
  const send=event=>{
    event.preventDefault();event.stopPropagation();
    const value=input.value.replace(/\s/g,'').toUpperCase();
    if(!(letters?/^[A-Z]+$/:/^\d+$/).test(value)||value.length!==length){form.querySelector('p').textContent=`这里留着${label}的位置。`;return;}
    input.blur();
    delete view.entryDraft;
    move({type:'enter-code',values:Array.from(value,c=>letters?c.charCodeAt(0)-65:Number(c))});
  };
  form.addEventListener('submit',send);
  return ()=>{form.removeEventListener('submit',send);form.remove();};
}
