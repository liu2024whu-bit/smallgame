import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sections,leaves,occasion} from '../src/seasons/catalog.js';
import {chinaDay,dayOf,folioYear,suggestion} from '../src/seasons/calendar.js';
import {touches,gesture} from '../src/seasons/opening.js';
import {fresh,papers,encodeLetter,decodeLetter,linkTo,isParcel} from '../src/seasons/letter.js';
import {sceneOf,views,backdrop,motions,choice,strength} from '../src/seasons/scenes.js';
import {framing} from '../src/seasons/export/film.js';
import {atlasPath} from '../src/seasons/gallery/pigment.js';
import {compose,linesFor} from '../src/seasons/printing.js';
import {cardSeason,winterLetters} from '../src/christmas/stationery.js';
import {letterPart} from '../src/christmas/routes.js';

test('every folio entry has a stable address, a caption and its own complete print',()=>{
  assert.equal(sections.length,6);
  assert.equal(leaves.length,48);
  for(const [index] of sections.entries())assert.ok(leaves.some(i=>i.section===index));
  assert.equal(new Set(leaves.map(i=>i.art)).size,leaves.length);
  for(const item of leaves){
    assert.equal(occasion(item.id),item);
    assert.ok(item.caption||gesture(item)?.length,item.id);
    assert.ok(item.text&&item.title);
    for(const alt of [true,false])assert.ok(fresh(item,alt).note.length<=180);
    if(item.section<5)for(let year=2026;year<=2032;year++)
      assert.match(dayOf(item.id,year),/^\d{4}$/,item.id);
  }
  for(const src of [...leaves.map(i=>i.art),...papers.map(p=>'assets/seasons/'+p.id+'.webp'),...views.map(backdrop),atlasPath]){
    const data=readFileSync(new URL('../'+src,import.meta.url));
    assert.equal(data.toString('ascii',8,12),'WEBP');
    assert.equal(data.readUInt32LE(4)+8,data.length);
    for(let i=12;i<data.length;){
      assert.ok(!['EXIF','XMP '].includes(data.toString('ascii',i,i+4)));
      const size=data.readUInt32LE(i+4);
      i+=8+size+(size%2);
    }
  }
});

