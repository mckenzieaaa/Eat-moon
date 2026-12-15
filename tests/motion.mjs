// Exercise the real input and animation handlers with a deterministic clock.
// Rendering, sound and browser UI have no side effects in this test.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {Board} from '../dist/board.js';
import {levelFor,poseAt} from '../dist/levels.js';
const script=readFileSync(new URL('../dist/game.js',import.meta.url),'utf8')
  .replace(/^import .*$/gm,'');
const noop=()=>{};
const init=number=>{
  const nodes={};
  const element=id=>nodes[id]??={
    addEventListener(type,fn){this[type]=fn},
    classList:{toggle:noop},style:{setProperty:noop},dataset:{},
    getContext(){return {canvas:{},setTransform:noop}},
    setAttribute:noop,focus:noop,setPointerCapture:noop,hasPointerCapture:()=>false,
    getBoundingClientRect:()=>({left:0,top:0,width:390}),
    clientWidth:390,clientHeight:844
  };
  const scope={
    Board,levelFor,poseAt,loadProgress:()=>({current:number,marks:[]}),
    document:{getElementById:element,addEventListener:noop},window:{addEventListener:noop},
    matchMedia:()=>({matches:false}),getComputedStyle:()=>({}),devicePixelRatio:1,RADIUS:105,
    setupShare:noop,setupPicker:noop,checkpoint:noop,grain:noop,changeFlavor:noop,
    sky:noop,bakeMoon:noop,sound:false,sfx:noop,unlock:noop,requestAnimationFrame:noop,
    clamp:(x,min=0,max=1)=>Math.max(min,Math.min(max,x)),rand:a=>a,tones:[],TAU:2*Math.PI
  };
  const api=runInNewContext('render=()=>{};\n'+script+'\n;({moon,moonPose,loop,get:()=>({aim,flight,queued,motion})})',scope);
  let now=1;
  api.loop(now);
  api.tick=n=>{for(let i=0;i<n;i++)api.loop(now+=20)};
  api.press=(type,p)=>nodes.game[type]({button:0,pointerId:1,clientX:p.x+195,clientY:p.y,preventDefault:noop});
  api.pause=value=>{element('sharePanel').open=value};
  return api;
};
const close=(a,b)=>assert(Math.hypot(a.x-b.x,a.y-b.y)<1e-7);
for(const n of [1,2,3,6,12,25,60]){
  const api=init(n),board=api.moon,center=api.moonPose();
  api.tick(25);
  assert.notDeepEqual(api.moonPose(),center);
  api.press('pointerdown',center);
  const down=api.moonPose();
  api.tick(43);
  assert.notDeepEqual(api.moonPose(),down);
  close(api.get().aim,center);
  const expected=new Board(board.level);
  function releaseAt(mark,first){
    const p=board.world(mark,api.moonPose());
    api.press(first?'pointermove':'pointerdown',p);
    close(api.get().aim,p);
    api.press('pointerup',p);
    expected.take(mark);
  }
  function tracking(key,ticks){
    for(let i=0;i<ticks;i++){
      const old=api.moonPose();
      api.tick(1);
      assert.notDeepEqual(api.moonPose(),old);
      const shot=api.get()[key];
      close(shot,board.world(shot.mark,api.moonPose()));
    }
  }
  releaseAt({x:-52,y:29},true);
  tracking('flight',13);
  api.pause(true);
  const frozen=api.moonPose();
  api.tick(29);
  assert.deepEqual(api.moonPose(),frozen);
  api.pause(false);
  tracking('flight',8);
  assert.deepEqual(board.mask,expected.mask);
  releaseAt({x:55,y:-38},false);
  tracking('queued',23);
  api.tick(2);
  tracking('flight',21);
  assert.deepEqual(board.mask,expected.mask);
  assert.equal(board.shots,2);
  assert.equal(board.moves,board.level.limit-2);
}
console.log('Continuous motion, pause/resume, aiming, moving bites and queued jumps passed');
