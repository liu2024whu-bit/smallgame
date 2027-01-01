// Offline only. Use the little room's piano voicing and render the other
// instruments to the same space. Phones stream just the finished mix.
import {pianoStrings} from '../../src/services/piano-voice.js';
import {arrange} from './arrange.js';

const rate=32000;
// attack, time to -40 dB, level, partial weights. Sustained tones have
// a delayed vibrato. Plucks lose their upper harmonics first.
const timbres={
  harp:[.006,2.25,.89,[1,.32,.17,.18,.04,.02]],
  rhodes:[.009,2.58,.89,[1,.28,.055,0,.015,.04]],
  guitar:[.005,1.88,.9,[.97,.48,.23,.09,.15,.05,.035]],
  qin:[.008,2.15,.83,[.8,.61,.38,.13,.21,.1,.14,.08]],
  marimba:[.005,.96,1.1,[1,0,.035,.26]],
  wood:[.004,.62,1.03,[1,.26,.14,.12,.09,.035]],
  lute:[.004,1.34,.81,[.85,.61,.32,.25,.31,.17,.11,.09]],
  pizz:[.009,.82,1.1,[.83,.56,.39,.13,.05]],
  vibes:[.005,2.9,.8,[1,.026,.02,.095,0,.017]],
  bass:[.013,1.95,1,[1,.49,.22,.1,.04]],
  flute:[.076,0,.68,[1,.23,.16,.018,.02]],
  xiao:[.142,0,.67,[.95,.12,.28,.16,.031]],
  reed:[.055,0,.62,[.97,.115,.46,.086,.23,.04,.07,.01,.05]],
  cello:[.118,0,.79,[.75,.54,.45,.29,.19,.19,.13,.074,.05]],
  viola:[.21,0,.73,[.93,.52,.29,.18,.12,.089,.08,.053]],
  horn:[.082,0,.73,[.94,.56,.36,.1,.075,.035]],
};

