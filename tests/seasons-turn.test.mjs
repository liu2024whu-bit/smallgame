import test from 'node:test';
import assert from 'node:assert/strict';
import {filmBearing,turntable,frontAngle,stroke,camera,stepTurn} from '../src/seasons/sky/turn.js';
import {filmTurn,fullTurn,rotation,syncTurn} from '../src/christmas/turn-control.js';
import {haloPoint,sidelight} from '../src/christmas/lustre.js';

const {PI,abs}=Math;
const close=(x,y)=>assert.ok(abs(x-y)<1e-8,`${x} should equal ${y}`);
const live={motion:'live',design:{speed:1}};

test('Drags cross the back seam repeatedly and release with the same coast in either direction',()=>{
  for(const sign of [-1,1]){
    const dial=turntable();
    dial.frame(live,0,0,false);
    dial.grab(2);
    dial.drag(sign*5*PI,2.3);
    close(dial.frame(live,3,3,false),sign*5*PI);
    const speed=stroke(0,sign*.15,30);
    assert.ok(speed*sign>0&&abs(speed)<=4);
    dial.release(3,speed);
    const end=sign*5*PI+speed/3.4;
    close(dial.frame(live,23,23,false),end);
    close(dial.frame(live,63,63,false),end);
    dial.step(63,0);
    assert.ok(abs(dial.event.arc)<=PI);
    close(frontAngle(dial.frame(live,64,64,false)),0);
  }
});

test('Quick steps add up to a full revolution. Paused steps have no intermediate frames',()=>{
  let p;
  for(let i=0;i<16;i++)p=stepTurn(p,.04*i,1);
  close(camera(p,1),2*PI);
  p=stepTurn(p,1,-1,true);
  close(camera(p,1),2*PI-PI/8);
  close(camera(p,19),camera(p,1));
  close(camera(stepTurn(p,20,0,true),20),2*PI);
});

test('Guided turn can be grabbed part way through and a second turn finishes face on',()=>{
  const dial=turntable(),still={...live,design:{speed:0}};
  dial.frame(still,0,0,false);
  dial.revolve(0);
  const at=fullTurn*.4,start=dial.frame(still,at,at,false);
  assert.ok(start>0&&start<2*PI);
  close(dial.grab(at),start);
  close(dial.frame(still,10,10,false),start);
  dial.release(10);
  dial.revolve(10);
  close(dial.frame(still,10+fullTurn,20,false),2*PI);
  close(dial.frame(still,120,120,false),2*PI);
});

test('Reading, editing and reduced motion leave a resting mount undisturbed',()=>{
  for(const motion of ['ink','live']){
    const card={...live,motion},dial=turntable();
    for(let t=0;t<30;t++)close(dial.frame(card,t,t,false,true),0);
    for(let t=30;t<60;t++)close(dial.frame(card,t,t,true),0);
    for(let t=60;t<80;t++)dial.frame(card,t,t,false);
    if(motion==='live')assert.ok(dial.event.auto);
    else close(dial.grab(80),rotation[1]*20);
    const frozen=dial.grab(80);
    close(dial.frame(card,81,81,false),frozen);
  }
});

test('The lamp and clock keep halo and motes on their own pivot over a whole revolution',()=>{
  for(const spring of [true,false])for(let sky=0;sky<6;sky++){
    for(const sample of [a=>haloPoint({},7,2.5,spring,1,3,a,1,.2),a=>sidelight({},7,spring,sky,1,3,a,.2)]){
      const start=sample(.3),quarter=sample(.3+PI/2),finish=sample(.3+2*PI);
      assert.ok(Math.hypot(start.x-quarter.x,start.y-quarter.y)>.05);
      for(const key of ['x','y','light'])close(start[key],finish[key]);
    }
  }
});
test('The turn action is distinct from returning to the front or stepping with motion off',()=>{
  const button={hidden:true,dataset:{}};
  for(const [a,active,quiet,label] of [[0,false,false,'转一圈'],[0,true,false,'回正'],[PI,false,false,'回正'],[2*PI,false,false,'转一圈'],[PI,false,true,'转一格']]){
    syncTurn(button,a,active,quiet);
    button.hidden=true;
    syncTurn(button,a,active,quiet);
    assert.equal(button.textContent,label);
    assert.equal(button.hidden,false);
  }
});

test('A small watercolour grows in the round then lands precisely on its mark',async()=>{
  const {subjectFrame}=await import('../src/seasons/sky/daylight.js');
  const full={x:300,y:440,size:390,tall:true};
  for(const id of ['ordinary','national','autumn','graduation']){
    const face=subjectFrame({id},full);
    const side=subjectFrame({id},full,PI/2);
    assert.ok(side.size>face.size&&side.size<=full.size);
    close(side.x,full.x);close(side.y,full.y);
    assert.deepEqual(subjectFrame({id},full,-2*PI),face);
  }
});

test('A fast movie completes one turn with the same bearings in preview, export and the intro',()=>{
  for(const [lead,seconds] of [[2.93,fullTurn],[.36,fullTurn],[1.54,3.76],[1.9,fullTurn]]){
    const fast={motion:'live',design:{speed:2}};
    for(const f of [0,.23,.5,.8,1,2]){
      const t=lead+seconds*f;
      close(filmBearing(fast,t,lead,seconds),filmTurn(t,lead,seconds));
    }
    close(filmBearing(fast,0,lead,seconds),0);
    close(filmBearing(fast,lead+.5*seconds,lead,seconds),PI);
    close(filmBearing(fast,lead+seconds,lead,seconds),2*PI);
    for(const motion of ['soft','still'])close(filmBearing({...fast,motion},4,lead,seconds),0);
    close(filmBearing({...fast,design:{speed:0}},5,lead,seconds),0);
  }
});
