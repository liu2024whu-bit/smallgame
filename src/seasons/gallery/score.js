// One sky in different aspect ratios. A score contains relative positions,
// a pause in tenths of a second and a colour, never screen or device data.
export const midnight=id=>id==='year-end';
export const maxShots=8,zero=2.85;
export function validScore(a){
  return Array.isArray(a)&&a.length>0&&a.length<=maxShots&&a.every((row,i)=>
    Array.isArray(row)&&row.length===4&&row.every((n,k)=>Number.isInteger(n)&&n>=0&&n<=[100,100,i?16:0,4][k]));
}
export function shot(x,y,gap,hue){
  const coordinate=v=>Math.round(100*Math.max(0,Math.min(1,v)));
  return [coordinate(x),coordinate(y),Math.min(16,Math.max(0,Math.round(gap*10))),hue];
}
// The old receiver can reply in the current editor. Carry only the
// fireworks its reader just placed, never the original letter or photos.
const skyHash='#send-fireworks';
export function replySky(rows){
  return validScore(rows)?skyHash+'/'+rows.map(row=>row.join(',')).join('/') : skyHash;
}
export function replyShots(hash){
  if(typeof hash!=='string'||hash.length>150||!hash.startsWith(skyHash+'/'))return;
  const raw=hash.slice(skyHash.length+1);
  if(!/^[0-9,/]+$/.test(raw))return;
  const rows=raw.split('/').map(row=>row.split(',').map(Number));
  if(validScore(rows)&&replySky(rows)===hash)return rows;
}
// Saved scores are immutable. Replaying a settled canvas reuses the event list.
const plays=new WeakMap();
const empty=Object.freeze([]);
export function sequence(score,start=zero){
  if(!score)return empty;
  const known=plays.get(score);
  if(known?.start===start)return known.events;
  let at=start;
  const events=score.map(([x,y,gap,hue])=>{
    at+=gap/10;
    return {x:x/100,y:y/100,hue,at};
  });
  plays.set(score,{start,events});
  return events;
}
export function crossing(score){
  const end=(score||[]).reduce((at,row)=>at+row[2]/10,0);
  return Math.max(5.35,end+4.34);
}
export function lengthOfShow(score){
  return Math.ceil((crossing(score)+5.26)*10)/10;
}
