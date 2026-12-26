// The title painting and seasonal doorway remain usable while the room loads.
const packed=!new URLSearchParams(location.search).has('source');
const version=new URL(import.meta.url).search;
function attach(link){
  return new Promise((resolve,reject)=>{
    link.onload=resolve;
    link.onerror=()=>{link.remove();reject(new Error('Style unavailable'));};
    document.head.append(link);
  });
}
function sourceSheets(){
  const fragment=document.querySelector('#room-styles').content;
  return Promise.all(Array.from(fragment.querySelectorAll('link'),attach));
}
function loadRoomStyles(){
  if(!packed)return sourceSheets();
  const link=document.createElement('link');
  link.rel='stylesheet';
  link.href='styles/rooms.css'+version;
  return attach(link).catch(sourceSheets);
}
function loadGame(){
  const source=()=>import('./main.js');
  return packed?import('./packed/rooms.js'+version).catch(source):source();
}
const opening=document.getElementById('opening');
function retry(message){
  document.querySelector('#app').replaceChildren(opening);
  document.getElementById('boot-status').textContent=message;
  document.getElementById('boot-retry').hidden=false;
}
try {
  const [{startGame}]=await Promise.all([loadGame(),loadRoomStyles()]);
  await startGame(retry);
} catch {
  retry('没能打开小屋。网络恢复后，可以再试一次。');
}
