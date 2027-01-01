import {glide,rebound,compression,scoop,reedPose,station,helpYourself,bloom,plumBud,twigWind,stemLean} from './movement.js';
import {pivot} from './play.js';
import {rise} from '../../christmas/growth.js';
import {TAU} from './grains.js';

const {cos,sin}=Math;

// Height, width, tilt and attachment on the stem. The rose has a long
// exposed stem. Daisies sit on finer leaves, and the carnations gather
// into the narrower blue-and-white vase.
const foliage={
  valentine:[[.182,.083,-.78,.244],[.27,.137,1.13,.197],[.222,.119,-1.09,.101],[.137,.072,.55,.072]],
  'mothers-day':[[.224,.124,-1.27,.223],[.251,.111,.81,.247],[.19,.101,-.62,.169],[.198,.088,1.39,.115]],
  'teachers-day':[[.206,.076,-1.39,.208],[.16,.074,.83,.236],[.241,.065,-.48,.169],[.22,.075,1.08,.128]],
  'womens-day':[[.181,.124,1.2,.219],[.263,.149,-.92,.251],[.205,.113,1.46,.147],[.146,.064,-1.43,.123]]
};

// Knot position measured in the painted cell. The short length of silk
// below the pivot and the whole ornament swing as one piece.
const knots={
  lantern:{cell:0,width:.633,height:.678,pin:-.422,u:181/354,v:13/380,drop:.106,rate:1.66},
  solstice:{cell:5,width:.395,height:.718,pin:-.341,u:.5,v:7/418,drop:.016,rate:1.93},
  'start-summer':{cell:6,width:.338,height:.72,pin:-.422,u:117/219,v:20/472,drop:.093,rate:1.8}
};
export function suspension(id,time,open){
  const knot=knots[id];
  if(!knot)return;
  const {pin,drop,rate}=knot;
  const angle=(.046+.16*open)*sin(time*rate);
  return {...knot,angle,dx:-drop*sin(angle),dy:pin+drop*cos(angle)};
}

