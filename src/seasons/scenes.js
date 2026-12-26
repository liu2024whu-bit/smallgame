// The art director's notes for each print. The last two numbers are the
// source of its light or its breeze, measured on the entire 3:2 illustration.
const scenes={
  newyear:       ['lake',   '零点礼花','firework', .68,.25],
  laba:          ['pine',   '粥香暖雪','steam',.62,.42],
  eve:           ['canal',  '万家灯火','steam',.47,.44],
  spring:        ['canal',  '花灯渡河','lantern',.37,.48],
  valentine:     ['orchard','花店来风','rose',.63,.55],
  lantern:       ['canal',  '一街灯火','lantern',.30,.58],
  'womens-day':  ['orchard','窗前花影','flower',.20,.46],
  arbor:         ['summer','嫩叶初生','leaf',.46,.26],
  equinox:       ['orchard','燕子归来','swallow',.43,.29],
  qingming:      ['rain','烟雨入湖','rain',.51,.68],
  reading:       ['desk',   '书页藏春','flower',.55,.51],
  'mothers-day': ['orchard','花开满窗','rose',.25,.28],
  may20:         ['evening',   '银幕心事','projector',.47,.17],
  'childrens-day':['summer','放飞纸飞机','flight',.70,.25],
  'dragon-boat': ['summer','龙舟破浪','wake',.86,.32],
  'fathers-day': ['desk',   '午后电台','radio',.22,.57],
  solstice:      ['summer','风铃轻响','chime',.32,.20],
  qixi:          ['lake',   '星河鹊桥','bridge',.67,.17],
  'teachers-day':['desk',   '窗前雏菊','flower',.69,.35],
  'mid-autumn':  ['lake',   '桂落月圆','moon',.33,.20],
  autumn:        ['autumn','银杏飞旋','ginkgo',.34,.20],
  national:      ['autumn','山间红叶','maple',.51,.42],
  chongyang:     ['autumn','菊香满径','gold',.28,.55],
  halloween:     ['evening',  '南瓜萤火','wisp',.36,.68],
  'start-winter':['pine',   '初雪到窗','snow',.47,.31],
  thanks:        ['autumn',   '苹果派香','maple',.55,.36],
  'winter-solstice':['pine','汤圆出锅','steam',.38,.49],
  'christmas-eve':['pine',  '烛光映雪','snow',.49,.43],
  christmas:     ['pine',   '彩灯绕树','tree',.43,.09],
  'year-end':    ['lake',   '满湖烟火','firework',.36,.23],
  birthday:      ['evening',   '烛火许愿','candles',.54,.23],
  meeting:       ['autumn',   '一叶知秋','ginkgo',.64,.51],
  graduation:    ['summer','飞出窗外','flight',.39,.67],
  exam:          ['desk',   '四叶草','luck',.73,.68],
  journey:       ['summer',   '沿海追风','sail',.81,.40],
  ordinary:      ['orchard','花间遇蝶','butterfly',.31,.50],
};
const catalog=new Map(Object.entries(scenes).map(([id,[view,name,kind,x,y]])=>[id,{id,view,name,kind,x,y}]));
export const sceneOf=id=>catalog.get(id);
export const views=['desk','pine','orchard','lake','canal','summer','rain','autumn','evening'];
export const backdrop=view=>'assets/seasons/'+(view==='desk'?view:'view-'+view)+'.webp';
export const motions=['still','soft','live','ink'];
export const choice=id=>[...motions.slice(0,2).map((value,i)=>[value,['静画','微光'][i]]),['live',sceneOf(id).name],['ink','星尘成画']];
export const strength=style=>style==='still'?0:style==='soft'?.45:1;
