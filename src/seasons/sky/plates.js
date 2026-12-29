import {imageAt} from '../photos.js';

// The contact sheets have uneven margins. Each frame includes the actual
// centre of its hinge, wheel or wick where this differs from the box centre.
const sheets={
  keepsakes:[[417,625,103,206,103,103],[520,625,103,206,0,103]],
  bloom:[
    [0,0,430,411],[476,0,293,417],[829,0,425,412],
    [0,418,421,404],[426,426,389,392],[823,416,431,412],
    [0,821,415,432],[414,824,403,423],[826,839,428,390],
  ],
  winter:[
    [35,33,354,380],[445,39,354,353],[869,9,332,409],
    [19,436,388,395],[432,428,397,393],[924,428,228,418],
    [46,872,337,365],[430,851,347,373],[820,885,420,328],
  ],
  river:[
    [0,85,415,264],[420,13,386,344],[809,73,442,270],
    [7,433,427,339],[439,409,381,385],[831,382,402,418],
    [0,846,406,317],[385,863,442,298],[827,825,427,354],
  ],
  table:[
    [9,26,398,362],[415,22,407,369],[833,24,401,369],
    [7,425,410,351],[429,396,410,351],[847,411,395,360],
    [102,782,219,472],[411,790,415,417],[839,804,403,401],
  ],
  wind:[
    [35,0,382,413],[454,0,349,421],[833,7,421,406],
    [36,418,387,396],[441,420,370,395],[827,415,425,412],
    [25,841,376,366,186,183],[416,827,413,384,208,207],[819,838,435,381],
  ]
};

const groups={
  keepsakes:['ordinary'],
  bloom:['valentine','mothers-day','teachers-day','womens-day','start-spring','equinox','chongyang','national','autumn','meeting','exam'],
  winter:['lantern','mid-autumn','heavy-snow','birthday','halloween','solstice','christmas-eve','fathers-day'],
  river:['newyear','labour','journey','dragon-boat','qixi','goodnight','reading','graduation','hello'],
  table:['laba','eve','winter-solstice','thanks','start-summer','may20','youth'],
  wind:['arbor','qingming','white-dew','start-autumn','start-winter','little-year','minor-heat','childrens-day','dragon-head'],
};
const shelf=new Map(Object.entries(groups).flatMap(([sheet,list])=>list.map(id=>[id,sheet])));
const stock=new Map();
export const plateFor=id=>shelf.get(id);
export const framesFor=id=>sheets[plateFor(id)];
function fetchSheet(name){
  if(!name)return Promise.resolve(null);
  if(!stock.has(name)){
    if(stock.size>=3)stock.delete(stock.keys().next().value);
    const promise=imageAt(name==='keepsakes'?'assets/seasons/keepsakes.webp':'assets/seasons/stage-'+name+'.webp').catch(()=>{
      if(stock.get(name)===promise)stock.delete(name);
      return null;
    });
    stock.set(name,promise);
  }
  return stock.get(name);
}

// Only the river crossing uses a second sheet. The old single flight
// pose can still draw while the wing frames are unavailable.
export function pigments(id){
  const name=plateFor(id);
  if(!name)return Promise.resolve(null);
  return Promise.all([fetchSheet(name),id==='qixi'?fetchSheet('wings'):null])
    .then(([paint,bird])=>paint?{paint,bird}:null);
}

// An eye is a better registration point than the width of a moving wing.
// Sequence 0..8..0 has a softer reversal at the top and bottom.
const eyes=[331,738,1160],rows=[222,607,1005];
const wingFrames=Array.from({length:9},(_,i)=>{
  const row=Math.floor(i/3),cy=[222,151,165][row];
  return [eyes[i%3]-327,rows[row]-cy,393,[399,327,414][row],327,cy];
});
export function wingFrame(phase){
  return wingFrames[Math.round(4-4*Math.cos(phase))];
}

// Sample painted edges and bright flecks once, in object space. Moving the
// camera, shaking a branch or opening a letter never re-reads a photograph.
const embroidery=new WeakMap();
export function thread(art,rect){
  if(embroidery.has(rect))return embroidery.get(rect);
  const side=132,canvas=document.createElement('canvas');
  canvas.width=canvas.height=side;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(art,...rect.slice(0,4),0,0,side,side);
  let data;
  const edges=[],lights=[];
  try{data=ctx.getImageData(0,0,side,side).data;}
  catch{
    const plain=[edges,lights];
    embroidery.set(rect,plain);
    return plain;
  }
  let sample=731;
  const random=()=>((sample=Math.imul(sample,1664525)+1013904223)>>>0)/4294967296;
  for(let y=1;y<side-1;y++)for(let x=1;x<side-1;x++){
    const i=(y*side+x)*4;
    if(data[i+3]<173)continue;
    const edge=data[i-1]<135||data[i+7]<135||data[i+3-4*side]<135||data[i+3+4*side]<135;
    if(!edge&&random()>.021)continue;
    const tone=data[i+2]>data[i]+9?3:data[i+1]>data[i]?4:data[i+2]>data[i+1]+15?6:data[i+1]<94?2:0;
    const a=random(),b=random();
    (edge?edges:lights).push({u:(x+.5)/side,v:(y+.5)/side,ink:tone,a,b});
  }
  const silk=[edges,lights];
  embroidery.set(rect,silk);
  return silk;
}
