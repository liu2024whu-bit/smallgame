// Coordinates use the final uncropped plate, shared by hit testing and light.
// A finger only needs to land on the painted subject, never on an exact pixel.
const scenes={
  qixi:[
    ['柳梢旁有两颗星，挨得特别近。',.66,.19,.105,'双星'],
    ['水面上，哪两朵花也亮着呢？',.39,.85,.16,'河灯'],
    ['星光穿过的那道弯，能从这岸走到那岸。',.65,.60,.15,'石桥'],
  ],
  valentine:[
    ['两枝玫瑰，挑哪一枝好呢？',.72,.55,.22,'玫瑰'],
    ['两枝都舍不得放下。缎带里好像还藏着什么。',.84,.81,.16,'蝴蝶结'],
  ],
  lantern:[
    ['街上那盏最大的红灯笼亮了。',.72,.16,.16,'红灯笼'],
    ['还有谁，正竖着耳朵等呢？',.31,.58,.22,'兔子灯'],
  ],
  'mid-autumn':[
    ['桂花旁边，第一轮月亮升起来了。',.33,.20,.16,'明月'],
    ['风一停，湖面也亮了。',.36,.68,.16,'倒影'],
    ['最后一轮，捧在手里还有点烫。',.46,.85,.14,'茶盏'],
  ],
  halloween:[
    ['南瓜笑得这么开心，藏着什么呢？',.39,.65,.20,'南瓜灯'],
    ['有两只耳朵露出来了。',.63,.32,.15,'小猫'],
  ],
  birthday:[
    ['小火苗等着听你的愿望呢。',.5,.24,.17,'烛火'],
  ],
  graduation:[
    ['谁把窗户开得这么大？',.57,.19,.32,'窗户'],
    ['风把同学录翻到最后一页了。',.36,.72,.21,'同学录'],
  ],
  'dragon-boat':[
    ['远处的水面上，鼓点越来越近。',.78,.32,.21,'龙舟'],
    ['近处还有一只没拆的粽子。',.41,.56,.32,'粽子'],
  ],
};
export const gesture=item=>scenes[item.id]??null;
export function touches(step,x,y,padding=0){
  const [,u,v,r]=step;
  return Math.hypot(x-u,(y-v)/1.5)<=Math.max(r,padding);
}
export function bindOpening(image,caption,done,touch){
  const spot=document.createElement('button');
  spot.className='touch-point';
  image.after(spot);
  let steps,index=0;
  function light(x,y){
    if(image.parentElement.dataset.live!=='true'||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    const glow=document.createElement('i');
    glow.className='fleck';
    glow.style.left=x*100+'%';glow.style.top=y*100+'%';
    image.after(glow);
    glow.addEventListener('animationend',()=>glow.remove(),{once:true});
  }
  function show(){
    const [clue,x,y,r,label]=steps[index];
    caption.textContent=clue;
    spot.setAttribute('aria-label',label);
    spot.style.cssText='left:'+x*100+'%;top:'+y*100+'%;width:'+r*180+'%';
  }
  function advance(){
    if(!steps)return;
    const [,x,y]=steps[index];
    if(index+1<steps.length||steps!==scenes.graduation)touch(x,y);
    if(++index<steps.length)show();
    else {stop();done();}
  }
  function stop(){
    steps=null;
    spot.hidden=true;
    image.parentElement.classList.remove('searching');
  }
  spot.onclick=advance;
  image.onclick=e=>{
    if(!steps)return;
    const rect=image.getBoundingClientRect();
    const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
    if(touches(steps[index],x,y,22/rect.width))advance();
    else light(x,y);
  };
  stop();
  return {stop,start(item){
    steps=gesture(item);
    if(!steps)return;
    index=0;
    image.parentElement.classList.add('searching');
    spot.hidden=false;
    show();
  }};
}
