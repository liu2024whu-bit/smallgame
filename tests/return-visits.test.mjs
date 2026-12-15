import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,normalizeState,reduce,serializable} from '../src/core/state.js';
import {RULES} from '../src/puzzles/index.js';
import {MAIN_IDS} from '../src/data/puzzles.js';
import {CLUES} from '../src/data/clues.js';
import {pendingVisits,visitLinks} from '../src/ui/return-visits.js';
import {journalPanel} from '../src/ui/notebook.js';
import {puzzlePanel} from '../src/ui/workbench.js';
import {WITNESSES,solvedProgress} from './solutions.mjs';

const start=()=>reduce(createState(),{type:'start'});
const play=(s,id,move)=>reduce(s,{type:'move',id,move});
const pickup=(s,id)=>reduce(s,{type:'pickup',id});
const solve=(s,id)=>WITNESSES[id].reduce((state,move)=>play(state,id,move),s);

test('only an earned item is marked, and the link survives reload only until pickup',()=>{
  let s=pickup(pickup(start(),'thread'),'bookmark');
  assert.deepEqual(pendingVisits(s),[]);
  s=solve(s,'cloud');
  s=pickup(s,'crank');
  s=solve(s,'paper');
  assert.deepEqual(pendingVisits(s,['mirror','pageB']),[{id:'cloud',scene:'window',items:['mirror']}]);
  const save=serializable(s);
  s=normalizeState({...save,solved:[...save.solved,'cloud','birthdayLock','wordlock']});
  assert.deepEqual(s.solved,['cloud','paper']);
  assert.deepEqual(pendingVisits(s).map(v=>v.id),['cloud','paper']);
  const html=journalPanel(s,'clues').html;
  assert.ok(html.indexOf(CLUES.paper[1])<html.indexOf(CLUES.cloud[1]));
  const linked=journalPanel(s,'clues',{clue:'cloud'}).html;
  assert.ok(linked.indexOf(CLUES.cloud[1])<linked.indexOf(CLUES.paper[1]));
  assert.match(puzzlePanel('calibration',{state:s}).html,/data-action="revisit" data-id="cloud"/);
  s=pickup(pickup(s,'mirror'),'transparency');
  assert.equal(visitLinks(pendingVisits(s)),'');
  for(const id of MAIN_IDS)assert.ok(CLUES[id],id);
});

test('reset is reversible, even after a second press, and undo is local to one puzzle',()=>{
  let s=start();
  const first=play(s,'calendar',{type:'set',index:0,value:2});
  s=play(first,'calendar',{type:'set',index:1,value:3});
  const reset=reduce(s,{type:'reset',id:'calendar'});
  assert.strictEqual(reduce(reset,{type:'reset',id:'calendar'}),reset);
  const other=play(reset,'melody',{type:'set-note',index:0,note:4});
  const previous=reduce(other,{type:'undo',id:'calendar'});
  assert.deepEqual(previous.progress.calendar,s.progress.calendar);
  assert.equal(previous.progress.melody.notes[0],4);
  assert.deepEqual(reduce(previous,{type:'undo',id:'calendar'}).progress.calendar,first.progress.calendar);
  assert.equal(normalizeState(serializable(previous)).history.calendar,undefined);
});

test('one hint at a time, with explicit opt-in for the solution and no spoilers on return',()=>{
  let s=start();
  for(let i=1;i<=3;i++){
    s=reduce(s,{type:'hint',id:'calendar'});
    const html=puzzlePanel('calendar',{state:s,view:{hintPage:i}}).html;
    assert.equal(html.match(/<aside class="hint-notes"[^>]*><p>.*?<\/p>/g)?.length,1);
    if(i===2)assert.match(html,/>最后一条<\/button>/);
  }
  assert.doesNotMatch(puzzlePanel('calendar',{state:s}).html,/class="hint-notes"/);
});

test('touch keypad submits the same digits or letters as the individual controls',()=>{
  for(const id of ['calendar','wordlock','birthdayLock','postbox','screen']){
    const rule=RULES[id],p=rule.create(),values=solvedProgress(id).values;
    const result=rule.move(p,{type:'enter-code',values});
    assert.ok(rule.valid(result),id);
    assert.ok(result.opened,id);
    for(const input of [[],values.slice(1),values.map(()=>-1),values.map(()=>26)])
      assert.strictEqual(rule.move(p,{type:'enter-code',values:input}),p,id);
  }
  const s=play(start(),'calendar',{type:'enter-code',values:[9,9,9,9,9,9]});
  assert.equal(s.history.calendar.length,1);
  assert.deepEqual(reduce(s,{type:'undo',id:'calendar'}).progress.calendar,RULES.calendar.create());
});
