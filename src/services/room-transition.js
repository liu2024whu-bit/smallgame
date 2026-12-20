import { motionAllowed } from './motion.js';

// A room owns its load, animation and retry prompt. A late result from a
// previous room must never enable hotspots in the next one.
const runs=new WeakMap();
function copyPainting(layer){
  const copy=layer.cloneNode(true),canvases=layer.querySelectorAll('canvas');
  copy.querySelectorAll('canvas').forEach((target,i)=>target.getContext('2d')?.drawImage(canvases[i],0,0));
  return copy;
}
export function roomPainting(root){
  if(!motionAllowed())return null;
  // When swiping again while the next painting is in flight, keep the
  // last visible painting instead of copying the incomplete one.
  const scene=root.querySelector('.scene-transition')||root;
  const base=scene.querySelector('.scene-image');
  if(!base?.naturalWidth)return null;
  const layers=[...scene.children].filter(el=>el.matches('.scene-image,.scene-change,.room-light,[aria-hidden="true"]')).map(copyPainting);
  return {source:base.getAttribute('src'),layers,ratio:root.clientWidth/root.clientHeight};
}

export function transitionRoom(root,previous){
  runs.get(root)?.();
  const current=root.querySelector(':scope > .scene-image'),targets=root.querySelector('.hotspot-layer');
  if(!current||!targets)return;
  const source=current.getAttribute('src');
  const animate=previous&&previous.source!==source&&motionAllowed();
  const fit=animate&&Math.abs(previous.ratio-root.clientWidth/root.clientHeight)<=.05;
  const notice=document.createElement('div');
  notice.className='room-loading';notice.setAttribute('role','status');
  notice.hidden=true;
  root.parentElement.append(notice);
  let old,timeout,delay,done=false,attempts=0;
  if(fit){
    old=document.createElement('div');old.className='scene-transition';old.setAttribute('aria-hidden','true');old.inert=true;
    old.append(...previous.layers);targets.before(old);
  }
  const wasInert=targets.inert;
  targets.inert=true;
  root.setAttribute('aria-busy','true');
  function clear(){
    clearTimeout(timeout);clearTimeout(delay);
    current.removeEventListener('error',failed);current.removeEventListener('load',loaded);
    window.removeEventListener('online',again);
  }
  function finish(){
    if(done)return;
    done=true;clear();notice.remove();old?.remove();targets.inert=wasInert;
    if(runs.get(root)===finish){root.removeAttribute('aria-busy');runs.delete(root);}
  }
  runs.set(root,finish);
  function loaded(){
    if(done||!current.isConnected||!current.naturalWidth)return;
    clear();notice.remove();
    if(!animate||!motionAllowed()){finish();return;}
    const layer=old||current;
    timeout=setTimeout(finish,360);
    layer.animate(old?[{opacity:1},{opacity:0}]:[{opacity:.46},{opacity:1}],
      {duration:old?220:165,easing:'ease-out',fill:'forwards'}).finished.then(finish,finish);
  }
  function prompt(){
    if(done||!current.isConnected)return;
    const button=document.createElement('button');
    button.className='quiet-button';button.textContent='再试一次';button.onclick=again;
    notice.replaceChildren('这幅画还没载好。',button);notice.hidden=false;
    window.addEventListener('online',again,{once:true});
  }
  function failed(){
    clear();
    if(done||!current.isConnected)return;
    if(attempts<1&&navigator.onLine)delay=setTimeout(again,420);
    else prompt();
  }
  function again(){
    if(done||!current.isConnected)return;
    attempts++;watch();
    current.src=source;
  }
  function watch(){
    clear();notice.hidden=true;
    delay=setTimeout(()=>{notice.textContent='正在等这幅画…';notice.hidden=false;},1500);
    timeout=setTimeout(prompt,9000);
    current.addEventListener('load',loaded);
    current.addEventListener('error',failed);
  }
  watch();
  if(current.complete){if(current.naturalWidth)loaded();else failed();}
}
