// A little drawing travels in the link, never a second image or its metadata.
const abc='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export function sketch(points){
  const strokes=points.filter(s=>s.length).slice(0,24);
  const n=strokes.reduce((a,b)=>a+b.length,0);
  const quantize=x=>abc[Math.round(Math.min(1,Math.max(0,x))*63)];
  return strokes.map(stroke=>{
    const size=Math.min(stroke.length,1+Math.floor(stroke.length*96/n));
    return Array.from({length:size},(_,i)=>{
      const [x,y]=stroke[Math.round((stroke.length-1)*i/Math.max(1,size-1))];
      return quantize(x)+quantize(y);
    }).join('');
  }).join('~');
}
export function strokes(data){
  if(!data||typeof data!=='string'||data.length>263)return null;
  const parts=data.split('~');
  if(parts.length>24||parts.some(p=>!/^([a-zA-Z0-9_-]{2})+$/.test(p)))return null;
  return parts.map(path=>Array.from({length:path.length/2},(_,i)=>[abc.indexOf(path[2*i])/63,abc.indexOf(path[2*i+1])/63]));
}
