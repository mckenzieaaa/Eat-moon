import assert from 'node:assert/strict';
import {N} from '../dist/board.js';
import {powers,combos,active,fresh,links,reroll,pick,play,plan,advanceRun,spec,remaining,rewinds,rewind,restore} from '../night/run.js';
const clone=r=>JSON.parse(JSON.stringify(r));
const origin={x:0,y:0};
const prep=(...ids)=>({...fresh(722),ids,screen:'play',offers:[]});
const turn=(r,p=origin)=>play(r,restore(r),p);
const mainSize=r=>plan(r,restore(r),origin)[0].r;
assert.equal(Object.keys(powers).length,20);
assert.equal(combos.length,9);
for(const [a,b] of combos)assert.equal(active(prep(a,b)).length,1);
for(let seed=0;seed<60;seed++){
 const r=fresh(seed);
 assert.equal(new Set(r.route).size,9);
 for(let i=0;i<8;i++){
  assert.equal(r.offers.length,3);assert.equal(new Set(r.offers).size,3);
  assert(!r.offers.some(v=>r.ids.includes(v)));
  const old=r.offers;
  if(i===1)assert(r.offers.some(id=>links(r,id).length));
  if(i===2||i===4){reroll(r);assert(!r.offers.some(a=>old.includes(a)))}
  pick(r,r.offers[seed%3]);assert.equal(r.ids.length,i+1);
  if(i<7){r.screen='clear';advanceRun(r)}
 }
}
const a=prep('mirror','twin');
assert.equal(turn(a,{x:74,y:0}).fx.length,4);
assert.equal(remaining(a),9);
assert.equal(turn(a,{x:45,y:43}).fx.length,4);
const combo=prep('spark','chain','ray');
assert.equal(turn(combo).fx.filter(c=>c.kind==='chain').length,1);
assert.equal(combo.log[0].cuts.length,10);
assert.equal(plan(combo,restore(combo),origin).filter(c=>c.kind==='ray').length,18);
const giant=prep('giant','grow');assert.equal(mainSize(giant),77);
turn(giant);assert.equal(mainSize(giant),84);
const time=prep('undo','mercy');
turn(time);turn(time);assert.equal(remaining(time),9);
assert.equal(rewinds(time),2);rewind(time);rewind(time);assert.equal(remaining(time),10);
assert.equal(rewinds(time),0);
const saver=prep('undo','luck');saver.seed=1;
const star=turn(saver);assert(star.fx.some(c=>c.kind==='luck'));
const mark=clone(saver.log);rewind(saver);turn(saver);assert.deepEqual(saver.log,mark);
assert.equal(mainSize(prep('first','last')),113);
const f=prep('streak');turn(f,{x:70,y:0});turn(f,{x:-70,y:0});assert.equal(mainSize(f),98);
assert.equal(remaining(prep('risk')),8);
assert.equal(mainSize(prep('risk')),83);
assert.equal(spec(prep('slow')).speed,spec(prep()).speed*.55);
const bag=prep('meal','bank');bag.screen='clear';advanceRun(bag);assert.equal(bag.bank,4);
const life=fresh(41);life.offers=['heart'];pick(life,'heart');assert.equal(life.lives,4);assert.equal(life.rerolls,3);
const save=prep('undo');
for(let lives=3;lives>0;lives--){
 const b=restore(save);
 while(save.screen==='play')play(save,b,origin);
 assert.equal(save.screen,'empty');
 rewind(save);assert.equal(remaining(save),1);turn(save);advanceRun(save);assert.equal(save.lives,lives-1);
}
assert.equal(save.screen,'lost');
const nova=prep('nova','luck');
for(let j=0;j<8;j++)turn(nova);
assert.equal(plan(nova,restore(nova),origin).filter(c=>c.kind==='nova').length,6);
const magnet=prep('magnet','slow');
const grab=turn(magnet,{x:0,y:-42});assert(grab.hit);
const exact=prep();
for(const [x,y] of [[-28,-81],[1,78],[79,-6],[-88,-23],[-7,-8],[56,50],[-65,52],[15,-71],[15,-71]])turn(exact,{x,y});
assert.equal(restore(exact).remaining,1);assert.equal(remaining(exact),1);
const miss=clone(exact);turn(miss);assert.equal(miss.screen,'empty');
turn(exact,{x:80,y:-67});assert.equal(exact.screen,'clear');
assert.equal(exact.earned,1);

// Play entire runs without skipping stages or granting any items.
let phases=0;
for(const first of ['mirror','giant','spark'])for(let seed=1;seed<=4;seed++){
 const r=fresh(seed);
 for(let n=1;n<=8;n++){
  assert.equal(r.round,n);assert.equal(r.screen,'draft');
  pick(r,n===1?first:r.offers.find(id=>links(r,id).length)||r.offers[0]);
  let b=restore(r);
  while(r.screen==='play'){
   const i=b.mask.indexOf(1),x=(i%N-288)/2,y=((i/N|0)-288)/2;
   const k=Math.max(.45,1-34/Math.max(Math.hypot(x,y),1)),was=r.phase;
   play(r,b,{x:x*k,y:y*k});
   const resumed=restore(clone(r));
   assert.equal(b.moves,remaining(r));assert.equal(b.moves,resumed.moves);
   if(was!==r.phase){
    assert.equal(n,8);assert.equal(b.remaining,0);assert(resumed.remaining>0);
    b=resumed;phases++;
   }else assert.deepEqual(b.mask,resumed.mask);
  }
  assert.equal(b.remaining,0);
  if(n<8){assert.equal(r.screen,'clear');advanceRun(r)}
 }
 assert.equal(r.screen,'won');assert(r.stars>=8&&r.stars<=24);
}
assert.equal(phases,12);
console.log('12 full runs, 96 rounds, both boss phases, exact clearing, combinations, save, retry and undo passed');
