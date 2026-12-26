// Ink proofs use the original print order, even when two festivals swap
// dates. One small sheet per season, no extra request on the two-page desk.
const tiles=[
  ['newyear','laba','eve','spring','valentine','lantern'],
  ['womens-day','arbor','equinox','qingming','reading','mothers-day'],
  ['may20','childrens-day','dragon-boat','fathers-day','solstice','qixi'],
  ['teachers-day','mid-autumn','autumn','national','chongyang','halloween'],
  ['start-winter','thanks','winter-solstice','christmas-eve','christmas','year-end'],
  ['birthday','meeting','graduation','exam','journey','ordinary'],
];
const prints=new Map(tiles.flatMap(items=>items.map((id,i)=>[id,{
  sheet:'assets/seasons/proofs/'+items[0]+'.webp',
  position:(i%3)*50+'% '+Math.floor(i/3)*100+'%',
}])));
export const proofFor=id=>prints.get(id);
