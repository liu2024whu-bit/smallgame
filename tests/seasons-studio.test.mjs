import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {leaves} from '../src/seasons/catalog.js';
import {compose} from '../src/seasons/printing.js';
import {fresh,encodeLetter,decodeLetter} from '../src/seasons/letter.js';
import {theme,themeFor,themes,fields,neutral,decodeDesign,designString} from '../src/seasons/studio/design.js';
import {sketch,strokes} from '../src/seasons/studio/signature.js';
import {edges,sizes,spread} from '../src/seasons/export/still.js';
import {framing} from '../src/seasons/export/film.js';
import {arrangePhotos} from '../src/seasons/photos/layout.js';
import {pendantPins,movePendant} from '../src/seasons/photos/pendants.js';
import {spaceForInk} from '../src/seasons/gallery/light.js';
import {gesture} from '../src/seasons/opening.js';

test('each day has two drafts and the full set of editable and shareable looks',()=>{
  assert.equal(themes.length,13);
  assert.equal(Object.keys(fields).length,16);
  for(const item of leaves){
    assert.ok(item.alternative?.length&&item.alternative!==item.text,item.id);
    const card={...fresh(item,true),face:2,tune:1,cover:'先看看画里的光',lights:'山川',motion:'ink'};
    assert.equal(card.note,item.alternative);
    for(const [i] of themes.entries()){
      const draft={...card,design:theme(card,i)};
      const code=encodeLetter(draft);
      assert.ok(code.startsWith('#s3.'));
      const decoded=decodeLetter(code);
      assert.deepEqual(decoded,draft);
      assert.equal(themeFor(decoded),i);
    }
    const older={...fresh(item),play:false};
    assert.deepEqual(decodeLetter(encodeLetter(older)),older);
  }
});

test('design, pin and sketch data cannot shift field boundaries or change the number of pictures',()=>{
  const card=fresh(leaves[0]);
  for(const key in fields){
    const max=fields[key].length-2;
    const high={...neutral,[key]:max};
    assert.deepEqual(decodeDesign(designString(high)),high);
    for(const n of [-1,max+1,.5,'0',null,undefined])
      assert.throws(()=>encodeLetter({...card,design:{...neutral,[key]:n}}));
  }
  for(const corrupt of [{lights:'12345678'},{tune:4},{face:3},{firstPhoto:1},{pins:[[10,-1]]},
    {mounts:[[500,500,3]]},{pins:[[700,500],[333,476]],mounts:[[700,500,0]]},{design:{}},
    {lights:'灯',sketch:'aa'},{sketch:'-'},{sketch:'aa~'},{cover:'春'.repeat(25)}])
    assert.throws(()=>encodeLetter({...card,...corrupt}));
  const lines=Array.from({length:24},(_,j)=>Array.from({length:180},(_,i)=>[i/180,j/24]));
  const ink=sketch(lines);
  assert.equal(strokes(ink).length,24);
  assert.equal(decodeLetter(encodeLetter({...card,sketch:ink})).sketch,ink);
});

test('the first and last lines, all six pictures and the whole plate fit the spread and film',()=>{
  for(const item of leaves){
    const card={...fresh(item),to:'收信人',from:'寄信人',note:'一阵春风。'.repeat(36)};
    const base=arrangePhotos(compose(card,true,6,s=>s.length*33),card,6);
    const layout=spread(base);
    const {art,width,height,rows,pictures}=layout;
    assert.ok(art.y>layout.titleY&&art.y+art.h<height&&art.x+art.w<rows[0][1]);
    assert.ok(rows[0][2]>40&&rows.at(-1)[2]<height-40);
    for(const {x,y,radius} of pictures){
      assert.ok(x-radius>art.x+art.w&&x+radius<width);
      assert.ok(y-radius>rows.at(-1)[2]&&y+radius<height);
    }
    for(const wide of [true,false])for(const edge of edges){
      const frame=framing(wide?layout:base,edge,wide,true);
      assert.ok(frame.y(0)>0);
      assert.ok(frame.y(frame.duration)+frame.h<=sizes(edge,wide).height);
    }
  }
});

test('a hanging photo keeps its own size and independent pin after the letter is opened',()=>{
  const photos=[{},{}],card=fresh(leaves.find(item=>item.id==='qixi'));
  card.design={...neutral,pendant:1};
  card.pins=movePendant(card,photos,0,.61,.58);
  card.mounts=[[333,500,2],[667,500,0]];
  const next=decodeLetter(encodeLetter(card));
  assert.deepEqual(pendantPins(next,photos)[0],[610,580]);
  assert.deepEqual(next.mounts,card.mounts);
});

test('the guide follows the current openings and the archive retains every old solution',async()=>{
  const [guide,doc]=await Promise.all(['guide.html','docs/seasons-puzzles.md'].map(f=>
    readFile(new URL('../'+f,import.meta.url),'utf8')));
  assert.equal(leaves.reduce((n,item)=>n+gesture(item).length,0),149);
  const rows=doc.split(/\r?\n/).filter(l=>l.startsWith('| ')).slice(2);
  assert.equal(rows.length,leaves.length);
  for(const [i,{name,id,chapter}] of leaves.entries()){
    const [,section,day,solution]=rows[i].split('|').map(s=>s.trim());
    assert.ok(section&&solution&&name===day);
    if(chapter){
      assert.ok(guide.includes('href="'+chapter[1]+'"'),id);
      assert.ok(!guide.includes('#read/'+id+'"'),id);
    }else assert.ok(guide.includes('seasons.html#read/'+id+'">'+day+'</a>　'+solution),id);
  }
});

test('moving the pendant near the signature leaves the lights legible and the label can return',()=>{
  const card={...fresh(leaves.find(item=>item.id==='qixi')),lights:'星河',pins:[[610,588]],design:{...neutral,pendant:1}};
  const [cx,cy,scale]=spaceForInk(card,[{}]);
  const dx=Math.max(0,900*Math.abs(cx-.61)-125*scale);
  const dy=Math.max(0,600*Math.abs(cy-.588)-63*scale);
  assert.ok(Math.hypot(dx,dy)>=75);
  card.pins=[[220,180]];
  assert.deepEqual(spaceForInk(card,[{}]),[.5,.51,1]);
  card.note='';
  const {art,width}=spread(compose(card,true,0,s=>s.length*33));
  assert.equal(art.x+art.w/2,width/2);
});
