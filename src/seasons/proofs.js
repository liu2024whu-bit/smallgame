import {leaves,sections} from './catalog.js';

// One request per chapter. Tile locations are independent of the order
// in which the two calendars happen to fall this year.
export const proofSheets=sections.map((_,n)=>{
  const ids=leaves.filter(item=>item.section===n).map(item=>item.id);
  return {ids,sheet:'assets/seasons/proofs/'+ids[0]+'.webp?v=354',columns:3,rows:Math.ceil(ids.length/3)};
});
const positions=new Map(proofSheets.flatMap(({ids,sheet,columns,rows})=>ids.map((id,i)=>[id,{
  sheet,
  position:(i%columns)*100/(columns-1)+'% '+Math.floor(i/columns)*100/Math.max(1,rows-1)+'%',
  size:columns*100+'% '+rows*100+'%',
}])));
export const proofFor=id=>positions.get(id);