test('the full collection has valid subjects, backdrops and link-safe motion settings',()=>{
  const scenes=leaves.map(item=>sceneOf(item.id));
  assert.equal(new Set(scenes.map(i=>i.name)).size,leaves.length);
  assert.deepEqual(new Set(scenes.map(i=>i.view)),new Set(views));
  assert.ok(strength('soft')>strength('still')&&strength('soft')<strength('live'));
  for(const {id,name,kind,x,y} of scenes){
    assert.ok(x>=0&&x<=1&&y>=0&&y<=1&&kind&&name,id);
    assert.deepEqual(choice(id).map(([key])=>key),motions);
    for(const motion of motions){
      const card={...fresh(occasion(id)),motion};
      const fragment=encodeLetter(card);
      assert.ok(fragment.startsWith(motion==='live'?'#s1.':'#s2.'));
      assert.deepEqual(decodeLetter(letterPart(fragment+'?from=timeline')),card);
      assert.throws(()=>decodeLetter(fragment.replace(/^#s[12]/,motion==='live'?'#s2':'#s1')));
    }
  }
  assert.throws(()=>encodeLetter({...fresh(occasion('qixi')),motion:'other'}));
});

test('portrait film centres short cards and pauses at both ends of a long letter',()=>{
  const card=framing({width:1000,height:1450});
  assert.equal(card.duration,8);
  assert.equal(2*card.y(0)+card.h,1920);
  assert.equal(card.y(0),card.y(8));
  for(const height of [2400,4800,8000]){
    const {w,h,duration,y}=framing({width:1000,height});
    assert.ok(w<1080&&duration>8&&duration<=32);
    assert.equal(y(0),75);
    assert.equal(y(0),y(2));
    assert.ok(y(duration/2)<y(2)&&y(duration/2)>y(duration));
    assert.equal(y(duration),y(duration-2));
    assert.ok(Math.abs(y(duration)+h-1845)<.01);
  }
});

test('China midnight, new-year transition, lunar dates and floating Sundays',()=>{
  assert.equal(chinaDay(Date.parse('2026-12-31T15:59:59Z')),'2026-12-31');
  assert.equal(chinaDay(Date.parse('2026-12-31T16:00:00Z')),'2027-01-01');
  for(const [day,id] of [['2026-12-25','christmas'],['2026-12-31','year-end'],['2027-01-01','newyear'],
    ['2027-02-06','spring'],['2027-02-14','valentine'],['2027-08-08','qixi'],['2027-07-01','minor-heat'],['2027-07-08','ordinary']])
    assert.equal(suggestion(leaves,day).item.id,id);
  assert.equal(folioYear(4,'2026-12-31'),2026);
  assert.equal(folioYear(0,'2026-12-31'),2027);
  assert.deepEqual(['mothers-day','fathers-day','thanks'].map(k=>dayOf(k,2027)),['0509','0620','1125']);
  assert.equal(dayOf('dragon-boat',2028),'0528');
  assert.equal(dayOf('qixi',2028),'0826');
  assert.equal(dayOf('qingming',2031),'0405');
  assert.equal(dayOf('christmas',2031),'1225');
});

test('old winter headings keep their edition, and new occasions never inherit one',()=>{
  assert.deepEqual([0,2,4,5,6,8,9].map(heading=>cardSeason({heading})),
    ['christmas','christmas','newyear','newyear','spring','spring',undefined]);
  assert.equal(occasion('christmas').text,winterLetters[0].note);
  assert.equal(occasion('year-end').chapter[1],'christmas.html#newyear');
  assert.equal(occasion('newyear').chapter,undefined);
});

test('links only carry the selected card and survive forwarding',()=>{
  for(const item of leaves)for(const {id:paper} of papers){
    const card={...fresh(item),paper};
    const hash=encodeLetter({...card,filename:'ignored',prints:['ignored']});
    assert.ok(!isParcel(hash));
    const url=linkTo(hash,'https://example.org/game/seasons.html?previous=ignored#other');
    assert.ok(url.startsWith('https://example.org/game/seasons.html#s1.'));
    assert.deepEqual(decodeLetter(letterPart(url+'?from=chat')),card);
  }
  const custom={...fresh(occasion('qixi')),title:'夜航',note:'月#光？\n🌿'.repeat(25),play:false};
  assert.deepEqual(decodeLetter(encodeLetter(custom)),custom);
  for(const bad of [{note:'字'.repeat(181)},{title:'x'.repeat(17)},{paper:'bad'},{play:0},{id:'__proto__'}])
    assert.throws(()=>encodeLetter({...custom,...bad}));
  for(const bad of ['','#write/qixi','#s1.____','#s1.'+'x'.repeat(2001)])assert.throws(()=>decodeLetter(bad));
});

test('search follows printed subjects and is optional on every card',()=>{
  assert.equal(leaves.filter(gesture).length,leaves.length);
  for(const item of leaves){
    assert.equal(fresh(item).play,false);
    assert.equal(decodeLetter(encodeLetter({...fresh(item),play:true})).play,true);
    for(const step of gesture(item)??[]){
      const [clue,x,y,r]=step;
      assert.ok(clue.length<=32&&r>0&&x>=0&&x<=1&&y>=0&&y<=1,item.id);
      assert.ok(touches(step,x,y));
      assert.ok(!touches(step,x>.5?0:1,y>.5?0:1));
    }
  }
});

test('paper leaves room for the clue, words and all six photos',()=>{
  const measure=text=>[...text].length*33;
  assert.deepEqual(linesFor('春风吹过，柳树绿了。',s=>s.length,4),['春风吹','过，柳树','绿了。']);
  for(const {id:paper} of papers){
    const card={...fresh(occasion('qixi')),paper,note:'春'.repeat(180),to:'收信人',from:'落款'};
    assert.equal(compose(card,false,6,measure).clueY,null);
    const cover=compose({...card,play:true},false,6,measure);
    assert.ok(cover.clueY>cover.art.y+cover.art.h&&cover.clueY+74<cover.height);
    assert.deepEqual([cover.rows.length,cover.pictures.length],[0,0]);
    for(let count=0;count<=6;count++){
      const {rows,pictures,width,height}=compose(card,true,count,measure);
      assert.equal(pictures.length,count);
      assert.equal(rows.slice(1,-1).map(r=>r[0]).join(''),card.note);
      for(const [i,p] of pictures.entries()){
        assert.ok(p.y-p.radius>rows.at(-1)[2]+17&&p.y+p.radius<height);
        assert.ok(p.x+p.radius<width&&p.x>p.radius);
        for(const q of pictures.slice(i+1))
          assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>p.radius+q.radius);
      }
    }
  }
});
