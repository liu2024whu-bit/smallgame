// The picture's metre is expressed in eighths. Dots leave space for the soloist.
// Figures in the left hand are degrees relative to this bar's bass.
const scales={
  major:[0,2,4,5,7,9,11],lydian:[0,2,4,6,7,9,11],
  dorian:[0,2,3,5,7,9,10],mix:[0,2,4,5,7,9,10],minor:[0,2,3,5,7,8,10],
};
const hands={
  tide:['harp','1.53..95.3','15.29.35.5'],
  hearth:['guitar','1.3.5..3','1..5.3.5'],
  lantern:['pizz','1.5..3.5','1.3.5.31','..t...t.'],
  dance:['qin','15.3..53','1.5.3.5.','d..t..t.'],
  waltz:['piano','1.3.5.','1.53.9'],
  breath:['qin','1.....5.','..5.9...'],
  swing:['guitar','1..3.5.3','1..53..5','....s..s'],
  grove:['harp','1.3.5.9.','..5.31.3'],
  rain:['harp','...5..9.','1....3..'],
  book:['piano','1..5..3.5.','..53..925.'],
  cradle:['guitar','1.53..5.','1.25.3.5'],
  walk:['pizz','1..35..3.5','1.535.1.3.'],
  court:['rhodes','1..3..5.','..35.3.5','d..st.s.'],
  kite:['pizz','1..5..31','1.3.55..','...t..s.'],
  cinema:['rhodes','1..3.5..','1.5.39..'],
  oars:['wood','1.5.1..5','1..531.3','d..td.t.'],
  answer:['harp','1..5..3.','...39..5'],
  bossa:['guitar','1..3.5.3','1.3..35.','..s..s.t'],
};
function centred(n,low){
  while(n<low)n+=12;
  while(n>=low+12)n-=12;
  return n;
}
export function arrange([id,,root,mode,bpm,lead,reply,style,width,harmony,text]){
  const unit=30/bpm,bars=text.split('|'),notes=[],scale=scales[mode];
  const [keys,even,odd,hits]=hands[style];
  const pitch=n=>root+12*Math.floor((n-1)/7)+scale[((n-1)%7+7)%7];
  const room=['cinema','breath','rain','answer','tide'].includes(style);
  const lilting=style==='swing'?.236:style==='lantern'?.066:0;
  const speed=Array.from({length:16},(_,b)=>unit*(1+.013*Math.sin(b*1.47)+((b+1)%8===0?.043:0)));
  let elapsed=0;
  for(let bar=0;bar<16;bar++){
    const i=bar%8,second=bar>=8,step=speed[bar];
    const put=(at,voice,midi,length,level,pan)=>{
      const t=elapsed+(at+(at%2===1?lilting:0))*step;
      const shift=.011*Math.sin(notes.length*3.69+i*4.6);
      notes.push({voice,midi,t:t+.016+shift,length:length*step,gain:level*(1+.048*Math.cos(notes.length*2.4)),pan});
    };
    const r=Number(harmony[i]),bass=centred(pitch(r),36),base=centred(pitch(r),48);
    const chord=n=>base+pitch(r+n-1)-pitch(r);
    const hand=(bar+Number(second))%2?odd:even;
    const pulse=['walk','lantern','dance','court','oars','bossa'].includes(style);
    if(!room||i%4!==2||second)put(0,room?'cello':'bass',bass,pulse?2.35:width*.83,room?.23:.47,-.04);
    if(pulse&&(i%2||second))put(Math.ceil(width/2), 'bass',bass+7,1.55,.32,.09);
    if((second||style==='cinema') && !pulse && (i%2===0||room)){
      put(.09,'viola',chord(3),width*.94,.137,-.43);
      put(.12,'viola',chord(5),width*.9,.109,.51);
    }
    const swap=style==='answer'?Boolean((bar+Number(second))%2)
      :second?(i<4||i===6):(i===3||i===7)&&style!=='rain';
    const solo=swap?reply:lead;
    const phrase=bars[i];
    for(let j=0;j<width;j++){
      const degree=parseInt(phrase[j],16);
      if(Number.isFinite(degree)){
        let beats=1;
        while(phrase[j+beats]==='-')beats++;
        const key=pitch(degree)+(solo==='cello'?-12:0);
        const expressive=beats>1?.93:.81;
        const strength=(j===0?1.04:.94)*(beats===1?.87:1)*(i===7?.88:1);
        const pan=(swap?1:-1)*(style==='answer'?.46:.16);
        put(j,solo,key,beats*expressive,strength,pan);
        if(second&&beats>=3&&i!==7){
          const high=centred(chord(5),key-5);
          put(j+beats-1,lead==='vibes'?'harp':'vibes',high,.75,.21,-pan-.21);
        }
      }
      if(hand[j]&&hand[j]!=='.'){
        const key=chord(+hand[j]);
        put(j+.034,keys,key,1.29,(j?.34:.37)*(room?.82:1),j%2?-.31:.31);
        if(['bossa','swing','court','waltz'].includes(style)&&j>0&&hand[j]==='3')
          put(j+.067,keys,chord(5),1.04,.19,-.12);
      }
      if(hits?.[j]&&hits[j]!=='.'&&(second||i>0||style==='oars')){
        const hit=hits[j];
        put(j,hit,hit==='d'?39:67,.5,(style==='oars'?.47:.25)*(second?1:.75),hit==='d'?0:-.2);
      }
    }
    elapsed+=width*step;
  }
  return {id,notes,seconds:elapsed,decay:room?2.4:1.58};
}
