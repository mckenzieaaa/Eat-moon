import assert from 'node:assert/strict';
import {Board} from '../dist/board.js';
import {levelFor,poseAt} from '../dist/levels.js';
// Local-space example routes. A replay must remove every cell from the
// very same board used by the renderer, even when the target rotates.
const routes = {
  full: [[-28,-81],[1,78],[79,-6],[-88,-23],[-7,-8],[56,50],[-65,52],[48,-69]],
  heart: [[-67,-56],[-8,63],[84,-45],[-83,16],[2,-6],[25,-76],[65,32]],
  crescent: [[-29,-98],[7,88],[-88,8],[66,59],[-16,17],[-67,-45],[-61,74]],
  twins: [[-55,-43],[88,-3],[-56,51],[4,4],[-106,3],[78,-33]],
  star: [[7,-74],[32,73],[-56,54],[73,-9],[5,6],[-67,-33]],
  ring: [[-84,-20],[44,-73],[-36,-84],[3,87],[88,-12],[63,51],[-70,57]],
  paw: [[-35,-70],[35,61],[-36,54],[83,-4],[3,7],[-73,-17],[36,-69]],
  trio: [[-7,-92],[64,58],[-78,47],[-4,12],[-24,74],[78,28],[23,-62],[-54,-34]],
  cloud: [[89,27],[5,-43],[-38,39],[-35,-51],[26,34],[75,-39],[-81,17]],
  flower: [[-47,62],[0,-71],[-33,3],[20,-7],[70,-23],[-70,-25],[57,60],[17,67]],
  orbit: [[-62,-51],[54,-31],[61,-54],[68,54],[50,53],[-60,52],[-56,-58]],
  cat: [[-61,-73],[65,53],[73,-67],[-80,51],[9,-41],[78,2],[-5,83],[-76,-20],[-6,15]],
};
function shot(b,x,y){
  const pose=poseAt(b.level,b.shots*1.263,336.4);
  const pt=b.world({x,y},pose);
  assert(Math.abs(pt.x)<181);
  assert(Math.hypot(x,y)<=b.level.extent+4);
  const before=b.remaining;
  const result=b.take(b.local(pt.x,pt.y,pose));
  assert.equal(result.removed,before-b.remaining);
  assert(b.remaining>=0);
  return result;
}
for(let number=1;number<=36;number++){
  const level=levelFor(number),b=new Board(level);
  assert(b.initial>0);
  for(const [x,y] of routes[level.shape]){
    if(!b.remaining)break;
    shot(b,x,y);
  }
  assert.equal(b.status,'won',level.name);
  assert(b.moves>=2);
  assert.equal(b.mask.some(Boolean),false);
  assert.equal(b.take({x:0,y:0}),null);
  if(number<=12)console.log(number,level.shape,b.shots,'of',level.limit);
}
const fail=new Board(levelFor(1));
let hit=false;
for(let i=0;i<fail.level.limit;i++) {
  hit=shot(fail,0,0).hit;assert.equal(hit,i===0);
}
assert.equal(fail.status,'lost');
assert.equal(fail.moves,0);
assert.equal(fail.take({x:88,y:0}),null);
const finalBite=new Board(levelFor(1));
const run=routes.full;
for(let j=0;j<3;j++)shot(finalBite,...run[0]);
for(const entry of run.slice(1))shot(finalBite,...entry);
assert.equal(finalBite.status,'won');assert.equal(finalBite.moves,0);
// A single remaining cell is never discarded, in either outcome.
for(const clear of [false,true]){
  const b=new Board(levelFor(1));
  for(const [x,y] of [...routes.full.slice(0,-1),[15,-71],[15,-71]])shot(b,x,y);
  assert.equal(b.remaining,1);assert.equal(b.mask.reduce((a,v)=>a+v,0),1);
  assert.equal(b.specks.length,1);assert.equal(b.status,'playing');
  shot(b,clear?80:0,clear?-67:0);
  assert.equal(b.remaining,clear?0:1);assert.equal(b.status,clear?'won':'lost');
}
console.log('36 clears, missed shots, exact limit, and single cell cases passed');
