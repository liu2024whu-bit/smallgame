import test from 'node:test';
import assert from 'node:assert/strict';
import {responses} from '../src/seasons/gallery/atmosphere.js';
import {seasonal} from '../src/seasons/gallery/seasonal.js';
import {neutral} from '../src/seasons/studio/design.js';

const subjects={
  'start-spring':[[.514,.612],[.31,.68]],
  'start-summer':[[.749,.447],[.889,.731]],
  'start-autumn':[[.187,.29],[.473,.62]],
  'heavy-snow':[[.431,.839],[.835,.32]],
  labour:[[.831,.201],[.588,.421]],
  youth:[[.291,.649],[.829,.58]],
  'dragon-head':[[.424,.143],[.819,.71]],
  'little-year':[[.258,.286],[.62,.72]],
  'minor-heat':[[.291,.384],[.591,.665]],
  'white-dew':[[.47,.67],[.851,.667]],
  hello:[[.713,.428],[.348,.21]],
  goodnight:[[.88,.33],[.3,.12]],
};
function paint(path=0){
  const calls=[];
  const p={w:900,small:true,look:{...neutral,path}};
  for(const key of ['star','point','object','wave','burst'])p[key]=(...args)=>calls.push([key,...args]);
  return {p,calls};
}
function tap(id,[x,y],u=.46,path=0){
  const {p,calls}=paint(path);
  responses(p,{id},u,[{x,y,time:0,life:1}],false);
  return calls;
}
test('each new painting responds at two actual objects, respecting the sender’s chosen tap',()=>{
  for(const [id,[a,b]] of Object.entries(subjects)){
    assert.ok(seasonal(id),id);
    const rhythm=point=>[.25,.46,.73].map(u=>tap(id,point,u).map(c=>c[0]));
    assert.notDeepEqual(rhythm(a),rhythm(b),id);
    assert.deepEqual(tap(id,a,.45,1).map(c=>c[0]),['burst'],id);
    assert.deepEqual(tap(id,a,1),[],id);
    for(const point of [a,b])for(let i=0;i<40;i++){
      const commands=tap(id,point,i/40);
      assert.ok(commands.length<=16,id);
      for(const [, ...args] of commands)assert.ok(args.flat().every(Number.isFinite),id);
    }
  }
});

test('a bead falls before rings appear on the puddle or the marsh',()=>{
  for(const [id,water] of [['start-spring',.846],['white-dew',.776]]){
    const from=subjects[id][0];
    const drop=tap(id,from,.24);
    assert.ok(drop.some(([type,,x,y])=>type==='point'&&Math.abs(x-from[0])<.005&&y>from[1]&&y<water));
    assert.ok(!drop.some(([type])=>type==='wave'));
    const waves=tap(id,from,.72).filter(([type])=>type==='wave');
    assert.ok(waves.length&&waves.every(([,x,y])=>Math.abs(x-from[0])<.005&&y===water));
  }
});

test('each new action fits the print without accumulating paint calls',()=>{
  for(const id of Object.keys(subjects)){
    const scene=seasonal(id);
    for(const wind of [0,1,2])for(let step=0;step<=50;step++){
      const {p,calls}=paint(),u=step/50;
      p.look.wind=wind;
      scene.idle(p,3.8*u,u);
      scene.play(p,u);
      assert.ok(calls.length<=32,id);
      for(const [type,...args] of calls){
        const offset=type==='wave'?0:1;
        assert(args.every(Number.isFinite),id);
        assert(args.slice(offset,offset+2).every(k=>k>=0&&k<=1),id);
      }
    }
  }
});

test('the bedside glow recedes towards the moon, then comes back to its initial level',()=>{
  const lamp=u=>{
    const {p,calls}=paint();
    seasonal('goodnight').idle(p,0,u);
    return calls.find(([op,,x])=>op==='point'&&x===.879)[5];
  };
  assert(lamp(0)>.4);
  assert(lamp(.5)<.01);
  assert.equal(lamp(1),lamp(0));
});
