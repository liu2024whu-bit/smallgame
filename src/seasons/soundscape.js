import {bounces} from './sky/movement.js';
import {meetingAt,waterAt,rings,rowing,splashAt} from './sky/cues.js';

// Only local recordings from the game. No network radio or imported library.
export const records=[
  {id:'window',name:'窗边'},
  {id:'pages',name:'慢慢翻页'},
  {id:'starlight',name:'晚一点的星光'},
  {id:'birthday',name:'生日快乐'},
];
const scenes=[
  ['window','harbour','newyear','journey','labour'],
  ['window','crockery','laba','eve','winter-solstice','thanks'],
  ['window','paper','reading','graduation','exam','teachers-day'],
  ['window','leaves','arbor','equinox','start-spring','womens-day','ordinary','dragon-head'],
  ['window','ring','hello','solstice'],
  ['pages','leaves','national','autumn','start-autumn','chongyang','valentine','mothers-day','start-summer'],
  ['pages','paper','meeting','little-year','lantern'],
  ['pages','film','may20'],
  ['pages','radio','fathers-day'],
  ['pages','bounce','youth'],
  ['pages','air','childrens-day','minor-heat'],
  ['pages','knock','halloween'],
  ['pages','stroke','dragon-boat'],
  ['pages','lantern','spring'],
  ['starlight','dew','white-dew','qingming','mid-autumn'],
  ['starlight','stars','qixi','goodnight'],
  ['starlight','snow','christmas-eve','start-winter','heavy-snow','christmas'],
  ['starlight','firework','year-end'],
  ['birthday','air','birthday'],
];
export const repertoire=new Map(scenes.flatMap(([record,effect,...days])=>days.map(id=>[id,{record,effect}])));
export function selection(id,override){
  const record=override||repertoire.get(id)?.record;
  return records.find(r=>r.id===record)||records[0];
}

// The same contact times drive the ink and foley. Discrete effects are
// queued by the scene clock; a stopped painting cannot keep bouncing.
export function cuesFor(id){
  const effect=repertoire.get(id)?.effect;
  switch(effect){
    case 'bounce':return bounces.slice(1).map((t,i)=>[t,effect,.79**i]);
    case 'ring':return rings[id].map((t,i)=>[t,id==='hello'?'bicycle':effect,1-i*.19]);
    case 'radio':return [[0,'static',.7],...rings[id].map(t=>[t,'dial',1])];
    case 'stroke':return Array.from({length:rowing.count},(_,i)=>[rowing.first+rowing.period*i,effect,1-.09*i]);
    case 'stars':return id==='qixi'?[[.12,'wings',.82],[meetingAt,'glass',.88],[waterAt,'dew',.46]]:
      [.12,.9,1.68].map((t,i)=>[t,'glass',.61-.11*i]);
    case 'dew':return [[.02,'leaves',.65],[id==='mid-autumn'?1.9:splashAt,effect,.86]];
    case 'knock':return [[0,effect,1],[.21,effect,.8],[.49,effect,.66]];
    case 'film':return [[0,effect,1],[.15,effect,.65],[1.67,effect,.79]];
    case 'crockery':return id==='laba'||id==='thanks'?[[0,'air',.4],[.68,effect,.47]]:
      [[id==='eve'?.21:.29,effect,.79]];
    case 'air':return id==='minor-heat'?[[0,'dial',.9],[.13,effect,.8]]:[[0,effect,.82]];
    default:return effect?[[0,effect,1]]:[];
  }
}

