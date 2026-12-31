import {maxShots,shot,zero} from './score.js';
import {frameFor,paintNight} from './midnight.js';
import {surfacePixels} from './frames.js';
import {imageAt} from '../photos.js';
import {plateURL,occasion} from '../catalog.js';

async function midnightPlates(id,image){
  const [clock,river]=await Promise.all([
    imageAt('assets/seasons/midnight-clock.webp'),
    id==='year-end'&&image?image:imageAt(plateURL(occasion('year-end'))),
  ]);
  return {clock,river};
}

// Playback for already delivered river letters. Replies always go to the
// lakeside editor. The original recording remains intact for replay.
export function createNight($,{view,save,listen,reply}){
  const dialog=$('midnight-sky'),canvas=$('night-sky'),bottom=$('night-bottom');
  const voice=$('night-voice');
  const replay=$('night-replay'),done=$('night-done'),picture=$('night-save');
  const ctx=canvas.getContext('2d',{alpha:false});
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const mobile=matchMedia('(pointer:coarse), (max-width:850px)');
  let current,draft,plates,replyShots,live,automatic,frame,last,time,previous,serial=0,quiet,shown,painting;
  function fit(){
    if(!dialog.open)return;
    const [w,h]=surfacePixels(canvas.clientWidth,canvas.clientHeight,devicePixelRatio,false,mobile.matches);
    if(w&&h&&(w!==canvas.width||h!==canvas.height)){canvas.width=w;canvas.height=h;}
    if(plates)render();
  }
  function feedback(){
    done.hidden=!replyShots.length;
    voice.textContent=done.hidden?'你也来放一朵？':'把这场烟花也寄回去？';
  }
  function reveal(){
    if(shown)return;
    shown=true;bottom.hidden=false;
    picture.disabled=painting;
    feedback();
  }
  function draw(ctx,w,h,small=false){
    paintNight(ctx,w,h,plates,draft,time,live,small,automatic);
  }
  function render(){
    if(!plates||!dialog.open)return;
    if(time>=zero+1.76)reveal();
    draw(ctx,canvas.width,canvas.height,mobile.matches);
  }
  function tick(ms){
    frame=0;
    if(!dialog.open||document.hidden||!plates)return;
    if(last&&ms-last<(mobile.matches?28:15)){queue();return;}
    if(last)time+=Math.min(.12,(ms-last)/1000);
    last=ms;
    live=live.filter(s=>s.at+(s.water?4.01:2.5)>time);
    render();queue();
  }
  function queue(){
    if(!frame&&plates&&dialog.open&&!document.hidden&&(!quiet||live.length))frame=requestAnimationFrame(tick);
  }
  function run(instant){
    cancelAnimationFrame(frame);frame=last=0;
    quiet=instant;automatic=!instant;time=instant?zero+2.11:0;shown=false;
    live=[];previous=undefined;bottom.hidden=true;picture.disabled=true;
    voice.textContent='';
    if(!instant)listen();
    render();queue();
  }
  function light(x,y){
    if(!plates)return;
    if(time<zero)time=zero+.01;
    const {water}=frameFor(canvas.width/canvas.height);
    if(y>=water){
      automatic=false;
      live=live.filter(s=>!s.water).slice(-7);
      live.push({water:true,x,at:time});
      if(quiet&&!frame)last=0;
      queue();return;
    }
    const count=replyShots.length;
    const row=shot(x,(y-.072)/(water-.139),count?time-(previous??time-.6):0,(count+2)%5);
    previous=time;automatic=false;
    const event={x:row[0]/100,y:row[1]/100,hue:row[3],at:time};
    replyShots.push(row);
    if(replyShots.length>maxShots){
      replyShots.shift();replyShots[0][2]=0;
    }
    live=live.filter(s=>!s.water).slice(-7);live.push(event);
    if(shown)feedback();
    if(quiet&&!frame)last=0;
    render();queue();
  }
  canvas.onclick=e=>{
    const r=canvas.getBoundingClientRect();
    if(e.detail===0&&e.clientX===0&&e.clientY===0)light(.44,.3);
    else light((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
  };
  canvas.onkeydown=e=>{
    if(e.key==='ArrowDown'){e.preventDefault();light(.27,1);return;}
    if(![' ','Enter'].includes(e.key)||e.repeat)return;
    e.preventDefault();light(.21+((draft.salvo?.length||live.length)*.371)%.61,.24);
  };
  done.onclick=()=>{
    if(!replyShots.length)return;
    const answer=replyShots;
    dialog.close();
    reply(answer);
  };
  replay.onclick=()=>{canvas.focus({preventScroll:true});run(false);};
  $('night-close').onclick=()=>dialog.close();
  picture.onclick=async()=>{
    const run=serial;
    const out=document.createElement('canvas');
    painting=picture.disabled=true;
    try{
      const ratio=canvas.width/canvas.height;
      out.width=Math.round(current.edge*Math.min(1,ratio));
      out.height=Math.round(current.edge*Math.min(1,1/ratio));
      draw(out.getContext('2d',{alpha:false}),out.width,out.height);
      await save(out,'四季来信·一起跨年',()=>dialog.open&&run===serial);
    }catch{if(run===serial)voice.textContent='这张画没存下来，稍后再试试。';}
    finally{out.width=1;if(run===serial){painting=false;picture.disabled=!shown;}}
  };
  const resize=new ResizeObserver(fit);
  reduce.addEventListener('change',()=>{if(reduce.matches&&plates&&dialog.open)run(true);});
  dialog.addEventListener('close',()=>{
    if(dialog.open)return;
    serial++;resize.disconnect();
    cancelAnimationFrame(frame);frame=0;
    plates=current=draft=live=replyShots=null;canvas.width=canvas.height=1;
  });
  document.addEventListener('visibilitychange',()=>{last=0;queue();});
  async function enter(){
    if(dialog.open)return;
    const runID=++serial;
    current=view();draft=current.card;replyShots=[];plates=null;painting=false;
    done.hidden=true;
    voice.textContent='快到零点了。';
    picture.disabled=bottom.hidden=true;
    dialog.showModal();
    resize.observe(canvas);fit();
    try{
      const pair=await midnightPlates(draft.id,current.painting);
      if(runID!==serial||!dialog.open)return;
      plates=pair;
      run(reduce.matches||draft.motion==='still');
    }catch{
      if(runID===serial)voice.textContent='插画没能打开。信还在，稍后可以再试。';
    }
  }
  $('midnight').onclick=enter;
}
