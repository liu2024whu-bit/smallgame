// The writing on each postcard and its rule describe the same four bells.
export const CARDS = [
  {id:'window', name:'窗边', line:'第二声响起时，窗边的铃没动。', matches:p=>p.window!==1},
  {id:'birthday', name:'蛋糕', line:'蛋糕旁的铃和门铃，没挨着响。', matches:p=>Math.abs(p.birthday-p.entry)>1},
  {id:'entry', name:'门边', line:'门铃比书桌上那枚响得早。', matches:p=>p.entry<p.desk},
  {id:'desk', name:'书桌', line:'书桌和窗边的两声，总挨在一起。', matches:p=>Math.abs(p.desk-p.window)===1},
];

export function inTune(order) {
  if (order.length!==CARDS.length) return false;
  const positions=Object.fromEntries(order.map((id,i)=>[id,i]));
  return CARDS.every(card=>Object.hasOwn(positions,card.id) && card.matches(positions));
}

export function restoreWinter(data) {
  const valid=id=>CARDS.some(card=>card.id===id);
  const unique=list=>Array.isArray(list)?[...new Set(list.filter(valid))]:[];
  const order=unique(data?.order);
  const complete=inTune(order);
  return {
    order, flipped:unique(data?.flipped), opened:Boolean(data?.opened)&&!complete,
    delivered:data?.delivered===true, sound:data?.sound!==false,
  };
}

export function ringBell(order,id) {
  if (!CARDS.some(card=>card.id===id)) return order;
  return order.includes(id)?order.filter(key=>key!==id):[...order,id];
}

export function moveBell(order,from,to){
  const occupied=index=>Number.isInteger(index)&&index>=0&&index<order.length;
  if(from===to||!occupied(from)||!occupied(to))return order;
  const next=order.slice();
  const [bell]=next.splice(from,1);
  next.splice(to,0,bell);
  return next;
}

// A bell picked up on a print can be slipped between two that already ring.
// Dropping it beyond the phrase appends it without introducing empty notes.
export function placeBell(order,id,index){
  if(!Number.isInteger(index)||index<0||index>=CARDS.length||!CARDS.some(card=>card.id===id))return order;
  const from=order.indexOf(id);
  if(from!==-1)return moveBell(order,from,Math.min(index,order.length-1));
  const next=order.slice();
  next.splice(index,0,id);
  return next;
}
