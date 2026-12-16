import assert from 'node:assert/strict';
globalThis.Path2D=class {};
const {cottage,decorate,reward,rooms}=await import('../dist/home.js');
const db=new Map();globalThis.localStorage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)};
assert.equal(cottage().stars,6);
assert.equal(decorate(0,1).stars,1);assert.equal(decorate(1,1),undefined);
assert.equal(decorate(0,0).stars,1);assert.equal(decorate(0,1).stars,1);
for(const id of ['hunt','night','classic','rain','fish','memo']){
 reward(id,6,5);reward(id,6,2);assert.equal(cottage().best[id],5)
}
for(let i=0;i<rooms.length;i++)assert.equal(decorate(i,2).wear[i],2);
assert.equal(cottage().stars,13);
console.log('Wallet, unlocks, best scores, equipment and free swaps passed');
