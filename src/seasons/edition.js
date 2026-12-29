import {leaves,sections} from './catalog.js';
import {lightVerse,lightName} from './sky/verses.js';
import {datesFor,chinaDay,folioYear,forthcoming,suggestion,horizon} from './calendar.js';

export const pad=n=>String(n).padStart(2,'0');
const key=s=>s.normalize('NFKC').trim().replace(/\s+/g,'').toLowerCase();
export function dateLabel(dates,short=false){
  if(!dates.length)return '';
  const first=dates[0];
  if(!dates[1])return first.slice(0,2)+(short?'·':' / ')+first.slice(2);
  const day=d=>d.slice(0,2)+(short?'·':' / ')+d.slice(2);
  return day(first)+'–'+(first.slice(0,2)===dates[1].slice(0,2)?dates[1].slice(2):day(dates[1]));
}
export function makeEdition(today=chinaDay()){
  const groups=sections.map(()=>[]);
  const info=new Map();
  for(const item of leaves){
    const year=folioYear(item.section,today),dates=datesFor(item.id,year);
    const when=dateLabel(dates,true)||item.date?.lunar||(item.date?'节气':'随时');
    const text=[item.name,item.title,item.tags,item.invitation.script,item.date?.lunar,item.scene.name,item.caption].filter(Boolean);
    if(!item.chapter)text.push(lightVerse(item).title,lightName(item.id,0,item.scene.name));
    const terms=[...new Set(text.map(key))];
    const months=dates.map(d=>Number(d.slice(0,2)));
    for(const d of dates){
      const m=Number(d.slice(0,2)),n=Number(d.slice(2));
      terms.push(d,m+'月'+n+'日',m+'/'+n,m+'.'+n,m+'-'+n,d.slice(0,2)+'/'+d.slice(2));
    }
    groups[item.section].push(item);
    info.set(item.id,{item,year,dates,terms,months,when});
  }
  const byDate=(a,b)=>(info.get(a.id).dates[0]||'9999').localeCompare(info.get(b.id).dates[0]||'9999');
  for(const group of groups)group.sort(byDate);
  const order=groups.flat();
  const upcoming=forthcoming(leaves,today,horizon);
  const nearest=new Map();
  for(const {item,delta} of upcoming)if(!nearest.has(item.id))nearest.set(item.id,delta);
  const {item:pick}=suggestion(leaves,today,upcoming);
  const sorted=order.slice().sort(byDate);
  function results(query='',filter='soon'){
    const term=key(query);
    if(term){
      const month=/^(0?[1-9]|1[0-2])月$/.exec(term);
      if(month)return results('',Number(month[1]));
      const matchDate=/^(\d{1,2})[.\/月-](\d{1,2})日?$/.exec(term);
      if(matchDate)return sorted.filter(({id})=>info.get(id).dates.includes(pad(+matchDate[1])+pad(+matchDate[2])));
      const matches=sorted.filter(({id})=>info.get(id).terms.some(t=>t.includes(term)));
      const rank=({id})=>info.get(id).terms[0]===term?0:info.get(id).terms.some(t=>t.startsWith(term))?1:2;
      return matches.sort((a,b)=>rank(a)-rank(b));
    }
    if(filter==='soon')return [...nearest.keys()].map(id=>info.get(id).item);
    if(filter==='any')return order.filter(i=>!i.date);
    if(filter==='all')return sorted;
    return sorted.filter(i=>info.get(i.id).months.includes(filter));
  }
  return {today,groups,order,info,nearest,pick,results};
}