// Anchors are in the space of the subject, with depth towards the viewer.
// All pieces have their own pivot. A turning wheel and its stand, or a
// dumpling and its plate, must never be glued together.
export function pieces(id,time,age,open,meadow=false){
  const parts=[];
  const place=(cell,x,y,z,width,angle=0,options={})=>{
    parts.push({cell,x,y,z,width,angle,...options});
  };
  const wind=.036*sin(time*1.39)+.097*open;
  const breathe=sin(time*1.7);
  switch(id){
    case 'ordinary':{
      // Both painted wings meet at the body, even at full extension.
      const path=TAU*rise(age/3.7);
      const x=.153*open*sin(path),y=-.107*open*(1-.45*cos(path*2));
      const sweep=.42+.35*sin(time*2.98)+.21*open;
      for(const side of [-1,1])place(side<0?0:1,x,y,-.091*open,.464*cos(sweep),
        .09*sin(time*1.87)+side*.04*sin(time*2.98),{height:.832,wing:side*sin(sweep)});
      break;
    }
    case 'qixi':
      place(0,0,.014,0,.85,0,{height:.373,water:true});
      break;
    case 'journey':case 'labour':case 'newyear':case 'dragon-boat':{
      const ferry=id==='newyear',race=id==='dragon-boat';
      const sailing=id==='journey';
      const departure=sailing?rise(age/2.19)*(1-rise((age-2.19)/1.5)):0;
      const scale=1-.285*departure;
      const run=sailing?.093*departure+.094*sin(time*.31-.73):id==='labour'?.126*open:.073*open;
      const x=.028*sin(time*.71)+run-(ferry?.091:.028);
      const h=(ferry?.367:race?.392:sailing?.492:.58)*scale;
      const waterline=.224-.083*departure+.009*breathe*scale;
      place(ferry?3:race?2:1,x,waterline-h*.5,0,(ferry?.656:race?.772:sailing?.601:.698)*scale,
        .024*sin(1.42*time)+.019*open,{height:h,water:true});
      break;
    }
    case 'goodnight':
      place(4,-.042,-.034,.036,.622,-.32+.044*breathe);
      break;
    case 'graduation':{
      const a=glide(age);
      place(6,a.x+.014*cos(1.2*time),a.y+.026*breathe,a.z,.724*a.scale,Math.atan2(a.s,a.c)-.067);
      break;
    }
    case 'reading':
      place(7,0,.057,0,.776,0,{height:.433});
      break;
    case 'hello':
      place(8,.012*sin(time),.002,0,.792,-.006+.011*open*breathe);
      break;
    case 'lantern':case 'solstice':case 'start-summer':{
      const {cell,width,height,u,v,angle,dx,dy}=suspension(id,time,open);
      const a=(.5-u)*width,b=(.5-v)*height;
      place(cell,dx+a*cos(angle)-b*sin(angle),dy+a*sin(angle)+b*cos(angle),0,
        width,angle,{height,root:true});
      break;
    }
    case 'mid-autumn':
      place(1,-.066,-.035,-.025,.622,.012*breathe,{round:true,water:true});
      break;
    case 'heavy-snow':place(2,0,-.009,0,.641,.017*breathe*open);break;
    case 'birthday':place(3,0,.082,0,.666,0,{height:.499,round:true});break;
    case 'halloween':place(4,0,-.023,0,.658,.022*breathe,{round:true});break;
    case 'christmas-eve':
      place(6,-.061,.063,0,.464,0,{height:.527});
      place(7,.184,.183,.113,.237,.084,{round:true});
      break;
    case 'fathers-day':
      place(8,0,-.014,0,.724,0,{height:.559,dial:station(age)});
      break;
    case 'laba':case 'eve':case 'winter-solstice':case 'thanks':{
      const dinner=id==='eve',rice=id==='laba',pie=id==='thanks';
      place(dinner?1:pie?3:rice?0:2,0,dinner?.122:pie?.038:.075,0,dinner?.762:.703,0,
        {height:dinner?.376:pie?.405:.491,round:true});
      if(dinner){
        const a=helpYourself(age);
        place(4,.123+a.x,-.043+a.y,.025+a.z,.412,a.angle);
      }else if(!rice&&!pie){
        const a=scoop(age);
        place(5,.14+a.x,-.125+a.y,.09,.412,a.angle);
      }
      break;
    }
    case 'may20':
      place(7,...pivot(id),0,.617,time*.109+TAU*rise(age/3.1),{round:true});
      break;
    case 'youth':{
      const press=compression(age);
      // Compress in court coordinates, independently of ball spin.
      place(8,0,.307*press-rebound(age),0,.619,.14*sin(time*.61)+TAU*rise(age/3.65),
        {round:true,press});
      break;
    }
    case 'minor-heat':case 'childrens-day':{
      const fan=id==='minor-heat';
      place(fan?7:6,...pivot(id),.013,fan?.493:.579,
        time*(fan?.618:.34)+TAU*(fan?3:1)*rise(age/3.1));
      break;
    }
    case 'dragon-head':
      place(8,.06+.047*sin(time*1.2),-.083-.116*open+.032*breathe,.05,.596,.49+.096*breathe);
      break;
    case 'arbor':{
      // The base of the trunk is at pixel (193, 407) on the wind sheet.
      const angle=.64*wind;
      const dx=(193-35-191)*.689/382,dy=(407-206.5)*.757/413;
      place(0,dy*sin(angle)-dx*cos(angle),.262-dy*cos(angle)-dx*sin(angle),0,.689,angle,
        {height:.757,root:[dx,dy]});
      break;
    }
    case 'qingming':
      for(let i=0;i<3;i++)place(1,-.242+.224*i-wind*.38,-.077-.049*i,.038*i,.265+.056*i,
        -.24+.17*i+wind+.056*sin(time*1.23+i),{height:.509+.031*i});
      break;
    case 'white-dew':case 'start-autumn':{
      const dew=id==='white-dew';
      // The two painted stalks start at different lower corners. Rotate
      // about the soil line first, then mirror stems facing the other way.
      for(let j=0;j<4;j++){
        const k=j%2?1:-1;
        const {width,height,x:base,y:level,angle:a}=reedPose(j,time,age,open);
        const dx=(dew?19/387-.5:-.423)*width,dy=(dew?392/396-.5:.478)*height;
        const x=base-k*(dx*cos(a)-dy*sin(a));
        const y=level-dy*cos(a)-dx*sin(a);
        place(dew?3:2,x,y,0,width,a,{flip:k<0,height,root:[dx,dy]});
      }
      break;
    }
    case 'start-winter':place(4,0,0,.012,.711,.023*time+open*.341);break;
    case 'little-year':place(5,0,0,0,.681,.024*breathe);break;
    case 'meeting':
      place(7,.127+.33*wind,-.06-.071*open,.023,.449,.239+wind+.16*open);
      break;
    case 'national':case 'autumn':{
      const maple=id==='national',swing=sin(age*2.13)*open;
      const float=open*(.4+.6*cos(age*2.13-.91));
      place(maple?6:7,-.028+.33*wind+(maple?-.081:.062)*swing,.017-.076*float,.023-.064*open,
        .705,.239+wind+(maple?-.46:.335)*swing);
      break;
    }
    case 'exam':place(8,.365*wind,-.076,0,.63,-.18+wind);break;
    case 'start-spring':
      for(let i=0;i<7;i++){
        const [x,y,z]=plumBud(i);
        const bud=bloom(age,i);
        place(4,x+stemLean(y,twigWind(time,open)),y,z,
          (i%2?.145:.17)*(.81+.33*bud),i+wind+.184*bud);
      }
      break;
    case 'chongyang':
      if(meadow){
        place(1,-.083,.265,-.032,.108,-1.03+wind,{height:.246});
        place(5,.244*wind,-.029,.025,.395+.028*open,wind*.68);
        place(1,.062,.211,-.048,.106,.84+wind,{height:.201});
        break;
      }
      place(1,.041,.207,-.021,.108,.474+.28*wind,{height:.213});
      place(5,.27*wind,-.091,.025,.607+.031*open,wind*.6);
      break;
    case 'equinox':
      place(3,-.106,.077,.004,.347,-.6+wind);
      place(4,.137,.141,.071,.269,.207+wind);
      for(const k of [-1,1])place(1,.033+k*.075,.267,.018,.103,k*1.14+.54*wind,{height:.176});
      if(meadow)place(1,.036,.342,-.025,.078,.83+wind,{height:.142});
      break;
    case 'valentine':case 'mothers-day':case 'teachers-day':case 'womens-day':{
      const rose=id==='valentine',mum=id==='mothers-day',daisy=id==='teachers-day';
      for(const [height,width,tilt,level] of foliage[id]){
        const angle=tilt+wind,arm=.48*height;
        place(1,arm*sin(angle)+.16*wind,level-arm*cos(angle),-.014,width,angle,{height});
      }
      if(rose){
        const f=bloom(age);
        place(0,.265*wind,-.128-.009*f,.068,.514*(1+.111*f),-.173+wind*.57+.041*f);
      }else{
        const group=mum?[[2,-.16,-.136,.343],[0,.138,-.194,.319],[2,.024,-.032,.329]]:
          daisy?[[3,.012,-.173,.33],[3,-.19,-.044,.246],[3,.185,-.021,.271]]:
          [[4,-.161,-.152,.289],[5,.144,-.191,.281],[3,.019,-.049,.304]];
        for(const [i,[cell,x,y,w]] of group.entries())
          place(cell,x+(.34-i*.065)*wind,y-.021*bloom(age,i),.068+i*.032,
            w*(1+bloom(age,i)*.091),.44*i+wind*(1.09-.22*i));
      }
      break;
    }
  }
  return parts;
}
