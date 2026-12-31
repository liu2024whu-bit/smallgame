import test from 'node:test';
import assert from 'node:assert/strict';
import { festivalRoute, writingRoute } from '../src/christmas/looks.js';
import { festivals, cardSeason, replyRoute } from '../src/christmas/stationery.js';
import { letterCode, readLetter } from '../src/christmas/letter-code.js';
import { replySky } from '../src/seasons/gallery/score.js';

test('old winter scene links stay on their scene and only replies start the editor',()=>{
  for(const hash of ['','#christmas','#lanterns','#fireworks','#other-newyear','#not-spring']){
    assert.equal(festivalRoute(hash),'christmas');
    assert.equal(writingRoute(hash),null);
  }
  for(const hash of ['#send-fireworks',replySky([[30,11,0,1],[74,23,9,2]])]){
    assert.equal(festivalRoute(hash),'newyear');
    assert.equal(writingRoute(hash),'sparks');
  }
  assert.equal(writingRoute('#send-fireworks-extra'),null);
  for(const [i,season] of ['christmas','newyear','spring'].entries()){
    const letter=['#write-bells','#write-newyear','#write-spring'][i];
    assert.equal(festivals[season].route,letter);
    assert.equal(festivalRoute('#'+season),season);
    assert.equal(writingRoute('#'+season),null);
    assert.equal(festivalRoute(letter),season);
    assert.equal(writingRoute(letter),'letter');
  }
});

test('all four link generations keep the original season and direct or enclosed reply',()=>{
  for(const [type,extra] of [
    ['#2',{}],['#3',{look:{trail:1}}],['#4',{layout:[1]}],
    ['#5',{layout:[1],mounts:[{pin:240,level:1}]}],
  ]){
    for(const [heading,season] of [[0,'christmas'],[3,'christmas'],[4,'newyear'],[6,'spring']]){
      for(const note of [undefined,'','小雪。']){
        const hash=letterCode({...extra,fields:{heading,recipient:'小熊',mounts:extra.mounts},note});
        assert.equal(hash.slice(0,2),type);
        const decoded=readLetter(hash);
        assert.equal(cardSeason(decoded.fields),season);
        const response=replyRoute(decoded);
        assert.equal(festivalRoute(response),season);
        assert.equal(writingRoute(response),note===undefined?'card':'letter');
        assert.equal(response,note===undefined?festivals[season].card:festivals[season].route);
      }
    }
  }
});
