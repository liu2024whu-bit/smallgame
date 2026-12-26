// A subset keeps the two headings small. Never mix brush and fallback
// characters within a personal inscription.
const glyphs=new Set('雪夜来信圣诞快乐平安喜新年元旦跨岁如意冬日暖心愿望成真祝你生日幸福万事顺遂一切都好有爱星光常在想念圆满欢长久美梦见好运相伴写张贺卡春过除夕丁未羊大吉丙午正月初一万家灯火花盏河畔烟零点倒数钟迎常面双吃嘛香去看山海新守岁光好运长风起时今宵团圆如意恭发财安明朝报晓马到两笔');
const pen='KaiTi, STKaiti, "Noto Serif SC", serif';
export const hasBrushGlyphs=text=>Array.from(text).every(ch=>glyphs.has(ch));
export function brushFont(text){
  return hasBrushGlyphs(text) ? 'WinterBrush, '+pen : pen;
}

export async function prepareInk(){
  if(!document.fonts)return;
  // A card is drawn into pixels. Give it a bounded wait for local faces
  // before taking the first impression, even when the user exports instantly.
  const ready=Promise.allSettled([
    document.fonts.load('64px WinterScript','Merry Christmas'),
    document.fonts.load('96px WinterBrush','圣诞快乐'),
    document.fonts.load('54px WinterPen','丁未羊年'),
  ]);
  let timer;
  await Promise.race([ready,new Promise(resolve=>{timer=setTimeout(resolve,2400);})]);
  clearTimeout(timer);
}
