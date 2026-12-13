// The title painting and winter doorway are usable even if a room file
// stalls. Keep the original stylesheet order when attaching all the rooms.
function loadRoomStyles(){
  const fragment=document.querySelector('#room-styles').content;
  const ready=Array.from(fragment.querySelectorAll('link'),link=>new Promise((resolve,reject)=>{
    link.onload=resolve;
    link.onerror=reject;
  }));
  document.head.append(fragment);
  return Promise.all(ready);
}

const opening=document.getElementById('opening');
function retry(message){
  document.querySelector('#app').replaceChildren(opening);
  document.getElementById('boot-status').textContent=message;
  document.getElementById('boot-retry').hidden=false;
}

try {
  const [{startGame}]=await Promise.all([import('./main.js'),loadRoomStyles()]);
  await startGame(retry);
} catch {
  retry('没能打开小屋。网络恢复后，可以再试一次。');
}
