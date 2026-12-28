/*! 第20圈以前 · 四季来信 | SR20 · Small Room Contributors | See LICENSE */
import {mountGame} from './app.js';
import {createFolderStorage,bindFolderLifecycle} from './services/folder-storage.js';
import {createSaveShelf} from './services/save-shelf.js';

const mirror={
  getItem:key=>localStorage.getItem('smallgame:public:'+key),
  setItem:(key,value)=>localStorage.setItem('smallgame:public:'+key,value),
  removeItem:key=>localStorage.removeItem('smallgame:public:'+key),
};

async function openStorage(config){
  let endpoint;
  if(config){
    const options=JSON.parse(config.textContent);
    const folder=new URL(options.endpoint,location.href);
    if(folder.origin!==location.origin||!['127.0.0.1','localhost'].includes(folder.hostname))throw Error('A local game service is required');
    if(!options.saves)return {storage:await createFolderStorage({endpoint:folder.href,mirror})};
    const catalog=new URL(options.saves,location.href);
    if(catalog.origin!==folder.origin)throw Error('A local game service is required');
    endpoint=catalog.href;
  }
  const saves=await createSaveShelf({endpoint,mirror,session:sessionStorage});
  return {storage:saves.storage,saves};
}

export async function startGame(retry){
  let session;
  try {
    session=await openStorage(document.querySelector('#desktop-config'));
  } catch {
    retry('没能读到进度。可以检查一下浏览器是否允许保存网站数据。');
    return;
  }
  bindFolderLifecycle(session.storage);
  try {
    const winterFocused=document.activeElement?.closest('#opening .winter-entry a');
    const game=mountGame(session);
    if(session.saves?.consumeResume()){
      if(game.store.get().begun)await game.enter();
      else game.showWelcome('intro');
    }else if(winterFocused){
      const entries=document.querySelectorAll('#welcome .winter-entry a');
      Array.from(entries).find(link=>link.href===winterFocused.href)?.focus({preventScroll:true});
    }
  } catch(error){
    console.error('Game presentation could not be opened',error);
    retry('小屋这次没能展开，已经保存的进度还在。');
  }
}
