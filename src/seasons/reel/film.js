import {record,recordable} from '../export/record.js';
import {expose,preparePrint} from './print.js';
import {rise} from '../../christmas/growth.js';
import {layer,seed,cycle,fade} from '../gallery/pigment.js';

const secondsPerPhoto=4.8;
export const filmLength=count=>Math.max(1,count)*secondsPerPhoto;

// One composition for both Christmas and the other occasions. Decode a
// single print at a time, so a set of six doesn't require six video buffers.
export async function makeFilm(data,collection,atlas,signal,progress){
  const {id,edge,name,palette}=data;
  const output=document.createElement('canvas'),plate=document.createElement('canvas');
  const height=output.height=edge,width=output.width=plate.width=plate.height=edge*9/16;
  const pen=output.getContext('2d',{alpha:false});
  const lens=plate.getContext('2d'),r=width/2;
  const mask=lens.createRadialGradient(r,r,r*.766,r,r,r);
  mask.addColorStop(0,'#000');mask.addColorStop(.44,'#000c');mask.addColorStop(1,'#0000');
  const ink=pen.createLinearGradient(0,0,0,height);
  ink.addColorStop(0,'#07102dc9');ink.addColorStop(.5,'#0d13201a');ink.addColorStop(1,'#030823e3');
  let index,print;
  function draw(_,time){
    const n=Math.min(Math.floor(time/secondsPerPhoto),collection.length-1);
    const age=time-secondsPerPhoto*n;
    if(index!==n){
      index=n;
      print=preparePrint(id,collection[index],false,false);
    }
    expose(plate,print,{time,age,scale:0,small:false,quiet:false,atlas,palette});
    // Feather the moving edge into the wash, without fading the crop.
    lens.save();
    lens.globalCompositeOperation='destination-in';
    lens.fillStyle=mask;lens.fillRect(0,0,width,width);
    lens.restore();
    pen.fillStyle='#060e21';pen.fillRect(0,0,width,height);
    const alpha=rise((secondsPerPhoto-age)/.47)*rise((age+.075)/.465);
    pen.save();
    pen.globalAlpha=alpha;
    pen.drawImage(print.wash,(width-height)/2,0,height,height);
    pen.fillStyle=ink;pen.fillRect(0,0,width,height);
    pen.save();
    const p=layer(pen,width,height,atlas,alpha,{palette},time);
    for(let i=0;i<155;i++){
      const x=seed(i),y=cycle(seed(i+6)-time*.028);
      p.point(i%2?0:2,x,y,2+6*seed(i+99),fade(y)*(.57+.37*Math.sin(5*i+time*1.73)));
    }
    pen.restore();
    const mid=height*.48,scale=1+.034*rise(age/secondsPerPhoto);
    pen.save();
    pen.translate(width/2,mid);pen.scale(scale,scale);
    pen.drawImage(plate,-width/2,-width/2);pen.restore();
    pen.fillStyle='#fff1d5';pen.textAlign='center';pen.textBaseline='middle';
    pen.font=width*.068+'px PostTitle, WinterBrush, KaiTi, serif';
    pen.fillText(name,width/2,height*.137,width*.86);
    const line=collection[index].caption;
    if(line){
      pen.globalAlpha=alpha*rise((age-.93)/.75);
      pen.font=width*.042+'px SeasonNote, WinterPen, KaiTi, serif';
      pen.fillText(line,width/2,height*(.843+.009*(1-rise((age-.93)/.75))),width*.87);
    }
    pen.restore();
  }
  try{
    return await record(output,draw,Math.round(filmLength(collection.length)*1000),signal,progress);
  }finally{
    output.width=plate.width=1;
  }
}
export const reelMovie=recordable()?makeFilm:null;
