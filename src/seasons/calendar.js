// China standard time. Source tables and extension procedure in README.md.
// Regular lunar months only. The year's Laba here is the one before Spring Festival.
const variableDays=['laba','eve','spring','lantern','dragon-boat','qixi','mid-autumn','chongyang','equinox','qingming','solstice','autumn','start-winter','winter-solstice'];
const tables={
  2026:'0126 0216 0217 0303 0619 0819 0925 1018 0320 0405 0621 0923 1107 1222',
  2027:'0115 0205 0206 0220 0609 0808 0915 1008 0321 0405 0621 0923 1107 1222',
  2028:'0104 0125 0126 0209 0528 0826 1003 1026 0320 0404 0621 0922 1107 1221',
  2029:'0122 0212 0213 0227 0616 0816 0922 1016 0320 0404 0621 0923 1107 1221',
  2030:'0111 0202 0203 0217 0605 0805 0912 1005 0320 0405 0621 0923 1107 1222',
};
const fixed={
  newyear:'0101',valentine:'0214','womens-day':'0308',arbor:'0312',reading:'0423',
  may20:'0520','childrens-day':'0601','teachers-day':'0910',national:'1001',halloween:'1031',
  'christmas-eve':'1224',christmas:'1225','year-end':'1231',
};
const weekday={'mothers-day':[5,0,2],'fathers-day':[6,0,3],thanks:[11,4,4]};
const two=n=>String(n).padStart(2,'0');
export const lunar={laba:'腊月初八',eve:'除夕',spring:'正月初一',lantern:'正月十五',
  'dragon-boat':'五月初五',qixi:'七月初七','mid-autumn':'八月十五',chongyang:'九月初九'};
export function dayOf(id,year){
  const rule=Object.hasOwn(weekday,id)&&weekday[id];
  if(rule){
    const [month,day,n]=rule;
    const start=new Date(Date.UTC(year,month-1,1)).getUTCDay();
    return two(month)+two(1+(day+7-start)%7+(n-1)*7);
  }
  if(Object.hasOwn(fixed,id))return fixed[id];
  return tables[year]?.split(' ')[variableDays.indexOf(id)]??'';
}
export const chinaDay=(now=Date.now())=>new Date(+now+8*3600000).toISOString().slice(0,10);
// In late December the next spring and summer belong to the following edition.
export function folioYear(section,day=chinaDay()){
  const year=Number(day.slice(0,4));
  return day.slice(5,7)==='12'&&section<4?year+1:year;
}
export function suggestion(items,day=chinaDay()){
  const year=Number(day.slice(0,4));
  let best=Infinity,choice;
  for(const y of [year,year+1]){
    for(const item of items){
      const d=dayOf(item.id,y);
      if(!d)continue;
      const delta=Date.UTC(y,Number(d.slice(0,2))-1,Number(d.slice(2)))-Date.parse(day);
      if(delta>=0&&delta<best&&delta<=14*86400000){
        best=delta;choice={item,year:y};
      }
    }
  }
  return choice??{item:items.find(x=>x.id==='ordinary'),year};
}
