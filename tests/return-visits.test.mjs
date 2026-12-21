import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,normalizeState,reduce,serializable} from '../src/core/state.js';
import {RULES} from '../src/puzzles/index.js';
import {MAIN_IDS} from '../src/data/puzzles.js';
import {CLUES} from '../src/data/clues.js';
import {GAME_DATE} from '../src/data/calendar.js';
import {calendarModel} from '../src/ui/calendar-props.js';
import {roomCameraBounds,roomSwipe} from '../src/services/room-camera.js';
import {pendingVisits,visitLinks} from '../src/ui/return-visits.js';
import {navigationPanel} from '../src/ui/navigation.js';
import {journalPanel} from '../src/ui/notebook.js';
import {puzzlePanel} from '../src/ui/workbench.js';
import {renderScreen} from '../src/ui/puzzles/screen.js';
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
  const route=navigationPanel({state:s}).html;
  assert.match(route,/data-action="revisit" data-id="paper"/);
  assert.match(route,/data-action="revisit" data-id="cloud"/);
  assert.equal((route.match(/class="room-route-stop /g)??[]).length,8);
  const html=journalPanel(s,'clues').html;
  assert.ok(html.indexOf(CLUES.paper[1])<html.indexOf(CLUES.cloud[1]));
  const linked=journalPanel(s,'clues',{clue:'cloud'}).html;
  assert.ok(linked.indexOf(CLUES.cloud[1])<linked.indexOf(CLUES.paper[1]));
  assert.match(puzzlePanel('calibration',{state:s}).html,/data-action="revisit" data-id="cloud"/);
  s=pickup(pickup(s,'mirror'),'transparency');
  assert.equal(visitLinks(pendingVisits(s)),'');
  assert.doesNotMatch(navigationPanel({state:s}).html,/data-action="revisit"/);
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

test('only earned pages can be carried into a puzzle and restored',()=>{
  let s=pickup(pickup(start(),'thread'),'bookmark');
  s=solve(s,'cloud');
  s=pickup(s,'crank');
  s=solve(s,'paper');
  const pin=(state,id)=>reduce(state,{type:'pin-clue',id});
  assert.equal(pin(s,'film').pinnedClue,null);
  assert.equal(normalizeState({...serializable(s),pinnedClue:'film'}).pinnedClue,null);
  const pinned=normalizeState(serializable(pin(s,'cloud')));
  assert.equal(pinned.pinnedClue,'cloud');
  assert.match(puzzlePanel('calendar',{state:pinned}).html,/clipped-note/);
  const swapped=pin(pinned,'paper');
  assert.equal(swapped.pinnedClue,'paper');
  assert.equal(pin(swapped,'paper').pinnedClue,null);
});

test('the current date tab uses the calendar day and all four tabs can be reached',()=>{
  const html=calendarModel(RULES.calendar.create());
  assert.ok(html.includes('<b>'+GAME_DATE.day+'</b>'));
  assert.ok(!html.includes('${GAME_DATE'));
  assert.equal(html.match(/data-calendar-note=/g).length,4);
});

test('page gestures ignore taps, diagonal and vertical pans',()=>{
  assert.equal(roomSwipe(-100,3,844),1);
  assert.equal(roomSwipe(70,8,390),-1);
  assert.equal(roomSwipe(17,0,390),0);
  assert.equal(roomSwipe(110,150,800),0);
  assert.equal(roomSwipe(-90,58,500),0);
});

test('zoom adds detail to a fitted phone painting and never reveals an edge',()=>{
  for(const [w,h] of [[615,346],[390,510],[450,250],[745,260]]){
    const p=roomCameraBounds(w,h,1672/941);
    assert.ok(p.width>Math.min(w,h*1672/941)*1.5);
    assert.ok(p.width>=w-1e-6&&p.height>=h-1e-6);
    assert.ok(Math.abs(p.width/p.height-1672/941)<1e-6);
    assert.equal(p.x,(p.width-w)/2);
    assert.equal(p.y,(p.height-h)/2);
  }
});

test('a journal notice opens the requested clue first without reordering the save',()=>{
  let state=pickup(pickup(start(),'thread'),'bookmark');
  assert.match(journalPanel(state).html,/opening-spread/);
  state=solve(pickup(solve(state,'cloud'),'crank'),'paper');
  const normal=journalPanel(state).html;
  const fromNotice=journalPanel(state,'clues',{clue:'cloud'}).html;
  const pins=html=>Array.from(html.matchAll(/data-action="pin-clue" data-id="(.*?)"/g),m=>m[1]);
  assert.doesNotMatch(normal,/opening-spread/);
  assert.deepEqual(pins(normal),['paper','cloud']);
  assert.deepEqual(pins(fromNotice),['cloud','paper']);
  assert.deepEqual(pins(journalPanel(state).html),pins(normal));
});

test('the screen has a single working surface and direct access to the lock from each picture',()=>{
  const state=start();
  const show=view=>renderScreen(state.progress.screen,{state,view});
  const whole=show({});
  assert.equal((whole.match(/data-screen-case/g)||[]).length,1);
  assert.equal((whole.match(/class="screen-portrait-look"/g)||[]).length,3);
  assert.equal((whole.match(/data-screen-leaf="/g)||[]).length,9);
  for(const screenGroup of [0,1,2]){
    const near=show({screenView:'paper',screenGroup});
    assert.ok(near.includes('data-action="screen-view" data-id="lock"'));
    assert.ok(near.includes('data-action="screen-view" data-id="whole"'));
  }
  assert.match(show({screenView:'lock'}),/data-password-lock="number"/);
});
