import test from 'node:test';
import assert from 'node:assert/strict';
import {sunrise} from '../src/seasons/sky/morning.js';
import {compression,bounces,reedTip,scoop,steamAt,helpYourself,bloom,lanternFlight,plumBud,twigWind,stemLean} from '../src/seasons/sky/movement.js';
import {readable} from '../src/seasons/sky/footlights.js';
import {pieces} from '../src/seasons/sky/marionette.js';
import {sculpture} from '../src/seasons/sky/subjects.js';

test('Rice and reeds pivot at their roots and the dewdrop sits at the leaf tip',()=>{
  for(const id of ['white-dew','start-autumn']){
    for(const [clock,age,open] of [[0,-1,0],[3,.16,.1],[5,1.4,1],[8,3.9,0]]){
      pieces(id,clock,age,open).forEach(({x,y,angle,flip,root:[u,v],height,width},j)=>{
        const cos=Math.cos(angle),sin=Math.sin(angle),side=flip?-1:1;
        assert.ok(Math.abs(x+side*(u*cos-v*sin)-side*(j<2?.008:.034))<1e-6);
        assert.ok(Math.abs(y+v*cos+u*sin-.254)<1e-6);
        if(id==='white-dew'&&j===1){
          const [tx,ty]=reedTip(clock,age,open);
          const dx=width*((329-36)/387-.5),dy=height*((667-418)/396-.5);
          assert.ok(Math.hypot(tx-(x+dx*cos-dy*sin),ty-(y+dx*sin+dy*cos))<.002);
        }
      });
    }
  }
});
test('The spoon settles, lifts the tangyuan and comes back to the bowl',()=>{
  assert.ok(scoop(.29).y>0&&scoop(1.6).y<-.1);
  assert.deepEqual(pieces('winter-solstice',0,4,0),pieces('winter-solstice',0,-1,0));
});
test('Each rebound lands on the same floor and the ball regains its shape',()=>{
  for(const [i,t] of bounces.entries()){
    const [ball]=pieces('youth',3.8,t,1);
    assert.ok(Math.abs(ball.y+.307*(1-ball.press)-.307)<1e-6);
    if(i>0)assert.ok(ball.press>0&&ball.press<.06);
    assert.equal(compression(t+.12),0);
  }
});
test('The traveller sails towards the horizon while the May Day boat stays close',()=>{
  for(const id of ['journey','labour']){
    const [before]=pieces(id,5,-1,0),[after]=pieces(id,5,2.19,1);
    assert.ok(after.x>before.x);
    if(id==='labour')assert.equal(after.width,before.width);
    else{
      assert.ok(after.width<before.width);
      assert.ok(after.y+after.height/2<before.y+before.height/2);
    }
    assert.deepEqual(pieces(id,5,4,0),[before]);
  }
});
test('The sapling pivots at the pot and the seven blossoms stay on their own twigs',()=>{
  for(const [time,age,open] of [[0,-1,0],[4,.7,.6],[5,1.5,1],[9,4,0]]){
    const [{root:[dx,dy],x,y,angle}]=pieces('arbor',time,age,open);
    assert.ok(Math.abs(x+dx*Math.cos(angle)-dy*Math.sin(angle))<1e-5);
    assert.ok(Math.abs(y+dy*Math.cos(angle)+dx*Math.sin(angle)-.262)<1e-5);
    const flowers=pieces('start-spring',time,age,open);
    assert.equal(flowers.length,7);
    flowers.forEach((p,i)=>{
      const [x,y,z]=plumBud(i);
      assert.deepEqual([p.x,p.y,p.z],[x+stemLean(y,twigWind(time,open)),y,z]);
    });
  }
});

test('The five lanterns take off separately and leave room for the one in the middle',()=>{
  for(let t=0;t<=3.8;t+=1/30){
    const visible=Array.from({length:5},(_,j)=>lanternFlight(j,t)).filter(Boolean);
    for(const a of visible){
      assert.ok(a.y>0&&a.y<1&&Math.abs(a.x-.5)>.27);
      for(const b of visible)if(a!==b)assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>(a.size+b.size)/1200);
    }
  }
  for(let i=0;i<7;i++){
    assert.equal(bloom(-1,i),0);
    assert.equal(bloom(2,i),1);
    assert.equal(bloom(3.9,i),0);
  }
});

test('Market lanterns recede under the reading area and keep their glow at the edges',()=>{
  assert.ok(readable(.25,.571)<.09);
  for(const [x,y] of [[.08,.4],[.25,.845],[.714,.53]])assert.ok(readable(x,y)>.99);
});

test('The first dumpling rests on the plate, dips, lifts, then returns without drifting',()=>{
  const start=helpYourself(-1);
  assert.ok(helpYourself(.21).y>start.y);
  const lifted=helpYourself(1.6);
  assert.ok(lifted.y<-.16&&lifted.x<0&&lifted.z>0);
  for(const key in start)assert.ok(Math.abs(helpYourself(3.72)[key]-start[key])<1e-12);
});

test('Laba breath bends rising steam with the selected wind, then dissipates',()=>{
  const grains=sculpture('laba').filter(p=>p.part===7);
  assert.deepEqual([...new Set(grains.map(p=>p.lane))],[-1,0,1]);
  for(const p of grains){
    const still={},a={},b={},late={};
    const intensity=steamAt(still,p,4,-1,1);
    assert.ok(steamAt(a,p,4,1.14,-1)<=intensity);
    steamAt(b,p,4,1.14,1);
    assert.ok(a.x<=still.x&&still.x<=b.x&&a.y===b.y);
    assert.equal(steamAt(late,p,4,3.6,1),intensity);
    assert.deepEqual(still,late);
  }
});

test('New Year sun rises from its own horizon and the daylight lingers after the crest',()=>{
  for(const bank of [.04,.11,.18]){
    const start=sunrise(0,-1,bank),morning=sunrise(4,-1,bank);
    assert.ok(start.y>bank&&start.light===0);
    assert.ok(morning.y+.097<bank);
    const high=sunrise(6,1.85,bank),after=sunrise(7,2.6,bank);
    assert.ok(high.y<morning.y-.08);
    assert.ok(after.y>high.y&&after.light>high.light);
    assert.deepEqual(sunrise(10,4.5,bank),morning);
  }
});
