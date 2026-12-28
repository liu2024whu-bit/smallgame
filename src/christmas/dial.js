import {rise} from './growth.js';
import {countdown} from './midnight.js';
import {glimmer} from './lustre.js';

const {PI,sin,cos,exp}=Math;
const turn=2*PI;
const windows=[
  [-.065,.224],[-.044,.227],[-.022,.218],[.007,.219],[.018,.226],
  [.036,.213],[.063,.222],[.073,.214],[.077,.188],[.098,.218]
];

// The final tick lights the painted village at the foot of the dial.
// Coordinates are measured from the spindle in units of the scene scale.
export function village(stamp,gold,light,size,t,phase){
  for(let i=0;i<windows.length;i++){
    const [x,y]=windows[i];
    const lit=phase<0?.19:rise((phase-countdown+.08-i*.072)*5);
    if(!lit)continue;
    const pulse=.84+.16*sin(t*2.6+i);
    stamp(gold,size*x,size*y,.056*size,lit*pulse*.55);
    stamp(light,size*x,size*y,.013*size,lit*pulse);
  }
}

// The same time coordinate drives the ring in the live view and movie.
// Droplets are re-sampled along their own paths so they cannot lag a frame.
export function strokeOfTwelve(stamp,gold,light,mist,size,phase){
  if(phase<0||phase>countdown+2.55)return;
  const last=phase>=countdown;
  const age=last?phase-countdown:phase%1;
  const n=size<400?38:65;
  for(const sign of [-1,1])for(let i=0;i<n;i++){
    const v=i/n;
    const delay=last?v*.78:v*.35;
    const t=age-delay;
    if(t<0)continue;
    const tip=last?rise(t/.98):rise(t/.64);
    const turnTo=PI*tip;
    const rad=.318+.015*(1-v)+.005*sin(34*v)+.007*v*cos(i*31);
    const a=sign*turnTo;
    const s=sin(a),c=cos(a);
    const alpha=(1-v)**1.55*(1-rise((tip-.73)/.27));
    if(alpha>.01){
      const x=rad*s*size,y=-rad*c*size;
      stamp(i%5===0?light:gold,x,y,size*(.012+.01*(1-v)),alpha);
      if(i%6===0)stamp(gold,x,y,size*.075,alpha*.47);
      if(!i)stamp(glimmer(),x,y,size*.098,alpha);
    }
  }
  if(!last)return;
  // Launched at the twelve hour marks. Falling sparks separate into warm
  // and blue layers at the rim, then disappear above the bank.
  const tails=size<420?10:16;
  for(let hour=0;hour<12;hour++){
    const theta=turn*hour/12,beat=age-(1-cos(theta))*.27;
    if(beat<=0||beat>2)continue;
    for(let i=0;i<tails;i++){
      const z=(i*.6180339+hour*.371)%1;
      const t=beat-.27*z;
      if(t<0||t>1.61)continue;
      const radius=.306+(.077+.13*z)*(1-exp(-t*3.33));
      const a=theta+.19*sin(i*22+hour)*rise(t*2);
      const x=size*radius*sin(a),y=size*(.115*t*t-radius*cos(a));
      const alpha=rise(t*9)*(1-rise((t-.49)/1.1))*(.72+.28*sin(i+t*9));
      stamp(i%3?gold:mist,x,y,size*(.008+.014*z),alpha);
      if(i%6===1)stamp(light,x,y,size*.041,alpha*.28);
    }
  }
}
