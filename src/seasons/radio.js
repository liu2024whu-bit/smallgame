import {cuesFor,selection,foley} from './soundscape.js';

const key='smallgame:seasons:radio';
export function preferences(data){
  return {on:data?.on!==false,effects:data?.effects!==false,
    level:Number.isFinite(data?.level)?Math.min(1,Math.max(0,data.level)):.53};
}

// One page owns one audio graph. Media stays streamed on phones. The
// analyser sits before the speaker gain so the lights never need a timer.
export function createRadio({report=()=>{},winter=false,initialSound=true}={}){
  let settings;
  try{settings=JSON.parse(localStorage.getItem(key));}catch{}
  const prefs=preferences(settings??{on:initialSound,effects:initialSound});
  let reading=false;
  let day,override,activated=false,context,media,music,fx,instruments,meter,samples;
  let active,swapping,playing=false,generation=0,muted=false,duck,returnLevel,peak=0;
  let queue=[],last=-1,failed=false,notify=()=>{};
  const track=()=>selection(day,override);
  const live=()=>activated&&!document.hidden&&!muted&&!!day;
  const audible=()=>live()&&prefs.on&&prefs.level>0;
  function persist(){
    try{localStorage.setItem(key,JSON.stringify(prefs));}catch{}
  }
  function mix(){
    if(!context)return;
    const vol=audible()&&!swapping?prefs.level:0;
    music.gain.setTargetAtTime(vol*(duck?.11:reading?.32:.61)*(active==='birthday'?1.21:1),context.currentTime,vol?.22:.044);
    fx.gain.setTargetAtTime(live()&&prefs.effects?.52:0,context.currentTime,.016);
  }
  function quiet(ms=1550){
    clearTimeout(returnLevel);
    duck=ms>0;
    if(!duck){mix();return;}
    returnLevel=setTimeout(()=>{duck=false;mix();},ms);
    mix();
  }
  function setup(){
    if(context)return;
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)throw Error();
    const graph=new Audio();
    try{
      music=graph.createGain();fx=graph.createGain();
      music.gain.value=fx.gain.value=0;
      music.connect(graph.destination);fx.connect(graph.destination);
      meter=graph.createAnalyser();meter.fftSize=1024;
      samples=new Float32Array(meter.fftSize);
      media=new window.Audio();
      media.preload='none';media.loop=true;
      graph.createMediaElementSource(media).connect(meter).connect(music);
      instruments=foley(graph,fx);
      context=graph;
    }catch(error){
      media=null;
      graph.close().catch(()=>{});
      throw error;
    }
  }
  function pulse(){
    if(!audible()||!playing||duck||context?.state!=='running'||!meter.getFloatTimeDomainData)return 0;
    meter.getFloatTimeDomainData(samples);
    let total=0;
    for(let i=0;i<samples.length;i+=4)total+=samples[i]*samples[i];
    const rms=Math.min(1,Math.sqrt(4*total/samples.length)*8.25);
    peak+=(rms-peak)*(rms>peak?.35:.11);
    return peak;
  }
  function unavailable(){
    if(!live()||failed)return;
    playing=false;failed=true;
    notify();
    report('这首还没放出来，过一会儿再试试吧。');
  }
  function start(){
    if(!audible()||failed||!media)return;
    const id=track().id;
    if(playing&&active===id&&!media.paused&&!media.error){mix();return;}
    peak=0;playing=false;
    const run=++generation;
    if(active!==id||media.error){
      active=id;
      media.src=track().file;
    }
    mix();
    media.onerror=()=>{if(run===generation&&audible())unavailable();};
    media.play().then(()=>{
      if(run!==generation)return;
      if(!audible()){media.pause();return;}
      playing=true;notify();
    }).catch(()=>{if(run===generation&&audible())unavailable();});
  }
  function update(){
    clearTimeout(swapping);swapping=null;
    if(!audible()){
      generation++;playing=false;
      if(media)media.pause();
    }else if(media&&active&&active!==track().id&&!media.paused){
      playing=false;
      generation++;
      swapping=setTimeout(()=>{swapping=null;start();},178);
    }else start();
    mix();notify();
  }
  function activate(){
    if(!day||muted||document.hidden)return;
    activated=true;
    if(!prefs.on&&!prefs.effects){update();return;}
    try{
      setup();
      if(context.state!=='running')context.resume().catch(()=>{if(audible()&&!failed)unavailable();});
      update();
    }catch{if(!failed)unavailable();}
  }
  function silence(){
    queue=[];last=-1;
    instruments?.stop();
    if(duck)quiet(0);
  }
  function visit(id){
    if(day===id)return;
    silence();
    day=id;reading=false;override=null;activated=false;failed=false;
    update();
  }
  function change(values){
    Object.assign(prefs,preferences({...prefs,...values}));
    if(!prefs.effects)silence();
    persist();failed=false;
    if(!activated&&!('on' in values))update();
    else activate();
  }
  function effects(kind,gain){
    if(prefs.effects&&live())instruments?.play(kind,gain);
  }
  function advance(age){
    if(!queue.length)return;
    if(age<0||age<last||!live()){silence();return;}
    last=age;
    while(queue.length&&queue[0][0]<=age){
      const [at,kind,gain]=queue.shift();
      if(age-at<.25)effects(kind,gain);
    }
  }
  function touch(animated=true){
    activate();
    if(!prefs.effects||!live())return;
    silence();
    queue=cuesFor(day);
    if(animated&&!winter)advance(0);
    else{
      const event=queue.shift();
      if(event)effects(event[1],event[2]);
      queue=[];
    }
    quiet(day==='youth'?3900:day==='dragon-boat'?2390:1710);
  }
  function visibility(){
    if(document.hidden){silence();update();context?.suspend().catch(()=>{});}
    else if(activated)activate();
  }
  // While reading, lower the music without changing the listening preference.
  function dim(value){
    if(reading===value)return;
    reading=value;mix();
  }
  // A movie preview or a separate letter has its own soundtrack.
  function cover(){
    const next=!!document.querySelector('dialog[open]:not(#winter-note)');
    if(next===muted)return;
    muted=next;
    if(muted)silence();
    update();
  }
  document.addEventListener('toggle',cover,true);
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pagehide',()=>{
    clearTimeout(swapping);swapping=null;
    silence();generation++;media?.pause();playing=false;
  });
  window.addEventListener('pageshow',e=>{if(e.persisted)visibility();});
  return {dim,activate,change,advance,touch,visit,quiet,silence,pulse,track,
    tune(id){override=id;change({on:true,level:prefs.level||.53});},
    get automatic(){return !override;},
    get playing(){return playing;},get failed(){return failed;},
    get prefs(){return prefs;},
    observe(callback){notify=callback;notify();},
  };
}
