import test from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {MUSIC_BY_ID} from '../src/data/music.js';
import {leaves} from '../src/seasons/catalog.js';
import {cuesFor,records,repertoire,selection} from '../src/seasons/soundscape.js';
import {preferences} from '../src/seasons/radio.js';
import {bounces} from '../src/seasons/sky/movement.js';
import {rings,rowing,splashAt,meetingAt,waterAt} from '../src/seasons/sky/cues.js';
import {crossing} from '../src/seasons/sky/starfall.js';
import {departure,reframe,travel} from '../src/seasons/sky/passage.js';
import {position} from '../src/seasons/sky/places.js';
import {coverFrame} from '../src/seasons/sky/cover.js';
import {frameFor} from '../src/seasons/sky/view.js';

const near=(a,b,label='')=>assert.ok(Math.abs(a-b)<1e-7,label+' '+a+' vs '+b);

test('each occasion has a local recording and an ordered cue list',()=>{
  assert.deepEqual(new Set(repertoire.keys()),new Set(leaves.map(item=>item.id)));
  assert.equal(records.length,new Set(records.map(item=>item.id)).size);
  for(const {id,name} of records){
    const track=MUSIC_BY_ID[id];
    assert.equal(track.file,'assets/audio/'+id+'.mp3');
    assert.equal(name,track.title);
    assert.ok(statSync(track.file).size>10000);
  }
  for(const {id} of leaves){
    assert.equal(selection(id).id,repertoire.get(id).record);
    const cues=cuesFor(id);
    assert.ok(cues.length>0,id);
    let before=-1;
    for(const [t,kind,v] of cues){
      assert.ok(t>before&&t>=0&&t<3.8&&v>0&&v<=1&&kind,id);
      before=t;
    }
  }
});

test('manual tuning, separate mute switches and corrupt local settings',()=>{
  assert.equal(selection('qixi').id,'starlight');
  assert.equal(selection('qixi','window').id,'window');
  assert.equal(selection('qixi','').id,'starlight');
  assert.equal(selection('birthday').id,'birthday');
  assert.deepEqual(preferences(null),preferences({level:NaN}));
  assert.deepEqual(preferences({effects:false,level:10}),{on:true,effects:false,level:1});
  assert.deepEqual(preferences({on:false,level:-1}),{on:false,effects:true,level:0});
});

test('contacts have one clock from the projected picture through the last sound',()=>{
  const beats=id=>cuesFor(id).map(([t])=>t);
  assert.deepEqual(beats('youth'),bounces.slice(1));
  assert.deepEqual(beats('solstice'),rings.solstice);
  assert.deepEqual(beats('dragon-boat'),Array.from({length:rowing.count},(_,i)=>rowing.first+i*rowing.period));
  assert.equal(beats('white-dew').at(-1),splashAt);
  assert.deepEqual(beats('qixi').slice(-2),[meetingAt,waterAt]);
  for(const t of [0,1.76,40]){
    for(const instant of [meetingAt,waterAt]){
      const a=crossing(instant,-1,t),b=crossing(instant,1,t);
      near(a.x,b.x);near(a.y,b.y);
      if(instant===waterAt){near(a.x,0);near(a.y,.239);}
    }
  }
});

test('cover to painting and back keep the near and far banks on one camera',()=>{
  for(const [w,h] of [[390,844],[844,390],[1024,768],[1366,850]]){
    const a=coverFrame(w,h),b=frameFor(w,h);
    for(const {id,chapter} of leaves){
      if(chapter)continue;
      for(const [from,to] of [[a,b],[b,a]]){
        const start=reframe(w,departure(id,w*2,h*2,{...from,x:from.x*2,y:from.y*2,size:from.size*2}));
        const p=position(id,w,h,from),q=position(id,w,h,to);
        const half=travel(id,w,h,start,to,.5);
        for(const key of ['X','Y','W','H','horizon','bottom']){
          near(start.place[key],p[key],id+'/'+key);
          near(half.place[key],(p[key]+q[key])/2,id+'/'+key);
        }
        near(half.y,(from.y+to.y)/2);
        assert.equal(travel(id,w,h,start,to,1),to);
        assert.equal(travel(id,w,h,start,{...to,tall:!to.tall},.1).tall,!to.tall);
      }
    }
  }
});
