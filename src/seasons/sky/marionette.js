import {glide,rebound,station} from './movement.js';
import {pivot} from './play.js';
import {rise} from '../../christmas/growth.js';
import {TAU} from './grains.js';

const {cos,sin}=Math;

// Anchors are in the space of the subject, with depth towards the viewer.
// All pieces have their own pivot. A turning wheel and its stand, or a
// dumpling and its plate, must never be glued together.
export function pieces(id,time,age,open){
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
      const x=.028*sin(time*.71)+.073*open-(ferry?.091:.028)+(sailing?.117*sin(time*.31-.73):0);
      const h=ferry?.367:race?.392:sailing?.492:.58;
      place(ferry?3:race?2:1,x,.224-h*.5+.009*breathe,0,ferry?.656:race?.772:sailing?.601:.698,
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
      const chime=id==='solstice',egg=id==='start-summer';
      const h=chime?.718:egg?.72:.678;
      const a=(.056+open*.172)*sin(time*1.78);
      const hinge=chime?-.341:-.422;
      const top=hinge+(egg?.063:chime?.006:.088);
      place(chime?5:egg?6:0,-(top+h/2-hinge)*sin(a),hinge+(top+h/2-hinge)*cos(a),0,
        chime?.395:egg?.338:.633,a,{height:h,round:!chime});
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
      if(!rice&&!pie)place(dinner?4:5,.14-.056*open,-.125-.113*open,.09,.412,-.081*open);
      break;
    }
    case 'may20':
      place(7,...pivot(id),0,.617,time*.109+TAU*rise(age/3.1),{round:true});
      break;
    case 'youth':
      place(8,0,-rebound(age),0,.619,.14*sin(time*.61)+TAU*rise(age/3.65),{round:true});
      break;
    case 'minor-heat':case 'childrens-day':{
      const fan=id==='minor-heat';
      place(fan?7:6,...pivot(id),.013,fan?.493:.579,
        time*(fan?.618:.34)+TAU*(fan?3:1)*rise(age/3.1));
      break;
    }
    case 'dragon-head':
      place(8,.06+.047*sin(time*1.2),-.083-.116*open+.032*breathe,.05,.596,.49+.096*breathe);
      break;
    case 'arbor':place(0,.018+.116*wind,-.014,0,.689,wind*.48,{height:.794});break;
    case 'qingming':
      for(let i=0;i<3;i++)place(1,-.242+.224*i-wind*.38,-.077-.049*i,.038*i,.265+.056*i,
        -.24+.17*i+wind+.056*sin(time*1.23+i),{height:.509+.031*i});
      break;
    case 'white-dew':case 'start-autumn':
      for(let j=0;j<4;j++){
        const sign=j%2?1:-1;
        place(id==='white-dew'?3:2,sign*(.109+.042*(2-j))+.25*wind,.036*j-.067,j*.031,
          .372+.064*cos(j),.33*wind-.06*sign+.038*sin(time*2+j),{flip:sign<0,height:.608-.037*j});
      }
      break;
    case 'start-winter':place(4,0,0,.012,.711,.023*time+open*.341);break;
    case 'little-year':place(5,0,0,0,.681,.024*breathe);break;
    case 'national':case 'meeting':case 'autumn':{
      const double=id==='meeting';
      place(id==='national'?6:7,(double?.127:-.028)+.33*wind,double?-.06:.017,.023,
        double?.449:.705,.239+wind);
      break;
    }
    case 'exam':place(8,.365*wind,-.076,0,.63,-.18+wind);break;
    case 'start-spring':
      for(let i=0;i<7;i++){
        const f=.18+.118*i,k=i%2?1:-1;
        const y=.362-.563*f+.043*sin(8*f)-.119-.063*sin(i*2.71);
        place(4,.299-.58*f+.109*k+wind*(.335-y),y,.039*sin(7*f)-.031,
          (i%2?.145:.17)*(1-.14*cos(3*i)*open),i+wind);
      }
      break;
    case 'chongyang':
      place(1,.103,.238,-.021,.103,1.229);
      place(5,.27*wind,-.091,.025,.607,wind*.6);
      break;
    case 'equinox':
      place(3,-.106,.077,.004,.347,-.6+wind);
      place(4,.137,.141,.071,.269,.207+wind);
      break;
    case 'valentine':case 'mothers-day':case 'teachers-day':case 'womens-day':{
      const rose=id==='valentine',mum=id==='mothers-day',daisy=id==='teachers-day';
      for(const k of [-1,1])for(let j=0;j<2;j++)
        place(1,k*(.099+j*.036),.191-j*.074,-.014+.014*j,.134+j*.015,
          k*(.98+.26*j)+wind,{height:.266+.038*j});
      if(rose){
        place(0,.32*wind,-.128,.068,.531*(1+.067*open),-.173+wind*.57);
      }else{
        const group=mum?[[2,-.16,-.136,.343],[0,.138,-.194,.319],[2,.024,-.032,.329]]:
          daisy?[[3,.012,-.173,.33],[3,-.19,-.044,.246],[3,.185,-.021,.271]]:
          [[4,-.161,-.152,.289],[5,.144,-.191,.281],[3,.019,-.049,.304]];
        for(const [i,[cell,x,y,w]] of group.entries())
          place(cell,x+.262*wind,y-.027*open,.068+i*.043,w*(1+open*.044),.44*i+wind);
      }
      break;
    }
  }
  return parts;
}
