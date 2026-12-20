// Slightly stretched partials and a pair of nearly unison strings.
// Each hammer leaves the higher partials to decay before the soundboard.
const strings=[
 [1,0,.149,3.2],[1,2.5,.043,2.45],
 [2,-1.3,.081,1.7],[3,0,.039,1.1],[4,0,.018,.74],
 [5,0,.013,.43],[7,0,.008,.24],[9,0,.004,.16],
];
export function pianoStrings(note){
 const frequency=261.625565*2**(note/12),register=note/24;
 return strings.map(([k,cents,level,tail])=>({
  frequency:frequency*k*(1+.00013*(k*k-1))*2**(cents/1200),
  level:level*(1-register*(k>2?.46:.11)),
  tail:tail*(1-register*.42),
 }));
}
const felts=new WeakMap();
function hammer(context){
 if(!felts.has(context)){
  const b=context.createBuffer(1,Math.ceil(context.sampleRate*.027),context.sampleRate);
  const data=b.getChannelData(0);
  let low=0;
  for(let i=0;i<data.length;i++){
   const t=i/data.length;
   low+=.29*(Math.random()*2-1-low);
   data[i]=low*.048*Math.min(1,t*16)*(1-t)**4;
  }
  felts.set(context,b);
 }
 return felts.get(context);
}

export function playPianoVoice(context,output,note,delay=0){
 if(!context||!Number.isInteger(note)||note<0||note>=25)return;
 const at=context.currentTime+delay;
 const damper=context.createGain(),oscillators=[];
 damper.connect(output);
 const knock=context.createBufferSource();
 knock.buffer=hammer(context);
 knock.playbackRate.value=.9+note/48;
 knock.connect(damper);knock.start(at);
 knock.onended=()=>knock.disconnect();
 let alive=0;
 for(const {level,frequency,tail} of pianoStrings(note)){
  if(frequency>=context.sampleRate/2)continue;
  const string=context.createOscillator(),gain=context.createGain();
  string.frequency.value=frequency;
  const g=gain.gain;
  g.setValueAtTime(0,at);
  g.linearRampToValueAtTime(level,at+.004);
  g.exponentialRampToValueAtTime(level*.55,at+Math.min(.09,tail*.16));
  g.exponentialRampToValueAtTime(.00005,at+tail);
  string.connect(gain).connect(damper);
  string.start(at);string.stop(at+tail+.025);
  oscillators.push(string);alive++;
  string.onended=()=>{
   string.disconnect();gain.disconnect();
   if(!--alive)damper.disconnect();
  };
 }
 // Even a quick tap lets the felt strike sound. A held key rings freely.
 return ()=>{
  if(!alive)return;
  const lift=Math.max(at+.084,context.currentTime);
  damper.gain.setTargetAtTime(0,lift,.055);
  for(const oscillator of oscillators)oscillator.stop(lift+.4);
 };
}
