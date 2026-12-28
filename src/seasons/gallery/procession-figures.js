// Positions are fractions of the uncropped illustration. A beat starts at a
// painted detail, opens out into a moving field, then settles at a second pin.
// The two fields meet for a moment in the middle of the close-up.
import {tau} from './pigment.js';
const {sin,cos,PI}=Math;
const honey=[0,4,0,1,4],sky=[2,4,3,4,0],leaf=[5,4,0,5,4],rose=[6,4,1,6,0];
const float=(x,y,form,X,Y,rise=.06,release=.045)=>[0,x,y,form,X,Y,rise,release];
const echo=(...args)=>{const part=float(...args);part[0]=.16;return part;};

// A broken, tapered current with a travelling fold. The offsets are measured
// perpendicular to the span so even a falling strand has a natural width.
function current(x,y,X,Y,bend,fold=.028,turns=1){
  const dx=X-x,dy=Y-y,length=Math.hypot(dx,dy);
  return (q,a,b,c,v)=>{
    const spread=sin(PI*q);
    const offset=(bend+fold*sin(tau*(turns*q-.71*v)+a*.73)+.034*(b+c-1))*spread;
    return [x+q*dx-dy/length*offset,y+q*dy+dx/length*offset];
  };
}
// Partial orbits are useful along a cup's rim, a clock or the edge of a petal.
function orbit(x,y,w,h,turns=1,angle=0){
  return (q,a,b,c,v)=>{
    const theta=tau*(q*turns+angle+.045*(v-.5));
    const depth=(.91+.11*(b+c-1)+.059*sin(q*14-v*7))*(turns>1?1-.72*q:1);
    return [x+w*depth*cos(theta),y+h*depth*sin(theta)];
  };
}
function flower(x,y,r,lobes,tilt=0){
  return (q,a,b,c,v)=>{
    const theta=tau*q,open=.83+.14*sin(PI*v);
    const d=r*open*(.31+.68*(.5-.5*cos(lobes*theta))**.46)*(.76+.27*b);
    const turn=theta+tilt+.43*(v-.5);
    return [x+d*cos(turn),y+d*1.43*sin(turn)];
  };
}
// Perspective sparkles, stretched across small ripples toward the foreground.
function pool(x,y,w,h){
  return (q,a,b,c,v)=>{
    const ripple=sin(q*39-v*7)*.081;
    return [x+(a+b-1+ripple)*w*(.37+q),y+q*h+.009*cos(c*7+v*12),.16+.18*c];
  };
}
function fans(x,y,w,h,direction){
  return (q,a,b,c,v)=>{
    const turn=q*PI*.87+.18;
    const r=.37+.63*b+.07*cos(v*9+q*14);
    return [x+direction*w*sin(turn)*r,y+h*cos(turn)*r];
  };
}
function bough(side){
  return (q,a,b,c,v)=>{
    const curl=sin(PI*q),feather=sin(tau*(3*q-.54*v));
    return [.67+side*(.032+.214*q+.034*feather*curl),.407-.197*curl+.057*q+.085*(b+c-1)*curl];
  };
}
function frosting(q,a,b,c,v){
  const spin=tau*(2.15*q+.25*v);
  return [.542+(.088+.189*q)*cos(spin)+.022*(a-.5),
    .157+.492*q+.059*sin(spin)+.024*(b-.5)];
}
function knot(side){
  return (q,a,b,c,v)=>{
    const loop=sin(PI*q),flutter=.014*sin(13*q+4*v);
    return [.816+side*(.139+.027*(a-.5))*loop,.778-.081*loop+.069*sin(tau*q)+flutter+.018*(b-.5)];
  };
}
function wing(side){
  return (q,a,b,c,v)=>{
    const theta=q*PI*2,edge=.78+.18*sin(theta*2)+.071*cos(theta*3);
    const span=.12*edge*(.84+.16*cos(v*12));
    return [.436+side*span*(1-cos(theta))*(.64+.35*a),.534+.137*sin(theta)*(.53+.47*b)-.054*(1-cos(theta))];
  };
}
export const figures={
  // Morning on the river. A fan of sunlight opens behind the ridge and
  // dissolves in the long reflection beside the ferry.
  newyear:[[[0,4,1,0,4],[0,4,2,0,4]],
    float(.74,.34,orbit(.74,.346,.192,.213,.53,.485),.743,.505,.016,.013),
    echo(.337,.48,pool(.742,.505,.169,.436),.74,.811,.09,.01)],
  // The two colours cross above the magpies, leaving the bridge itself clear.
  qixi:[[[0,4,0,6,4],[2,4,2,3,4]],
    float(.641,.166,bough(-1),.672,.516,.025,.055),
    echo(.691,.206,bough(1),.685,.73,.042,.034)],
  // Warmth follows the curve of the ram's horn and the riverbank opposite.
  spring:[honey,
    float(.251,.589,orbit(.358,.282,.148,.173,1.67),.482,.456,.124,.027),
    echo(.47,.467,current(.532,.438,.942,.266,-.106,.043,2),.836,.649,.081,.034)],
  lantern:[[[1,0,4,1,0],[6,4,0,6,4]],
    float(.696,.192,current(.686,.298,.326,.426,.082,.069,1.45),.313,.55,.02,.083),
    echo(.285,.429,orbit(.302,.618,.143,.157,.83,.76),.399,.776,.046,.076)],
  valentine:[rose,
    float(.578,.513,flower(.629,.565,.196,5,.62),.808,.763,.216,.021),
    echo(.673,.626,knot(-1),.809,.781,.094,.067)],
  'mid-autumn':[honey,
    float(.729,.264,orbit(.33,.202,.151,.199,.79,.134),.345,.664,.133,.014),
    echo(.342,.368,pool(.35,.594,.143,.167),.437,.777,.012,.036)],
  birthday:[[0,4,6,2,4,3],
    float(.465,.108,frosting,.325,.697,.027,.02),
    echo(.61,.095,orbit(.54,.596,.282,.111),.856,.683,.039,.092)],
  ordinary:[[4,5,2,6,4],
    float(.117,.567,wing(-1),.463,.751,.097,.051),
    echo(.512,.622,wing(1),.483,.728,.176,.076)],

  // Spring at the window and on the river.
  'start-spring':[rose,
    float(.176,.234,current(.23,.217,.741,.13,.058,.033,2),.515,.61,.042,.012),
    echo(.516,.615,flower(.409,.487,.112,5),.678,.763,.061,.028)],
  'womens-day':[[3,0,4,5,3],
    float(.318,.351,fans(.249,.449,.211,.223,-1),.359,.847,.107,.038),
    echo(.144,.383,current(.269,.319,.905,.404,-.108,.032),.738,.711,.065,.019)],
  arbor:[leaf,
    float(.665,.427,current(.47,.486,.434,.137,.046,.048,2),.48,.112,.015,.067),
    echo(.472,.465,fans(.463,.346,.181,.262,1),.554,.271,.127,.047)],
  equinox:[rose,
    float(.164,.151,current(.103,.157,.775,.327,-.067,.06,2),.882,.558,.062,.092),
    echo(.237,.695,flower(.281,.483,.137,4,.31),.144,.25,.128,.082)],
  qingming:[sky,
    float(.138,.451,pool(.39,.71,.243,.228),.705,.727,.012,.032),
    echo(.298,.55,current(.206,.694,.692,.539,-.107,.036,2),.509,.795,.073,.01)],
  reading:[honey,
    float(.608,.498,current(.612,.492,.138,.702,.116,.036,2),.472,.814,.152,.068),
    echo(.836,.21,flower(.626,.505,.136,10),.633,.725,.045,.055)],
  'mothers-day':[rose,
    float(.735,.675,flower(.27,.262,.191,9),.166,.573,.201,.024),
    echo(.187,.269,current(.221,.493,.738,.642,-.129,.045),.754,.704,.104,.063)],
  labour:[honey,
    float(.214,.636,orbit(.559,.765,.194,.127,1.43),.825,.631,.193,.131),
    echo(.815,.617,fans(.815,.501,.153,.312,-1),.828,.219,.086,.058)],
  youth:[[0,4,1,2,4],
    float(.292,.653,orbit(.799,.581,.178,.24,.91,.16),.82,.559,.25,.057),
    echo(.813,.566,current(.794,.463,.303,.215,-.093,.054,1.5),.303,.215,.169,.043)],
  'dragon-head':[[0,1,5,0,4],
    float(.237,.791,current(.227,.745,.422,.148,.089,.043,2),.451,.169,.081,.018),
    echo(.399,.169,current(.36,.168,.925,.146,.113,.062,2),.93,.174,.036,.071)],
  may20:[[3,0,6,4,1],
    float(.227,.428,current(.197,.48,.556,.704,-.137,.033),.451,.811,.181,.025),
    echo(.409,.752,orbit(.427,.772,.214,.134,.92,.314),.481,.178,.074,.147)],

  // Small summer breezes, each beginning at the object that set it in motion.
  'childrens-day':[[6,4,0,2,5,1],
    float(.567,.784,flower(.454,.687,.146,5,.61),.46,.681,.074,.107),
    echo(.455,.687,current(.48,.594,.808,.21,-.061,.056,2),.818,.201,.152,.113)],
  'dragon-boat':[leaf,
    float(.866,.318,current(.94,.333,.533,.314,-.025,.027,2),.592,.517,.065,.159),
    echo(.594,.517,orbit(.438,.572,.295,.213,.69,.955),.35,.528,.095,.099)],
  'fathers-day':[honey,
    float(.238,.616,orbit(.336,.418,.183,.128,1.46),.483,.572,.14,.078),
    echo(.49,.57,current(.476,.401,.809,.294,-.096,.058,2),.64,.544,.099,.069)],
  solstice:[sky,
    float(.285,.44,orbit(.32,.178,.118,.154,.826,.16),.371,.269,.032,.024),
    echo(.319,.237,current(.346,.433,.769,.564,-.142,.073,1.43),.486,.725,.063,.005)],
  'start-summer':[[1,5,4,0,1],
    float(.751,.349,orbit(.754,.448,.138,.219,1.23),.477,.588,.147,.097),
    echo(.211,.517,current(.216,.467,.526,.755,-.145,.05,1.58),.431,.774,.149,.069)],
  'minor-heat':[sky,
    float(.291,.379,fans(.308,.386,.298,.282,1),.614,.581,.041,.078),
    echo(.644,.572,orbit(.585,.657,.198,.106,1.18),.705,.884,.227,.051)],

  // Autumn. A short path can still describe depth, from a leaf or a petal
  // in sharp focus to the last tower at the top of the ridge.
  'teachers-day':[honey,
    float(.647,.449,flower(.635,.492,.23,11),.47,.609,.053,.077),
    echo(.557,.523,current(.492,.639,.183,.786,.121,.032),.31,.742,.209,.078)],
  autumn:[honey,
    float(.234,.324,fans(.465,.285,.273,.244,-1),.472,.279,.127,.046),
    echo(.471,.286,current(.475,.332,.294,.756,-.206,.074,1.26),.299,.748,.085,.093)],
  national:[[1,0,4,1,0],
    float(.091,.136,current(.152,.166,.78,.344,-.024,.069,2.33),.784,.345,.067,.038),
    echo(.455,.209,current(.388,.468,.84,.575,-.173,.05,2),.816,.833,.041,.102)],
  chongyang:[honey,
    float(.185,.487,flower(.262,.716,.209,14),.766,.523,.071,.16),
    echo(.79,.221,current(.751,.293,.287,.213,.108,.024),.286,.213,.071,.025)],
  halloween:[[0,3,1,4,0],
    float(.379,.735,orbit(.333,.664,.239,.307,.73,.282),.298,.462,.083,.096),
    echo(.677,.716,current(.688,.706,.923,.154,.112,.06,1.42),.917,.152,.057,.044)],
  'start-autumn':[honey,
    float(.214,.297,flower(.204,.301,.224,14),.43,.245,.04,.031),
    echo(.43,.245,current(.414,.236,.826,.545,-.083,.056,2),.902,.599,.098,.102)],
  'white-dew':[sky,
    float(.056,.673,current(.089,.612,.475,.659,-.112,.016),.47,.683,.103,.032),
    echo(.468,.678,pool(.689,.635,.244,.264),.851,.655,.038,.014)],

  // Winter lights on the glass, paper lanterns and a warm table.
  'start-winter':[sky,
    float(.806,.522,orbit(.539,.306,.194,.251,.94,.142),.559,.397,.194,.029),
    echo(.408,.319,current(.384,.353,.766,.726,-.043,.073,2.44),.845,.528,.097,.086)],
  thanks:[honey,
    float(.207,.283,orbit(.478,.414,.238,.186,1.37),.669,.539,.085,.113),
    echo(.724,.188,fans(.599,.483,.291,.27,1),.725,.641,.064,.112)],
  'winter-solstice':[honey,
    float(.166,.854,flower(.349,.574,.152,5),.655,.389,.199,.067),
    echo(.644,.366,orbit(.648,.601,.306,.145,1.1,.12),.68,.365,.092,.094)],
  'christmas-eve':[[4,0,1,0,4],
    float(.473,.426,current(.437,.356,.795,.631,-.19,.041,1.71),.803,.639,.124,.094),
    echo(.484,.425,knot(1),.579,.598,.095,.062)],
  christmas:[[0,4,5,1,0,4],
    float(.176,.257,current(.198,.601,.426,.071,-.116,.031,1.88),.427,.069,.069,.012),
    echo(.427,.069,current(.449,.115,.866,.776,-.107,.129,2.42),.877,.789,.031,.02)],
  'year-end':[[1,0,4,2,3,4],
    float(.216,.637,pool(.314,.654,.226,.315),.294,.672,.04,.019),
    echo(.79,.641,pool(.701,.654,.209,.305),.733,.678,.054,.021)],
  'heavy-snow':[sky,
    float(.845,.314,current(.803,.343,.288,.514,-.098,.046,2),.359,.56,.09,.118),
    echo(.319,.581,flower(.281,.457,.196,6,.47),.667,.867,.058,.195)],
  'little-year':[[1,4,0,0,1],
    float(.413,.735,flower(.241,.285,.19,6,.63),.238,.281,.126,.06),
    echo(.255,.277,current(.229,.349,.622,.673,-.114,.057,1.42),.742,.623,.028,.112)],
  laba:[honey,
    float(.112,.195,orbit(.479,.47,.312,.158,.928),.524,.461,.067,.117),
    echo(.411,.445,current(.375,.43,.715,.135,.016,.042,1.73),.761,.373,.064,.067)],
  eve:[[0,4,1,0,1],
    float(.102,.483,orbit(.489,.484,.335,.179,.74,.91),.713,.449,.062,.114),
    echo(.806,.064,current(.843,.166,.284,.347,-.091,.049,2),.525,.429,.026,.08)],

  // Letters, journeys, the last lamp of the day.
  hello:[honey,
    float(.711,.414,orbit(.574,.766,.167,.198,.94),.423,.56,.117,.121),
    echo(.673,.389,current(.693,.39,.302,.345,-.061,.036,1.8),.303,.391,.137,.038)],
  meeting:[honey,
    float(.239,.736,fans(.434,.619,.212,.284,1),.434,.565,.173,.069),
    echo(.442,.571,current(.48,.518,.881,.224,-.104,.047,1.61),.871,.24,.174,.027)],
  graduation:[sky,
    float(.306,.723,current(.459,.661,.195,.241,.129,.048),.187,.179,.107,.056),
    echo(.815,.738,current(.776,.686,.332,.371,-.053,.062,1.73),.26,.156,.198,.041)],
  exam:[leaf,
    float(.303,.311,current(.28,.356,.581,.717,-.081,.041),.729,.682,.024,.035),
    echo(.557,.397,flower(.744,.704,.153,4,.02),.732,.698,.081,.098)],
  journey:[sky,
    float(.229,.81,current(.178,.72,.626,.272,-.103,.083,1.54),.86,.369,.138,.075),
    echo(.859,.399,pool(.712,.387,.251,.148),.873,.433,.123,.023)],
  goodnight:[[4,2,0,3,4],
    float(.876,.349,current(.82,.301,.308,.109,-.146,.045),.303,.11,.048,.064),
    echo(.306,.103,orbit(.407,.286,.179,.193,.63,.11),.711,.792,.038,.047)],
};
