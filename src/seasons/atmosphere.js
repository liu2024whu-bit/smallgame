// Local highlights follow the light sources in each 3:2 painting. Values are percentages.
// No animation loop is needed when a plate is away or motion is reduced.
const lights={
  qixi:[[64,17,9,'star'],[69,21,7,'star'],[34,87,19],[45,81,14],[69,91,14,'water']],
  'mid-autumn':[[33,20,39,'moon'],[35,67,25,'water'],[32,74,16,'water']],
  newyear:[[57,13,26],[75,23,16],[62,76,18,'water']],
  'year-end':[[32,23,37],[52,12,29],[78,29,19,'star'],[39,80,18,'water']],
  spring:[[32,52,44],[68,60,20,'water'],[68,18,18]],
  lantern:[[70,19,36],[28,58,38],[82,48,15]],
  eve:[[81,9,23]],
  birthday:[[46,11,9],[54,12,10],[61,11,9]],
  halloween:[[38,65,36],[92,16,20]],
  'christmas-eve':[[49,43,22]],
  christmas:[[43,9,18,'star'],[44,48,24],[41,68,12],[84,66,15]],
  exam:[[62,19,34]],
  'start-winter':[[49,41,20]],
  solstice:[[33,18,14,'star']],
};
export function illuminate(surface,item){
  for(const node of surface.querySelectorAll('.glimmer'))node.remove();
  lights[item.id]?.forEach(([x,y,size,kind='amber'],index)=>{
    const glow=document.createElement('i');
    glow.className='glimmer '+kind;
    glow.setAttribute('aria-hidden','true');
    glow.style.cssText='left:'+x+'%;top:'+y+'%;width:'+size+'%;animation-delay:-'+index*1.97+'s';
    surface.append(glow);
  });
}
