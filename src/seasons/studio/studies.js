import {lightStudies} from './light-studies.js';
import {sceneOf} from '../scenes.js';
import {palette} from '../gallery/palette.js';
import {neutral,defaults,designString} from './design.js';

// Each study names one detail of this painting. Its centre is measured on the
// full 3:2 plate. It is a viewfinder for the sample only, never a crop on a letter.
// The breeze follows the artist's direction unless the subject suggests otherwise.
const firstLight={vignette:1,palette:1,dust:0,glow:0,pulse:3};
const sunshine={vignette:2,palette:5,sky:6,pulse:1,spark:2};
const lastLight={vignette:3,palette:8,sky:6,density:0,pulse:2};
const mist={vignette:5,palette:1,glow:0,dust:0,speed:0};
const rain={...mist,fall:8,pulse:4};
const lamplight={vignette:2,palette:8,density:0,speed:0,pulse:1,dust:0};
const moonlight={vignette:4,palette:1,glow:0,pulse:3,density:0,speed:0};
const stars={...moonlight,sky:2,glow:1,dust:2};
const snow={vignette:1,palette:1,fall:2,density:2,dust:0,spark:3};
const petals={vignette:1,palette:2,fall:1,pulse:1,dust:0,spark:1};
const butterflies={sky:7,palette:4,dust:0,pulse:1,vignette:2};
const breeze={vignette:1,palette:4,dust:0,speed:2};
const fireflies={vignette:3,palette:4,flies:2,density:0,pulse:1,dust:0};
const amber={vignette:2,palette:5,glow:2,pulse:2,spark:2};
const paper={vignette:1,palette:1,sky:8,dust:0,pulse:3};
const vermilion={vignette:3,palette:7,pulse:2,spark:2};
const studies={
  newyear:[
    ['江雾未散',.25,.48,{...mist,pulse:4}],
    ['水上金光',.73,.65,{...sunshine,glow:2}],
    ['朝霞满天',.78,.25,{...firstLight,sky:6,palette:2,glow:2}],
    ['风起江面',.33,.26,{...breeze,palette:5,flow:2,density:0}],
  ],
  laba:[
    ['晨霜未化',.69,.18,{...firstLight,spark:3}],
    ['窗外小雪',.21,.26,{...snow,speed:0}],
    ['灯下热粥',.66,.61,{...lamplight,palette:7,glow:2}],
    ['红枣透亮',.42,.52,{...sunshine,palette:8,density:0}],
  ],
  eve:[
    ['灯下围坐',.19,.22,{...lamplight,glow:2}],
    ['窗外飞雪',.56,.19,{...snow,vignette:4,speed:0}],
    ['团圆饭',.48,.62,{...vermilion,glow:2,density:0}],
    ['守岁灯',.84,.22,{...moonlight,palette:8,glow:2,pulse:1}],
  ],
  spring:[
    ['雪里红梅',.17,.51,{...snow,palette:7,density:1}],
    ['瑞羊迎春',.335,.37,{...vermilion,glow:2,density:0}],
    ['春到桥头',.63,.41,{...petals,sky:6,speed:0}],
    ['满河灯影',.79,.52,{...moonlight,palette:5,glow:2,pulse:4,flow:2}],
  ],
  valentine:[
    ['玫瑰初开',.59,.53,{...petals,speed:0}],
    ['街角细雨',.36,.46,rain],
    ['玫瑰晚霞',.74,.72,{...sunshine,palette:2,density:0}],
    ['花店的蝶',.39,.29,{...butterflies,palette:3}],
  ],
  lantern:[
    ['花市如昼',.55,.49,{...amber,density:0}],
    ['玉兔花灯',.29,.62,{...moonlight,palette:3,glow:2}],
    ['灯下飞花',.28,.26,{...petals,vignette:3}],
    ['红灯一串',.77,.29,{...vermilion,sky:9,speed:0}],
  ],
  'start-spring':[
    ['残雪初晴',.78,.54,{...firstLight,sky:6}],
    ['梅花落了',.22,.32,{...petals,density:2}],
    ['檐前滴水',.47,.67,{...mist,palette:4,pulse:4}],
    ['枝头见暖',.37,.42,{...sunshine,speed:0}],
  ],
  'little-year':[
    ['剪纸迎春',.23,.32,{...vermilion,density:0}],
    ['喜鹊报喜',.28,.42,{...amber,sky:6,density:0}],
    ['雪映窗花',.54,.22,{...snow,density:1,palette:2}],
    ['街灯暖黄',.71,.67,{...lamplight,palette:5}],
  ],
  'womens-day':[
    ['窗纱轻扬',.81,.3,{...breeze,density:0}],
    ['春光入室',.57,.28,{...sunshine,density:0}],
    ['瓶中花影',.23,.42,{...petals,density:0,palette:3}],
    ['隔窗听雨',.21,.71,{...rain,palette:3}],
  ],
  arbor:[
    ['第一片叶',.49,.26,breeze],
    ['嫩芽沾雨',.68,.41,{...rain,palette:4}],
    ['春泥暖了',.49,.67,{...sunshine,density:0}],
    ['小苗招蝶',.36,.44,{...butterflies,vignette:1}],
  ],
  equinox:[
    ['陌上花开',.25,.28,{...petals,glow:2}],
    ['晨光初照',.76,.26,{...firstLight,speed:2}],
    ['菜花引蝶',.63,.57,{...butterflies,palette:5}],
    ['村口斜阳',.34,.61,{...lastLight,glow:2}],
  ],
  qingming:[
    ['柳梢滴雨',.2,.35,{...rain,palette:4,speed:1}],
    ['舟边水纹',.69,.67,{...firstLight,pulse:4,palette:4}],
    ['远桥薄雾',.52,.39,{...mist,density:0}],
    ['檐雨渐密',.83,.26,{...rain,density:2,vignette:0}],
  ],
  reading:[
    ['一杯热茶',.78,.32,{...lamplight,palette:5}],
    ['纸上日影',.38,.74,{...sunshine,density:0}],
    ['夹朵小花',.58,.61,{...petals,speed:0}],
    ['雨声伴读',.5,.2,{...rain,vignette:1}],
  ],
  'mothers-day':[
    ['粉色花束',.25,.34,{...petals,density:0,glow:2}],
    ['微风送香',.64,.23,{...breeze,speed:0}],
    ['花沐暖阳',.71,.74,{...sunshine,glow:2,density:0}],
    ['街角暮色',.46,.51,{...lastLight,palette:2}],
  ],
  labour:[
    ['雾散船来',.22,.41,{...firstLight,palette:5}],
    ['波光粼粼',.37,.74,{...sunshine,pulse:2}],
    ['帆上听雨',.52,.42,{...rain,speed:1}],
    ['小帆迎风',.78,.35,{...breeze,palette:1,glow:2}],
  ],
  youth:[
    ['晨跑一圈',.47,.51,{...firstLight,palette:4,speed:2}],
    ['放学以后',.72,.62,{...sunshine,glow:2,speed:2}],
    ['球场晚风',.22,.36,{...lastLight,wind:1}],
    ['树下流萤',.29,.69,{...fireflies,flies:1}],
  ],
  'dragon-head':[
    ['燕子抬头',.4,.25,{...vermilion,vignette:2,glow:2}],
    ['春风放线',.19,.72,{...breeze,fall:1}],
    ['河面碎金',.69,.7,{...amber,pulse:4,density:0}],
    ['湖边追蝶',.32,.55,{...butterflies,vignette:0}],
  ],
  may20:[
    ['电影开场',.58,.25,{...moonlight,palette:3,glow:2,dust:2}],
    ['两张票根',.43,.76,{...lamplight,palette:2,glow:2}],
    ['焦糖香',.21,.53,{...amber,density:0,speed:0}],
    ['散场灯亮',.77,.45,{...vermilion,density:0,pulse:3}],
  ],
  'childrens-day':[
    ['操场晨风',.37,.58,{...breeze,palette:6}],
    ['追纸飞机',.69,.26,{...firstLight,palette:6,glow:2,speed:2,spark:4}],
    ['风车转了',.43,.7,{...butterflies,palette:6,speed:2}],
    ['晚霞满天',.2,.49,{...lastLight,palette:2}],
  ],
  'dragon-boat':[
    ['碧波初起',.44,.58,{...firstLight,palette:4,pulse:1}],
    ['竹叶迎风',.26,.26,{...breeze,fall:6}],
    ['鼓急舟快',.78,.37,{...sunshine,palette:7,speed:2}],
    ['江上细雨',.7,.5,{...rain,palette:1,speed:1}],
  ],
  'fathers-day':[
    ['早间新闻',.26,.56,{...firstLight,palette:8}],
    ['树影摇窗',.68,.28,{...breeze,speed:1,pulse:1}],
    ['热茶一杯',.61,.64,{...sunshine,palette:8}],
    ['晚间电台',.37,.68,{...lastLight,speed:0,pulse:4}],
  ],
  solstice:[
    ['湖上薄雾',.49,.78,{...mist,spark:3,pulse:4}],
    ['檐下清风',.31,.24,{...breeze,palette:4,glow:2,wind:1}],
    ['远山落霞',.73,.62,{...lastLight,palette:2,glow:2}],
    ['叶间萤火',.72,.26,fireflies],
  ],
  qixi:[
    ['隔河双星',.71,.22,{...stars,palette:3,pulse:1}],
    ['鹊桥初成',.65,.59,{...moonlight,sky:1,glow:2,palette:5}],
    ['流萤照水',.43,.78,{...fireflies,pulse:4}],
    ['织女抛梭',.47,.26,{palette:2,flow:1,dust:0,pulse:2,spark:4}],
  ],
  'start-summer':[
    ['新叶透光',.27,.3,breeze],
    ['红绳映日',.26,.62,{...sunshine,palette:7,density:0}],
    ['彩绳兜蛋',.75,.4,{...butterflies,palette:6,vignette:0}],
    ['田间骤雨',.56,.26,{...rain,speed:2,density:2}],
  ],
  'minor-heat':[
    ['风里微凉',.66,.69,{...firstLight,glow:2,spark:3}],
    ['扇叶送风',.26,.43,{...breeze,pulse:2}],
    ['急雨敲窗',.77,.39,{...rain,density:2,speed:2,palette:4}],
    ['窗外流萤',.47,.5,{...fireflies,flies:1,speed:0}],
  ],
  'teachers-day':[
    ['早读之前',.25,.26,{...firstLight,density:0}],
    ['雏菊向阳',.68,.48,{...sunshine,palette:5,density:0}],
    ['窗边小雨',.23,.33,{...rain,speed:1}],
    ['批完作业',.36,.68,{...lamplight,vignette:3,glow:2}],
  ],
  'mid-autumn':[
    ['月白如水',.32,.25,{...moonlight,glow:2,pulse:4}],
    ['桂枝摇金',.74,.22,{...amber,fall:3,density:2,speed:0}],
    ['一湖星光',.39,.53,{...stars,palette:3,flow:2}],
    ['桂香入夜',.65,.74,{...lamplight,palette:5,glow:2}],
  ],
  autumn:[
    ['长椅晨光',.31,.59,{...firstLight,sky:6,density:0}],
    ['银杏纷飞',.4,.28,{...amber,fall:4,density:2}],
    ['小径秋雨',.7,.68,{...rain,palette:5,speed:1}],
    ['路灯初上',.44,.37,{...lastLight,pulse:1,speed:0}],
  ],
  national:[
    ['关山初日',.47,.31,{...sunshine,vignette:1}],
    ['枫红万里',.23,.49,{...amber,fall:5,palette:7,density:2}],
    ['云过城墙',.72,.54,{...mist,density:0,pulse:2}],
    ['暮色长城',.55,.73,{...lastLight,palette:7,speed:0}],
  ],
  chongyang:[
    ['登高望远',.65,.49,{...firstLight,density:0}],
    ['黄菊初开',.29,.55,{...sunshine,palette:8,density:0}],
    ['山径秋风',.69,.72,{...amber,fall:5,speed:2}],
    ['亭边落日',.75,.28,{...lastLight,pulse:4}],
  ],
  halloween:[
    ['南瓜亮了',.38,.68,{...vermilion,glow:2,palette:8}],
    ['夜半微光',.65,.46,{...moonlight,palette:4,pulse:1}],
    ['五彩灯火',.72,.69,{...amber,palette:6,spark:4,speed:2}],
    ['夜色渐深',.32,.26,{...fireflies,vignette:4,palette:3}],
  ],
  'start-autumn':[
    ['葵花向晴',.22,.35,{...sunshine,palette:8}],
    ['青禾迎风',.72,.52,{...breeze,glow:2,density:0}],
    ['稻浪翻金',.48,.68,{...amber,pulse:4,speed:2}],
    ['田埂飞萤',.68,.42,{...fireflies,palette:5}],
  ],
  'white-dew':[
    ['晨雾未散',.74,.54,{...mist,spark:3}],
    ['芦花含露',.42,.67,{...firstLight,glow:2,pulse:4}],
    ['秋水初晴',.54,.32,{...sunshine,palette:1,density:0}],
    ['浅滩飞萤',.68,.74,{...fireflies,flies:1,palette:8}],
  ],
  'start-winter':[
    ['一窗雾气',.46,.34,{...mist,palette:5,density:0}],
    ['巷口初雪',.59,.4,{...snow,density:1,speed:0}],
    ['针织毯子',.23,.66,{...sunshine,glow:2,density:0}],
    ['可可夜话',.75,.53,{...moonlight,palette:8,pulse:1}],
  ],
  thanks:[
    ['苹果微甜',.26,.41,{...firstLight,palette:2}],
    ['刚出炉',.53,.57,{...sunshine,palette:8,density:0}],
    ['桌边枫叶',.76,.38,{...amber,fall:5,speed:0}],
    ['晚餐时分',.47,.68,{...lastLight,palette:7}],
  ],
  'winter-solstice':[
    ['窗外飘雪',.26,.21,{...snow,speed:0,vignette:5}],
    ['桂香点点',.24,.71,{...amber,density:0,pulse:1}],
    ['一勺汤圆',.72,.39,{...lamplight,glow:2}],
    ['最长一夜',.49,.56,{...moonlight,palette:5,pulse:1,density:1}],
  ],
  'christmas-eve':[
    ['窗前烛光',.43,.43,{...lamplight,palette:5,glow:2}],
    ['平安果',.6,.58,{...vermilion,density:0}],
    ['白雪覆松',.76,.3,{...snow,speed:0,vignette:4}],
    ['静夜星光',.22,.27,{...stars,palette:1,dust:1}],
  ],
  christmas:[
    ['林间飘雪',.3,.57,{...snow,vignette:4,glow:2}],
    ['树梢流星',.45,.26,{...stars,palette:5,glow:2}],
    ['松枝彩灯',.42,.48,{palette:6,glow:2,pulse:2,sky:3,spark:4}],
    ['树下提灯',.52,.74,{...lamplight,palette:7,glow:2,density:1}],
  ],
  'year-end':[
    ['金雨满桥',.32,.28,{palette:5,glow:2,pulse:2,spark:2,vignette:2}],
    ['水上花火',.58,.73,{palette:1,pulse:4,flow:2,dust:0,vignette:4}],
    ['五彩烟花',.57,.25,{palette:6,pulse:3,speed:2,spark:4,vignette:3}],
    ['钟声渐远',.72,.43,{palette:3,glow:0,pulse:1,speed:0,vignette:5}],
  ],
  'heavy-snow':[
    ['红围巾',.23,.62,{...firstLight,glow:2}],
    ['屋前飞雪',.36,.33,{...snow,speed:2,vignette:5}],
    ['雪地月光',.62,.74,{...moonlight,pulse:2,spark:3}],
    ['远处灯火',.8,.32,{...lamplight,density:1,glow:2}],
  ],
  hello:[
    ['路口晨光',.4,.47,{...firstLight,palette:5,density:0}],
    ['路边落叶',.57,.26,{...amber,fall:4,speed:0}],
    ['单车追风',.73,.61,{...sunshine,palette:4,speed:2}],
    ['晚霞归途',.26,.68,{...lastLight,glow:2}],
  ],
  birthday:[
    ['草莓奶油',.48,.34,{...petals,density:0,glow:2}],
    ['蝴蝶赴宴',.74,.4,{...butterflies,palette:2,density:0}],
    ['烛光摇曳',.54,.26,{...moonlight,palette:8,pulse:1,glow:2}],
    ['星雨如糖',.78,.7,{palette:6,fall:7,pulse:2,spark:4,vignette:3}],
  ],
  meeting:[
    ['初见那天',.76,.28,{...firstLight,palette:4,density:0}],
    ['票根还在',.38,.6,{...sunshine,palette:2}],
    ['银杏纷落',.63,.61,{...amber,fall:4,speed:0,density:2}],
    ['一抹晚霞',.53,.34,{...lastLight,glow:2,speed:0}],
  ],
  graduation:[
    ['最后早读',.63,.7,{...firstLight,palette:4}],
    ['飞向远方',.34,.46,{...paper,wind:2,speed:2}],
    ['同桌的花',.25,.75,{...petals,speed:0}],
    ['教室夕照',.76,.37,{...lastLight,glow:2}],
  ],
  exam:[
    ['晨光入卷',.36,.68,{...firstLight,palette:5}],
    ['四叶草签',.71,.69,{...amber,palette:4,spark:4,vignette:1}],
    ['窗前听雨',.78,.25,{...rain,palette:8}],
    ['灯下温书',.44,.38,{...moonlight,palette:8,pulse:1,glow:2}],
  ],
  journey:[
    ['远处白帆',.76,.38,{...breeze,palette:1}],
    ['金色海面',.6,.52,{...sunshine,pulse:4}],
    ['篷下听雨',.59,.29,{...rain,palette:4,speed:2}],
    ['日落靠岸',.46,.71,{...lastLight,flow:2,speed:0}],
  ],
  ordinary:[
    ['清早开门',.57,.33,{...firstLight,palette:5}],
    ['花前双蝶',.28,.49,butterflies],
    ['街口小雨',.78,.54,{...rain,vignette:1,speed:1}],
    ['猫睡着了',.4,.71,{...lamplight,vignette:3}],
  ],
  goodnight:[
    ['枕边小灯',.78,.44,{...lamplight,palette:8}],
    ['一弯新月',.34,.23,{...moonlight,pulse:1}],
    ['窗前流星',.58,.31,{...stars,speed:1}],
    ['猫的好梦',.24,.67,{...mist,palette:3,pulse:1,density:0}],
  ],
};

// Share only immutable paint settings. An incoming letter keeps its full
// sixteen values, even if it came from a different edition of the chooser.
const cache=new Map();
export function looksFor(id){
  if(!cache.has(id)){
    const {wind}=palette(id);
    const original={name:sceneOf(id).name,settings:neutral};
    const rows=studies[id].concat(lightStudies(id,studies[id])).map(([name,x,y,style])=>({
      name,x,y,settings:Object.freeze({...neutral,wind,...style}),
    }));
    cache.set(id,[original,...rows]);
  }
  return cache.get(id);
}

export function studyDesign(card,index){
  return {...looksFor(card.id)[index].settings,pendant:defaults(card).pendant};
}
export function studyIndex(card){
  const current=designString(defaults(card));
  return looksFor(card.id).findIndex((_,i)=>designString(studyDesign(card,i))===current);
}