function rand(){
  let seed=34671;
  return ()=>{seed=seed*16807%2147483647;return seed/1073741824-1;};
}
function space(ctx,output,decay){
  const reverb=ctx.createConvolver(),room=ctx.createBuffer(2,Math.ceil(rate*decay),rate),noise=rand();
  for(let ch=0;ch<2;ch++){
    const pcm=room.getChannelData(ch);
    let soft=0;
    for(let i=680;i<pcm.length;i++){
      soft=soft*.72+noise()*.28;
      pcm[i]=soft*Math.exp(-5.4*i/pcm.length);
    }
  }
  reverb.buffer=room;
  const wet=ctx.createGain();
  wet.gain.value=.43;
  output.connect(reverb).connect(wet).connect(ctx.destination);
  output.connect(ctx.destination);
}
function voice(ctx,out,hiss,{voice:v,midi,t,length,gain,pan}){
  const frequency=440*2**((midi-69)/12);
  const p=ctx.createStereoPanner();p.pan.value=pan;
  p.connect(out);
  const level=gain*(midi>73?.84:1);
  function burst(duration,loudness,filter,hz,q=.81){
    const sample=ctx.createBufferSource(),amp=ctx.createGain(),eq=ctx.createBiquadFilter();
    sample.buffer=hiss;sample.loop=true;
    eq.type=filter;eq.frequency.value=hz;eq.Q.value=q;
    sample.connect(eq).connect(amp).connect(p);
    amp.gain.setValueAtTime(0,t);
    amp.gain.linearRampToValueAtTime(level*loudness,t+duration*.123);
    amp.gain.exponentialRampToValueAtTime(.0001,t+duration);
    sample.start(t,t%1);sample.stop(t+duration);
  }
  function wave(hz,amount,attack,tail,inharmonic=false){
    if(hz>=rate*.42)return;
    const source=ctx.createOscillator(),amp=ctx.createGain(),a=amp.gain;
    source.connect(amp).connect(p);
    const peak=amount*level;
    const onset=t+Math.min(length*.39,attack);
    source.frequency.value=hz;
    a.setValueAtTime(0,t);a.linearRampToValueAtTime(peak,onset);
    let stop;
    if(!tail){
      const end=t+length;
      source.detune.setValueAtTime(-8,t);
      source.detune.linearRampToValueAtTime(1,onset);
      if(length>.34){
        const line=Float32Array.from({length:Math.ceil(length*75)},(_,j)=>
          1+Math.min(j/4,5.8)*Math.sin((4.6+.22*Math.sin(t))*j*2*Math.PI/75));
        source.detune.setValueCurveAtTime(line,onset+.01,length);
      }
      a.linearRampToValueAtTime(.74*peak,end);
      stop=end+Math.min(.53,attack*2.5+.091);
    }else{
      if(inharmonic){
        source.detune.setValueAtTime(9,t);source.detune.exponentialRampToValueAtTime(.2,t+.084);
      }
      const held=Math.min(tail,length+.13);
      a.exponentialRampToValueAtTime(peak*.01**(held/tail),onset+held);
      stop=onset+held+Math.min(.53,tail*.34);
    }
    a.exponentialRampToValueAtTime(.000001,stop);source.start(t);source.stop(stop);
  }
  if(v==='d'||v==='s'||v==='t'){
    if(v==='d'){
      wave(92,.88,.007,.4);wave(154,.62,.007,.28);burst(.1,.67,'lowpass',620);
    }else if(v==='s')burst(.175,.26,'highpass',6300);
    else{wave(728,.31,.002,.062);wave(1274,.2,.002,.041);burst(.04,.69,'bandpass',1240);}
  }else if(v==='piano'){
    for(const h of pianoStrings(midi-60))wave(h.frequency,h.level*4.64,.007,h.tail);
    burst(.062,.16,'bandpass',920);
  }else{
    const [attack,tail,amount,partials]=timbres[v];
    const bowed=!tail;
    const plucked=['guitar','lute','qin','pizz'].includes(v);
    for(let j=0;j<partials.length;j++){
      if(!partials[j])continue;
      const ratio=j+1;
      const base=frequency*ratio*(1+(bowed?0:.00011)*j*j);
      wave(base,amount*partials[j],attack*(1+.08*j),tail/(1+j*.54),plucked);
      if(j<2&&['qin','lute','viola','horn','rhodes','vibes'].includes(v))
        wave(base*1.0026,amount*partials[j]*.26,attack*1.08,tail/(1+j*.53));
    }
    if(plucked)burst(.093,.22,'bandpass',1900);
    if(bowed)burst(length+.17,v==='xiao'?.19:.072,'bandpass',2200);
  }
}

export async function render(row){
  const {notes,seconds,decay}=arrange(row),n=Math.round(seconds*rate);
  const ctx=new OfflineAudioContext(2,n+rate*5,rate),bus=ctx.createGain();
  const hiss=ctx.createBuffer(1,rate,rate),noise=rand();
  hiss.getChannelData(0).set(Float32Array.from({length:rate},noise));
  space(ctx,bus,decay);
  for(const note of notes)voice(ctx,bus,hiss,note);
  const music=await ctx.startRendering();
  // Fold the final room reflections under beat one instead of chopping them.
  const tracks=[music.getChannelData(0),music.getChannelData(1)];
  let peak=0,total=0;
  for(const track of tracks)for(let i=0;i<n;i++){
    const a=(track[i]+=track[i+n]||0);
    peak=Math.max(peak,Math.abs(a));total+=a*a;
  }
  const level=Math.min(.83/peak,.085/Math.sqrt(total/(2*n)));
  const pcm=new Int16Array(n*2);
  for(let i=0;i<n;i++)for(let ch=0;ch<2;ch++)
    pcm[i*2+ch]=Math.round(32767*level*tracks[ch][i]);
  const bytes=new Uint8Array(pcm.buffer);
  let data='';
  for(let i=0;i<bytes.length;i+=16384)data+=String.fromCharCode(...bytes.subarray(i,i+16384));
  return btoa(data);
}
