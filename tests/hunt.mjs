import assert from 'node:assert/strict';
import {N} from '../dist/board.js';
import {fresh,pick,play,advanceRun,restore,remaining,rewind,reroll,spec} from '../hunt/run.js';
for(let seed=0;seed<200;seed++){
 const r=fresh(seed);
 for(let i=1;i<=15;i++){
  if(r.screen==='draft'){
   for(let j=0;j<2;j++){
    assert.equal(new Set(r.offers).size,3);assert(r.offers.every(Boolean));
    if(j===0&&seed%3)reroll(r);
   }
   pick(r,r.offers[seed%3]);
  }
  r.screen='clear';advanceRun(r)
 }
}
let wins=0;const scores={};
for(let seed=0;seed<24;seed++){
 const r=fresh(seed);
 for(let n=1;n<=15;n++){
  if(r.screen==='draft')pick(r,n===1?r.offers[seed%3]:'giant grow mirror twin spark chain meal ray last first streak undo heart slow mercy bank nova luck magnet fever nine offer risk feast hole bet'.split(' ').find(id=>r.offers.includes(id)));
  let b=restore(r);
  while(r.screen==='play'){
   const i=b.mask.indexOf(1),x=(i%N-288)/2,y=((i/N|0)-288)/2;
   const k=Math.max(.45,1-22/Math.max(Math.hypot(x,y),1)),was=r.phase;
   play(r,b,{x:x*k,y:y*k});
   if(was!==r.phase)b=restore(r);
  }
  if(r.screen==='empty'||n===15){scores[n]=(scores[n]||0)+1;if(r.screen==="won"){wins++;advanceRun(r);assert.equal(r.round,16);assert(spec(r).boss)};break}
  advanceRun(r)
 }
}
console.log(scores);
assert(wins>0&&wins<24);console.log(wins,'wins');
for(const id of ['feast','nine','hole','fever','bet','offer']){
 const r=fresh(4);r.offers=[id];pick(r,id);
 if(id==='offer')assert.equal(r.ids.length,3);
 if(id==='nine')assert.equal(r.lives,9);
 if(id==='hole')assert.equal(spec(r).limit,3);
 const b=restore(r);play(r,b,{x:0,y:0});assert.equal(remaining(r),b.moves);
 assert.deepEqual(b.mask,restore(r).mask);
}
const r=fresh(8);pick(r,'giant');r.round=9;r.ids.push('undo');
const b=restore(r);
for(const x of [-65,65,0])play(r,b,{x,y:0});
assert(r.log[2].heal);assert.deepEqual(restore(r).mask,b.mask);
rewind(r);assert.equal(r.log.length,2);
r.round=15;r.phase=2;r.log=[];
const king=restore(r),init=king.remaining;
play(r,king,{x:0,y:0,blocked:true});assert.equal(king.remaining,init);assert.equal(king.moves,12);
while(r.screen==='play')play(r,king,{x:0,y:0,blocked:true});
advanceRun(r);assert.equal(r.phase,0);assert.equal(r.lives,2);
for(let i=15;i<80;i++){
 r.screen=i===15?'won':'clear';advanceRun(r);
 assert(spec(r).boss);assert(spec(r).limit>0);
 if(r.round%5===0)assert.equal(spec(r).count,3);
}
console.log('Endless, curses, guard, retry and regeneration passed');
