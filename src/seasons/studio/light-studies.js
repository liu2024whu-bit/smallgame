// Four studies of light join the four close-ups of each original plate.
// Keep its own landscape, gesture, air and tune. The coordinates below
// refer to the same physical details as in the daylight view.
const sets=[
  ['newyear',['晨星未落','水天一色','江上晓风','旭日东升'],[
    [1,1,1,3,0],[4,2,2,4,6],[3,1,1,1,6],[5,2,3,2,6]]],
  ['qingming',['柳色新','淡墨远山','听雨','碧水微澜'],[
    [4,1,3,1,0,8],[1,5,2,3,0,0],[3,5,3,1,0,8],[4,4,2,4,0,0]]],
  ['spring eve little-year national',['灯市初开','月照长街','万家团圆','人间烟火'],[
    [8,3,3,1,9],[1,4,2,4,2],[7,4,1,2,5],[5,3,3,4,4]]],
  ['lantern',['灯谜初挂','月上柳梢','花灯如昼','满城烟火'],[
    [8,3,2,1,9],[1,4,1,4,1],[7,4,3,2,5],[5,3,1,4,4]]],
  ['laba winter-solstice start-winter heavy-snow christmas christmas-eve',['雪色微蓝','烛光摇曳','窗上冰花','炉火正暖'],[
    [1,4,3,1,1,2],[8,3,2,2,9],[3,5,1,4,2,2],[7,2,3,1,0]]],
  ['qixi',['双星相望','天河倒影','一夜流星','鹊桥月色'],[
    [6,4,1,2,1],[3,4,2,4,3],[2,3,3,4,2],[1,5,1,1,0]]],
  ['mid-autumn white-dew goodnight',['月出东山','薄云掩月','星垂四野','月华如水'],[
    [8,3,3,1,0],[3,5,2,4,0],[1,4,1,2,1],[5,4,2,4,2]]],
  ['valentine may20 mothers-day womens-day meeting',['粉色晚霞','花间小雨','金色时分','星光成双'],[
    [2,3,3,1,6,1],[3,1,2,4,0,8],[8,2,1,2,6],[6,4,1,1,1]]],
  ['start-spring arbor equinox dragon-head ordinary',['新叶初晴','风过花丛','雨后斜阳','晚风轻轻'],[
    [4,1,3,1,6],[2,2,1,2,7,1],[5,3,2,4,6,8],[3,4,3,1,2]]],
  ['autumn chongyang start-autumn teachers-day thanks',['秋日晴空','金风送爽','橘色黄昏','秋夜流光'],[
    [1,1,3,2,0,4],[5,2,1,1,6,4],[8,3,2,4,6,5],[3,4,1,2,1]]],
  ['journey dragon-boat labour solstice start-summer minor-heat',['晴波','雨过青山','晚霞似锦','星河入水'],[
    [1,1,2,4,0],[4,5,3,1,0,8],[8,3,1,2,6],[3,4,2,4,1]]],
  ['graduation youth exam childrens-day hello',['晴空万里','追风去','一路繁花','飞向星海'],[
    [1,1,3,4,6],[4,2,2,2,8],[2,3,1,1,0,1],[6,4,1,4,2]]],
  ['birthday year-end halloween',['烛火微明','彩糖星星','流金夜色','好梦成真'],[
    [8,3,3,1,9],[6,4,1,2,4],[5,4,2,4,2],[3,5,1,1,1]]],
  ['fathers-day reading',['窗边晨光','午后小雨','夕阳西下','夜读'],[
    [1,1,3,1,0],[4,2,2,4,0,8],[8,3,1,2,6],[5,4,3,1,1]]]
];
const groups=new Map();
for(const [ids,names,recipes] of sets)
  for(const id of ids.split(' '))groups.set(id,{names,recipes});
export function lightStudies(id,details){
  const {names,recipes}=groups.get(id);
  return names.map((name,i)=>{
    const [,x,y]=details[i];
    const [palette,vignette,flow,pulse,sky,fall=0]=recipes[i];
    return [name,x,y,{palette,vignette,flow,pulse,sky,fall,
      density:fall?1:0,dust:id==='qingming'?0:i===3?2:1,
      glow:i===0?0:i===2?2:1,spark:fall===2?3:fall===1?1:palette===6?4:2}];
  });
}
