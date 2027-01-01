import {rise} from './growth.js';
import {countdown} from './midnight.js';

// Painted windows, measured up from the bottom edge of each 1200-unit
// landscape. Their own ripples stay in the water below the same house.
const town=[
  [59,138],[96,113],[138,103],[192,104],[237,107],[290,96],[333,90],
  [365,95],[413,90],[477,85],[539,85],[633,78],[991,77],[1090,82],[1115,79],
];
const river=[
  [285,124],[365,128],[400,121],[463,125],[516,119],[559,123],[675,122],
  [739,129],[801,125],[846,124],[882,128],[926,128],[975,130],[1107,131],[1145,126],
];

// In the clock the village wakes at midnight. Across the river the
// windows answer the wish, starting from the light nearest the lantern.
export function bankLight(spring,x,centre,phase,writing){
  const distance=Math.abs(x-(spring?centre:138))/1200;
  if(spring)return rise((writing-.075-distance*.77)*3.12);
  const age=phase-countdown-.19-distance*1.24;
  return rise(age*3.1)*(.48+.52*rise((1.84-age)/1.35));
}

export function shore(ctx,stamp,gold,light,accent,land,bottom,cx,time,spring,phase,writing,gain){
  if(!land||(spring?writing<=.075:phase<countdown))return;
  const row=spring?river:town;
  const k=land/1200,water=spring?104:62;
  const n=land<650?4:7;
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  ctx.translate(0,bottom);
  ctx.scale(k,k);
  for(let i=0;i<row.length;i++){
    const [x,y]=row[i];
    const a=bankLight(spring,x,cx/k,phase,writing)*gain;
    if(a<.01)continue;
    const flicker=(.78+.22*Math.sin(i*7.4))*(.86+.14*Math.cos(i*3.8+time*2.14));
    stamp(accent,x,-y,57,a*flicker*.25);
    stamp(gold,x,-y,24,a*flicker*.56);
    stamp(light,x,-y,9,a*flicker*.58);
    ctx.save();
    ctx.scale(1,.185);
    for(let j=0;j<n;j++){
      const z=(j+.5)/n;
      const wave=i*17+j*13.7+time*(1.4+z);
      const dx=(4+z*8)*Math.sin(wave*.67);
      const dy=water*(.96-.84*z)+2*Math.sin(wave);
      const sheen=.5+.5*Math.cos(wave);
      stamp(j%3?gold:accent,x+dx,-dy/.185,11+23*sheen,a*(1-.63*z)*(.18+.62*sheen**2));
    }
    ctx.restore();
  }
  ctx.restore();
}
