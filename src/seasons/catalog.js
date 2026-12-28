import newyear from './prints/newyear.js';
import spring from './prints/spring.js';
import summer from './prints/summer.js';
import autumn from './prints/autumn.js';
import winter from './prints/winter.js';
import anytime from './prints/anytime.js';

// Page order belongs to the edition. Shared letters, saved looks and drawings
// are always keyed by the stable id, never by a position in the book.
const books={新岁:newyear,春日:spring,夏日:summer,秋日:autumn,冬日:winter,随时:anytime};
export const sections=Object.keys(books);
export const leaves=Object.values(books).flatMap((prints,section)=>prints.map(print=>({
  ...print,section,art:'assets/seasons/'+print.id+'.webp',scene:{id:print.id,...print.scene},
})));
const lookup=new Map(leaves.map(item=>[item.id,item]));
export const occasion=id=>lookup.get(id);
const plates=new Set(['qixi','spring','year-end','newyear']);
export const plateURL=item=>item.art+(plates.has(item.id)?'?v=339':'');
