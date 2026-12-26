import {leaves,occasion} from './catalog.js';

// China standard time. Each annual column in prints/ starts in 2026, as
// published in the Hong Kong Observatory tables linked from the README.
export const firstEdition=2026;
const two=n=>String(n).padStart(2,'0');
const DAY=86400000;
export const horizon=45;
export const lunar=Object.fromEntries(leaves.filter(i=>i.date?.lunar).map(i=>[i.id,i.date.lunar]));
export function datesFor(id,year){
  const rule=occasion(id)?.date;
  if(!rule)return [];
  if(rule.on)return [rule.on];
  if(rule.weekday){
    const [month,day,n]=rule.weekday;
    const start=new Date(Date.UTC(year,month-1,1)).getUTCDay();
    return [two(month)+two(1+(day+7-start)%7+(n-1)*7)];
  }
  const i=year-firstEdition;
  return [rule.days[i],rule.also?.[i]].filter(Boolean);
}
export const dayOf=(id,year)=>datesFor(id,year)[0]??'';
export const chinaDay=(now=Date.now())=>new Date(+now+8*3600000).toISOString().slice(0,10);
export function folioYear(section,day=chinaDay()){
  const year=Number(day.slice(0,4));
  // Keep the index and the book in the same year when the first January
  // dates enter the list of upcoming days in late November.
  if(section===0&&Date.UTC(year+1,0,1)-Date.parse(day)<=horizon*DAY)return year+1;
  return day.slice(5,7)==='12'&&section<4?year+1:year;
}
// Two festivals can share a day. A single card can also be celebrated on
// two days. Retain both facts instead of overwriting one in a date map.
export function forthcoming(items,day=chinaDay(),range=14){
  const year=Number(day.slice(0,4)),today=Date.parse(day);
  const upcoming=[];
  for(const y of [year,year+1]){
    for(const item of items){
      for(const date of datesFor(item.id,y)){
        const delta=(Date.UTC(y,Number(date.slice(0,2))-1,Number(date.slice(2)))-today)/DAY;
        if(delta>=0&&delta<=range)upcoming.push({item,year:y,date,delta});
      }
    }
  }
  return upcoming.sort((a,b)=>a.delta-b.delta);
}
export function suggestion(items,day=chinaDay(),upcoming=forthcoming(items,day)){
  const first=upcoming[0];
  return first?.delta<=14?{item:first.item,year:first.year}:{item:items.find(x=>x.id==='ordinary'),year:Number(day.slice(0,4))};
}
