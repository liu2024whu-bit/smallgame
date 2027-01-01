import {painting} from './plates.js';

// The broad shadows live in the pigment itself. Keep their edges inside
// the cutout, so a space between petals or a gap in the bridge stays clear.
const petal={shade:'#51273c',gloss:.29};
const foliage={shade:'#173741',gloss:.34};
const paper={shade:'#433854',gloss:.16};
const porcelain={shade:'#442942',gloss:.37};
const metal={shade:'#23364a',gloss:.7};
const frost={shade:'#394b78',gloss:.77};
const water={shade:'#163557',gloss:.43};
const lantern={shade:'#61233b',gloss:.29};
const moon={shade:'#864339',gloss:.1};
const bouquets=new Set(['womens-day','teachers-day','mothers-day','valentine','chongyang','equinox','start-spring']);
const materials=new Map([
  [foliage,['arbor','autumn','national','start-autumn','white-dew','exam','meeting','qingming']],
  [paper,['reading','graduation','dragon-head','little-year','childrens-day','ordinary']],
  [porcelain,['winter-solstice','laba','eve','thanks','birthday','christmas-eve']],
  [metal,['fathers-day','hello','may20','minor-heat']],
  [frost,['heavy-snow','solstice','start-winter']],
  [water,['qixi','journey','newyear','labour','dragon-boat']],
  [lantern,['lantern','start-summer','halloween','youth']],
  [moon,['mid-autumn','goodnight']]
].flatMap(([finish,ids])=>ids.map(id=>[id,finish])));

export function material(id,cell){
  if(bouquets.has(id))return cell===1?foliage:petal;
  return materials.get(id);
}

// Cache only the last few full-resolution washes. No filters, readbacks
// or extra allocations are needed as the object turns or its light fades.
const washes=new Map();
export function watercolour(art,rect,finish){
  const hit=washes.get(rect);
  if(hit?.finish===finish)return hit.canvas;
  const [sx,sy,w,h]=rect;
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');
  const source=painting(art,rect);
  if(source===art)ctx.drawImage(art,sx,sy,w,h,0,0,w,h);
  else ctx.drawImage(source,0,0);
  ctx.globalCompositeOperation='source-atop';
  // Lanterns glow through the centre. On porcelain the light comes from
  // above and the lower lip picks up a trace of the tabletop. Hulls and
  // stone darken into the water, leaving the windows in clear pigment.
  const round=finish===lantern||finish===moon;
  const gradient=round?ctx.createRadialGradient(w*.434,h*.38,0,w*.434,h*.38,Math.max(w,h)*.68):
    ctx.createLinearGradient(0,0,w*(finish===water?.06:finish===porcelain?.18:.49),h);
  const {shade}=finish;
  gradient.addColorStop(0,(finish===frost?'#dbf1ff':'#ffe1a0')+'19');
  gradient.addColorStop(.34,shade+'00');
  gradient.addColorStop(.7,shade+(finish===paper?'16':finish===water?'12':'24'));
  gradient.addColorStop(.9,shade+(finish===porcelain?'46':finish===water?'37':'32'));
  gradient.addColorStop(1,finish===porcelain?'#a35e4e24':shade+(finish===water?'67':'39'));
  ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
  if(washes.size>=12)washes.delete(washes.keys().next().value);
  washes.set(rect,{canvas,finish});
  return canvas;
}
