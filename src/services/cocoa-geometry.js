import {COCOA_VESSELS,COCOA_CAPACITIES,COCOA_PARTS,COCOA_CAMERA,COCOA_WIDE_CAMERA} from '../data/cocoa.js';

export const cocoaRotate=([x,y],angle)=>{const a=angle*Math.PI/180;return [x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];};
export const cocoaArea=points=>Math.abs(points.reduce((sum,p,i)=>{const n=points[(i+1)%points.length];return sum+p[0]*n[1]-p[1]*n[0];},0)/2);
function below(points,level){
 const out=[];
 for(let i=0;i<points.length;i++){
  const a=points[i],b=points[(i+1)%points.length],aa=a[1]>=level,bb=b[1]>=level;
  if(aa)out.push(a);
  if(aa!==bb){const t=(level-a[1])/(b[1]-a[1]);out.push([a[0]+(b[0]-a[0])*t,level]);}
 }
 return out;
}
// The capacity is measured at the full line. The extra space above it
// belongs to the neck of each glass jug and fills only during a tilt.
const volumes=COCOA_VESSELS.map(v=>cocoaArea(v.opening?below(v.cavity,v.spout[1]+12):v.cavity));
const interiors=COCOA_VESSELS.map(v=>{
 if(v.opening)return v.cavity;
 const [left,right,...rest]=v.cavity,[x,y]=v.spout;
 return [left,[x+23,y+14],v.spout,[right[0],y+4],right,...rest];
});
// The clipping plane stays horizontal in world space, including during tilt.
export function cocoaFluid(index,amount,angle=0){
 const shape=interiors[index].map(p=>cocoaRotate(p,angle)),fraction=Math.max(0,Math.min(1,amount/COCOA_CAPACITIES[index]));
 const ys=shape.map(p=>p[1]);let low=Math.min(...ys),high=Math.max(...ys),target=volumes[index]*fraction;
 for(let i=0;i<28;i++){const mid=(low+high)/2;if(cocoaArea(below(shape,mid))>target)low=mid;else high=mid;}
 const level=(low+high)/2,filled=below(shape,level),cross=filled.filter(p=>Math.abs(p[1]-level)<.001).map(p=>p[0]);
 const left=cross.length?Math.min(...cross):0,right=cross.length?Math.max(...cross):0;
 return {points:filled.map(p=>cocoaRotate(p,-angle)),surface:cocoaRotate([(left+right)/2,level],-angle),width:right-left,level,fraction};
}
export function cocoaPourAngle(index,remaining){
 const v=COCOA_VESSELS[index],target=volumes[index]*remaining/COCOA_CAPACITIES[index];let low=0,high=118;
 for(let i=0;i<26;i++){const mid=(low+high)/2,shape=interiors[index].map(p=>cocoaRotate(p,-mid)),lip=cocoaRotate(v.spout,-mid)[1];if(cocoaArea(below(shape,lip))>target+1e-6)low=mid;else high=mid;}
 return -(low+high)/2;
}
export function cocoaPourPose(from,to,angle){
 const source=COCOA_VESSELS[from],target=COCOA_VESSELS[to],mouth=[target.x+target.mouth[0]*target.scale,target.y+target.mouth[1]*target.scale],lip=cocoaRotate(source.spout.map(v=>v*source.scale),angle);
 return {x:mouth[0]-lip[0],y:mouth[1]-54-lip[1],angle,mouth};
}
export function cocoaPourCamera(from,to,before,after){
 const v=COCOA_VESSELS[from],[,,w,h]=COCOA_PARTS.frames[from];
 const start=cocoaPourAngle(from,before),end=cocoaPourAngle(from,after);
 const corners=[[0,0],[w,0],[w,h],[0,h]].map(p=>p.map(n=>n*v.scale));
 // Ease out only as far as this handle needs. Keep the tray in view.
 let left=0,top=0,right=1536,bottom=924;
 for(let i=0;i<=24;i++){
  const angle=start+(end-start)*i/24,pose=cocoaPourPose(from,to,angle);
  for(const corner of corners){
   const r=cocoaRotate(corner,angle),x=pose.x+r[0],y=pose.y+r[1];
   left=Math.min(left,x-18);right=Math.max(right,x+18);
   top=Math.min(top,y-18);bottom=Math.max(bottom,y+18);
  }
 }
 if(!left&&!top&&right===1536&&bottom<=1024)return COCOA_CAMERA;
 const width=Math.min(COCOA_WIDE_CAMERA[2],Math.max(right-left,(bottom-top)*1.5));
 const x=Math.max((left+right-width)/2,COCOA_WIDE_CAMERA[0]);
 return [x,Math.max(top,COCOA_WIDE_CAMERA[1]),width,width/1.5];
}
