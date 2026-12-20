import {CHOCOLATE_SIZE} from '../../data/birthday.js';
import {CHOCOLATE_CUPS,CHOCOLATE_SPOTS} from '../../data/chocolate.js';

const count=CHOCOLATE_CUPS.length;
const center=CHOCOLATE_SPOTS[count],origin=CHOCOLATE_CUPS[0];
const spacingX=CHOCOLATE_CUPS[1][0]-origin[0];
const spacingY=CHOCOLATE_CUPS[CHOCOLATE_SIZE][1]-origin[1];
const onPlate=slot=>slot>=count;
const distance=([x,y],[a,b])=>(a-x)**2+(b-y)**2;

// Treat the gaps between painted bonbons as part of the dish. A short
// drag back onto the same piece must not push it to the next empty spot.
export function chocolateDrop(places,point){
 if(distance(point,center)<=285**2){
  let best=null,nearest=Infinity;
  for(let i=count;i<CHOCOLATE_SPOTS.length;i++){
   const d=distance(point,CHOCOLATE_SPOTS[i]);
   if(places.includes(i)){
    if(d<=37**2)return null;
   }else if(d<nearest){best=i;nearest=d;}
  }
  return best;
 }
 const [x,y]=point;
 const col=Math.round((x-origin[0])/spacingX),row=Math.round((y-origin[1])/spacingY);
 if(col<0||row<0||col>=CHOCOLATE_SIZE||row>=CHOCOLATE_SIZE)return null;
 const slot=CHOCOLATE_SIZE*row+col;
 return places.includes(slot)?null:slot;
}

// In the close view the dish stays just outside the frame. Prefer the
// original piece on return and the centre of the plate on the way out.
export function chocolateTransfer(places,slot){
 if(!Number.isInteger(slot)||slot<0||slot>=count)return null;
 const piece=places.indexOf(slot);
 if(piece!==-1){
  const to=CHOCOLATE_SPOTS.findIndex((_,i)=>onPlate(i)&&!places.includes(i));
  return to<0?null:{piece,to};
 }
 const from=onPlate(places[slot])?slot:places.findIndex(onPlate);
 return from<0?null:{piece:from,to:slot};
}
