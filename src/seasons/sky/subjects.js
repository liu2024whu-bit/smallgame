import {workshop} from './grains.js';
import {river} from './river.js';
import {table} from './table.js';
import {garden} from './garden.js';
import {play} from './play.js';
const drawings=new Map(Object.entries(play));
for(const [paint,subjects] of [
  [river,["newyear","qixi","labour","journey","dragon-boat","mid-autumn","goodnight"]],
  [table,["birthday","laba","eve","thanks","winter-solstice","christmas-eve","heavy-snow","start-winter","lantern","solstice","halloween","start-summer"]],
  [garden,["arbor","start-spring","exam","ordinary","autumn","national","meeting","white-dew","qingming","start-autumn","chongyang","equinox","valentine","mothers-day","teachers-day","womens-day"]]
])for(const id of subjects)drawings.set(id,paint);
const cache=new Map();
export function sculpture(id){
  if(cache.has(id))return cache.get(id);
  const w=workshop(id);
  drawings.get(id)(w,id);
  // Small petals or an oar tip must stay within reach even on a narrow screen.
  let extent=1;
  for(const p of w.dots)extent=Math.max(extent,Math.abs(p.x)/.437,Math.abs(p.y)/.422);
  if(extent>1)for(const p of w.dots){p.x/=extent;p.y/=extent;p.z/=extent;}
  if(cache.size>=4)cache.delete(cache.keys().next().value);
  cache.set(id,w.dots);
  return w.dots;
}