// Short, non-musical contacts. Each sound dies on its own bus. All the air,
// paper and water share a single buffer, including repeated taps.
export function foley(context,out){
  const noise=context.createBuffer(1,Math.ceil(context.sampleRate*1.8),context.sampleRate);
  const wave=noise.getChannelData(0);
  for(let i=0;i<wave.length;i++)wave[i]=Math.random()*2-1;
  const voices=new Set();
  function stop(){
    for(const voice of voices)voice.fade();
    voices.clear();
  }
  function play(kind,strength=1){
    if(voices.size>20)return;
    const start=context.currentTime,bend=1+(Math.random()-.5)*.047;
    function tap(hz,end,duration,level,delay=0,attack=.004,air=false){
      const at=start+delay,vol=context.createGain();
      const source=air?context.createBufferSource():context.createOscillator();
      const filter=air?context.createBiquadFilter():source;
      if(air){
        source.buffer=noise;filter.type='bandpass';filter.Q.value=.94;
        source.connect(filter);
      }
      filter.frequency.setValueAtTime(hz*bend,at);
      filter.frequency.exponentialRampToValueAtTime(end*bend,at+duration*(air?.85:.26));
      vol.gain.setValueAtTime(0,at);
      vol.gain.linearRampToValueAtTime(level*strength,at+attack);
      vol.gain.exponentialRampToValueAtTime(.00005,at+duration);
      filter.connect(vol).connect(out);
      const voice={fade(){
        const now=context.currentTime;
        vol.gain.cancelScheduledValues(now);
        vol.gain.setTargetAtTime(0,now,.006);
        source.stop(now+.036);
      }};
      voices.add(voice);
      source.onended=()=>{voices.delete(voice);source.disconnect();if(air)filter.disconnect();vol.disconnect();};
      if(air)source.start(at,Math.random()*.18);else source.start(at);
      source.stop(at+duration+.012);
    }
    const brush=(a,b,seconds,level,delay=0,rise=.034)=>tap(a,b,seconds,level,delay,rise,true);
    switch(kind){
      case 'bounce':case 'knock':case 'stroke':{
        const low=kind==='stroke',pitch=low?96:kind==='bounce'?158:235;
        tap(pitch*1.6,pitch,low?.42:.18,.165);
        tap(pitch*2.34,pitch*2.19,.104,.065);
        brush(1000,400,.114,.13,0,.003);
        if(low)brush(510,2170,.79,.095,.043,.108);
        break;
      }
      case 'dew':
        tap(418,1090,.164,.093,0,.009);tap(873,1560,.117,.035,.067);
        brush(1770,3810,.39,.039);break;
      case 'glass':case 'ring':case 'bicycle':case 'crockery':{
        const dry=kind==='crockery',bike=kind==='bicycle';
        const hz=dry?806:bike?1270:kind==='ring'?1393:1046,d=dry?.31:bike?.87:1.54;
        tap(hz,hz,d,.046);tap(hz*1.006,hz*1.005,d*.8,.034);
        tap(hz*2.676,hz*2.674,d*.48,.019);brush(3820,2700,.067,.067,0,.002);
        if(bike)tap(hz,hz,d*.51,.046,.061);
        break;
      }
      case 'film':case 'dial':
        tap(417,254,.053,.088);brush(2110,978,.087,.179,0,.002);
        if(kind==='film')brush(760,1620,.099,.087,.069,.013);break;
      case 'static':brush(1100,3710,1.52,.031,0,.22);break;
      case 'wings':case 'paper':
        brush(634,1502,.33,.108,0,.047);brush(2207,577,.432,.06,.09,.077);
        if(kind==='wings')brush(410,1220,.36,.085,.34,.068);break;
      case 'snow':brush(1190,2970,.97,.038,0,.25);brush(245,735,1.1,.05,.12,.176);break;
      case 'firework':
        tap(111,51,.63,.126);brush(330,100,1.29,.22,0,.009);
        for(let i=0;i<6;i++)brush(2100,490,.19,.089,.185+i*.063,.004);break;
      case 'harbour':brush(462,1379,1.56,.071,0,.35);brush(1650,621,.83,.062,.49,.133);break;
      case 'leaves':case 'lantern':case 'air':
        brush(427,907,1.28,.081,0,.217);brush(1128,541,1.08,.046,.19,.12);
        if(kind==='leaves')for(const t of [.15,.28,.56,.79])brush(2870,2210,.29,.029,t,.046);
        break;
    }
  }
  return {play,stop};
}
