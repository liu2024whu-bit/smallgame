import test from 'node:test';
import assert from 'node:assert/strict';
import {leaves} from '../src/seasons/catalog.js';
import {datesFor,firstEdition,forthcoming,horizon} from '../src/seasons/calendar.js';
import {dateLabel,makeEdition} from '../src/seasons/edition.js';

const ids=items=>items.map(item=>item.id);

test('the index preserves two festivals on the same day and two days for one painting',()=>{
  const book=makeEdition('2027-08-08');
  for(const query of ['8/8','８ 月 ８ 日','08-08','08.08','8月','０８０８'])
    assert.deepEqual(ids(book.results(query)),['qixi','start-autumn']);
  assert.deepEqual(ids(book.results()).slice(0,2),['qixi','start-autumn']);
  assert.deepEqual(ids(book.results('',8)),['qixi','start-autumn']);
  assert.equal(book.nearest.get('start-autumn'),0);
  for(const d of ['30','31']){
    const day=makeEdition('2027-01-'+d);
    assert.deepEqual(ids(day.results('01/'+d)),['little-year']);
    assert.equal(day.results().filter(i=>i.id==='little-year').length,1);
    assert.equal(day.nearest.get('little-year'),0);
    assert.equal(day.pick.id,'little-year');
  }
  assert.equal(dateLabel(datesFor('little-year',2027),true),'01·30–31');
  assert.deepEqual(ids(makeEdition('2031-01-01').results('1月1日')),['newyear','laba']);
});

test('keywords include everyday names, painting titles, aliases and month numbers',()=>{
  const book=makeEdition('2026-12-26');
  for(const [word,id] of Object.entries({'风筝':'dragon-head',五一:'labour',丁未:'spring',三阳开泰:'spring',三羊开泰:'spring',五四:'youth','12/25':'christmas',二月二:'dragon-head',
    留一盏灯:'goodnight','5２０':'may20','元旦':'newyear','放假':'labour','Across the stars':'qixi','立春':'start-spring'}))
    assert.equal(book.results(word)[0]?.id,id,word);
  assert.deepEqual(book.results('2/30'),[]);
  assert.deepEqual(book.results('12月'),book.results('',12));
  assert.equal(book.results('', 'any').length,7);
  assert.deepEqual(new Set(ids(book.results('', 'all'))),new Set(ids(leaves)));
  assert.deepEqual(ids(book.results()).slice(0,3),['year-end','newyear','laba']);
  assert.deepEqual(book.groups.map(g=>g.length),[8,9,8,8,8,7]);
  assert.equal(book.info.get('year-end').year,2026);
  assert.equal(book.info.get('newyear').year,2027);
});

test('all dated prints have real dates, and the quick index and book agree across years',()=>{
  for(const item of leaves){
    if(item.date?.days){
      assert.equal(item.date.days.length,7);
      if(item.date.also)assert.equal(item.date.also.length,item.date.days.length);
      assert.deepEqual(datesFor(item.id,2033),[]);
    }
    for(let year=firstEdition;year<=2032;year++){
      const dates=datesFor(item.id,year);
      assert.equal(dates.length,item.date?(item.date.also?2:1):0);
      for(const d of dates){
        const date=new Date(Date.UTC(year,+d.slice(0,2)-1,+d.slice(2)));
        assert.equal(date.toISOString().slice(5,10).replace('-',''),d);
      }
    }
  }
  for(const today of ['2026-11-30','2026-12-26','2027-12-31','2030-11-17','2032-12-25']){
    const book=makeEdition(today);
    for(const {item,year} of forthcoming(leaves,today,horizon))
      assert.equal(book.info.get(item.id).year,year,today+' '+item.id);
  }
  const late=makeEdition('2033-01-01');
  assert.equal(late.info.get('qixi').when,'七月初七');
  assert.equal(late.results('七夕')[0].id,'qixi');
  assert.equal(late.info.get('christmas').when,'12·25');
});
