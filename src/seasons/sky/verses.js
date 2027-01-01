import {invitationFor} from '../studio/invitations.js';

const names={'dragon-head':'燕子乘风',equinox:'春日双蝶','start-summer':'彩绳轻摇','minor-heat':'窗边凉风','heavy-snow':'雪人戴帽'};
export const lightName=(id,index,fallback)=>index===0&&names[id]||fallback;
export function lightVerse(item){
  const lines=invitationFor(item.id);
  return lines.title?lines:{...lines,title:item.id==='year-end'?'零点来信':item.title};
}
