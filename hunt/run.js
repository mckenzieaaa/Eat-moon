import {Board,biteStamp,RES,N} from '../dist/board.js';
import {levelFor} from '../dist/levels.js';

// Name, short rule, icon, family. Seeded choices are persisted with the run.
export const powers={
 feast:['暴食','半径 +80%，每轮少 3 口','fang',4],
 nine:['九命猫','立刻获得 6 颗心，半径缩小 25%','heart',4],
 hole:['黑洞','半径翻倍，每层给 3 口，各层共用，忽略口数加减','nova',4],
 fever:['狂热','连中每口半径 +20%，最多 +80%，失手清零','up',4],
 bet:['赌徒','一半机会半径 ×3，否则额外消耗一口','star',4],
 offer:['献祭','失去 1 颗心，随机获得两项进攻能力','bolt',4],
 mirror:['影子猫','对面多咬一口，半径为原来的 60%','cats',0],
 giant:['大胃王','每一口的半径增加 10%','big',1],
 spark:['爆米花','咬痕四周额外炸开四朵小花','burst',2],
 twin:['双子星','奇数口时，两侧各多一只小猫','pair',0],
 grow:['越吃越胖','每咬中一次，半径增加 6%，最多 30%','up',1],
 chain:['闪电尾巴','咬中后，闪电追击最近的残块','bolt',2],
 ray:['月光束','偶数口沿月面纵向打穿一列','ray',2],
 first:['开胃菜','每轮第一口的半径增加 45%','sun',1],
 last:['压轴甜点','最后两口的半径增加 35%','pie',1],
 meal:['鱼干罐头','每轮多两口','fish',3],
 undo:['倒带怀表','每轮可撤回一口，最后一口也能救回','clock',3],
 slow:['晚安曲','月亮的移动与旋转减慢 45%','note',0],
 magnet:['碎屑磁铁','咬中后，额外吞一口带光圈的小碎屑','magnet',0],
 streak:['三连击','连击时，每第三口半径增加 55%','tri',1],
 mercy:['猫咪软垫','每轮第一次咬空返还一口','paw',3],
 risk:['暴食契约','每轮少两口，换取半径增加 32%','fang',1],
 nova:['终夜烟花','最后一口沿月亮外围同时炸开六颗星','nova',2],
 luck:['许愿星','咬中时有 35% 概率召来流星补咬一口','star',2],
 bank:['小口袋','本轮多一口，此后可存下上轮余量，最多两口','bag',3],
 heart:['九命铃铛','立刻多一颗心和一次换牌机会','heart',3]
};
export const combos=[
 ['mirror','twin','四重影','双子星每口都出现，分身变大'],
 ['giant','grow','无底洞','成长加速，最高增加 35%'],
 ['spark','chain','连环爆破','闪电落点也会爆炸'],
 ['spark','ray','十字星','月光束同时打穿横排'],
 ['first','last','甜点时间','首尾强化同时作用在第一口和最后两口'],
 ['nova','luck','流星雨','烟花在倒数第二口也会绽放'],
 ['slow','magnet','梦游','碎屑磁铁每次多吸一块'],
 ['meal','bank','囤粮','每轮存粮上限变成三口'],
 ['mercy','undo','时光爪','每轮再多一次撤回']
];
export const active=r=>combos.filter(([a,b])=>r.ids.includes(a)&&r.ids.includes(b));
export const links=(r,id)=>combos.filter(([a,b])=>id===a?r.ids.includes(b):id===b&&r.ids.includes(a));
function roll(r){
 r.seed=(Math.imul(r.seed,1664525)+1013904223)>>>0;
 return r.seed/4294967296;
}
function draw(r,pool){return pool.splice(Math.floor(roll(r)*pool.length),1)[0]}
export function fresh(seed){
 const r={seed,round:1,lives:3,phase:0,stars:0,used:0,ids:[],offers:['mirror','giant','spark'],rerolls:2,bank:0,log:[],undos:0,screen:'draft',route:[1]};
 const pool=[2,3,5,7,8,9,10,11,12];
 for(let i=2;i<=15;i++)r.route.push(({3:1,6:6,9:1,12:4,15:6})[i]||draw(r,pool));
 return r;
}
export const drafts=[1,2,4,6,8,10,12,14];
const attacks=['mirror','giant','spark','twin','grow','chain','ray','first','streak','last','nova'];
function deal(r,exclude=[]){
 const pool=Object.keys(powers).filter(id=>!r.ids.includes(id)&&!exclude.includes(id)&&
   (powers[id][3]!==4||r.round>=4&&
   (id!=='offer'||r.lives>1&&attacks.filter(k=>!r.ids.includes(k)).length>=2)&&
   !(id==='hole'&&r.ids.some(k=>['risk','feast','meal','bank','bet'].includes(k)))&&
   !(id==='feast'&&r.ids.includes('risk')))&&
   !(r.ids.includes('hole')&&['risk','feast','meal','bank','bet'].includes(id))&&
   !(r.ids.includes('feast')&&id==='risk'));
 if(r.round===1){
  const starters=pool.filter(k=>['mirror','giant','spark','twin','grow','chain','ray','risk','first','streak','last','nova'].includes(k));
  r.offers=[draw(r,starters),draw(r,starters),draw(r,starters)];return;
 }
 const paired=pool.filter(id=>links(r,id).length);
 const special=paired.length&&(r.round===2||roll(r)<.25)?draw(r,paired):null;
 if(special)pool.splice(pool.indexOf(special),1);
 r.offers=[draw(r,pool),draw(r,pool),special||draw(r,pool)];
 if(roll(r)<.5)r.offers.reverse();
}
export function reroll(r){
 if(r.screen!=='draft'||!r.rerolls)return;
 r.rerolls--;deal(r,r.offers);
}
export function pick(r,id){
 if(r.screen!=='draft'||!r.offers.includes(id))return;
 r.ids.push(id);
 if(id==='nine')r.lives+=6;
 if(id==='offer'){
  r.lives--;const pool=attacks.filter(k=>!r.ids.includes(k));
  r.ids.push(draw(r,pool),draw(r,pool));
 }
 r.offers=[];r.screen='play';
 if(id==='heart'){r.lives++;r.rerolls++}
 if(id==='bank')r.bank=1;
}
const bosses={
 3:['害羞月亮',[1],'星光暗下时，月亮会隐身'],
 6:['冰糖月亮',[6,5],'先破冰环，再吃月心 · 共用口数'],
 9:['再生月亮',[1],'每三口会长回一块'],
 12:['双生月亮',[4],'两颗月亮独立移动，共用口数'],
 15:['吞噬月王',[6,4,12],'冰环、双生、真身 · 共用口数']
};
export function spec(r){
 const n=r.round,d=Math.max(0,n-15),tier=Math.floor(d/5);
 const boss=bosses[n]||(d&&bosses[r.route[n-1]]),phase=r.phase;
 const l=levelFor(boss?boss[1][phase]:r.route[n-1]);
 const has=id=>r.ids.includes(id);
 const count=boss?boss[1].length:1;
 const base=({3:9,6:14,9:7,12:6,15:13})[n]??(d?([0,7,12,15][count]-Math.min(2,tier)):l.limit-Math.floor(n/6));
 l.limit=has('hole')?3*count:Math.max(3,base+2*has('meal')+r.bank-2*has('risk')-3*has('feast'));
 l.speed=(.89+n*.095+Math.min(1,tier*.2))*(has('slow')?.55:1);
 l.speed=Math.min(l.speed,has('slow')?2.1:3.8);
 l.phase=(r.route[1]+n)*.74;
 l.radius=Math.round(l.radius*(n<3?1:n<6?.92:n<9?.89:n<12?.81:.75)/Math.min(1.38,1+d*.018));
 l.color=(r.route[2]+n)%4;
 l.tide=[5,8,11,14].includes(n)||tier>=1;
 if(l.tide)l.travel='loop';
 l.count=count;l.boss=!!boss;
 if(boss){
  l.title=boss[0];l.hint=boss[2];
  l.ice=count>1&&!phase;
  l.dual=l.shape==='twins';
  l.fade=boss===bosses[3]||d&&tier>=2;
  l.regen=boss===bosses[9]||count===3&&phase===2||d&&tier>=3;
  l.guard=count===3&&phase===2||d&&tier>=4;
  l.name=l.ice?'冰晶外壳':l.dual?'双生月亮':count===3?'月王真身':boss[0];
  l.travel=l.dual?'drift':'turn';
  if(l.ice)l.color=2;
  if(l.dual){
   const balls=[[-68,0,62],[68,0,62]];
   l.geometry={balls,solid:balls.map(([x,y,r])=>Array.from({length:160},(_,i)=>[x+r*Math.cos(i*Math.PI/80),y+r*Math.sin(i*Math.PI/80)]))};
   l.extent=130;
  }
 }
 return l;
}
export const remaining=r=>spec(r).limit-r.log.reduce((s,v)=>s+v.cost,0);
export const rewinds=r=>r.ids.includes('undo')?1+Number(r.ids.includes('mercy'))-r.undos:0;
const mark=(x,y,r,kind)=>({x:Math.round(x*2)/2,y:Math.round(y*2)/2,r:Math.round(r),kind});
export function plan(r,b,p){
 const has=id=>r.ids.includes(id),n=r.log.length+1,left=b.level.limit-b.shots;
 const hits=r.log.filter(v=>v.hit).length;
 let combo=0;
 for(let i=n-2;i>=0&&r.log[i].hit;i--)combo++;
 const bookends=has('first')&&has('last');
 let scale=1+.10*has('giant')+.32*has('risk');
 if(has('grow'))scale+=Math.min(hits,5)*(has('giant')?.07:.06);
 if(n===1&&has('first')||bookends&&left<=2)scale+=.45;
 if(left<=2&&has('last')||bookends&&n===1)scale+=.35;
 if(has('streak')&&combo%3===2)scale+=.55;
 if(has('fever'))scale+=.2*Math.min(combo,4);
 if(scale>1.45)scale=1.45+(scale-1.45)*.6;
 scale=(scale+.8*has('feast'))*(has('nine')?.75:1)*(has('hole')?2:1);
 const rad=Math.round(b.level.radius*scale*(p.jackpot?3:1)),{x,y}=p;
 const cuts=[mark(x,y,rad,'main')];
 if(has('mirror'))cuts.push(mark(-x,-y,rad*(has('twin')?.75:.6),'mirror'));
 if(has('twin')&&(n%2||has('mirror')))for(const d of [-1,1])cuts.push(mark(-d*y,d*x,rad*(has('mirror')?.58:.46),'twin'));
 if(has('spark'))petals(cuts,x,y,rad);
 if(has('ray')&&n%2===0)for(let a=-120;a<=120;a+=30){
   cuts.push(mark(x,a,15,'ray'));
   if(has('spark'))cuts.push(mark(a,y,15,'ray'));
 }
 if(has('nova')&&left<=(has('luck')?2:1))for(let i=0;i<6;i++)cuts.push(mark(Math.cos(i*Math.PI/3)*81,Math.sin(i*Math.PI/3)*81,29,'nova'));
 return cuts;
}
function petals(cuts,x,y,rad){
 for(let i=0;i<4;i++)cuts.push(mark(x+Math.cos(i*Math.PI/2)*rad,y+Math.sin(i*Math.PI/2)*rad,rad*.43,'spark'));
}
function seek(b,p,random){
 let best=Infinity,index=-1,skip=Math.floor(random*b.remaining);
 for(let i=0;i<b.mask.length;i++)if(b.mask[i]){
   if(random!==undefined){if(skip--===0){index=i;break}continue}
   const dist=((i%N+.5-N/2)/RES-p.x)**2+(((i/N|0)+.5-N/2)/RES-p.y)**2;
   if(dist<best){best=dist;index=i}
 }
 return {x:(index%N+.5-N/2)/RES,y:((index/N|0)+.5-N/2)/RES};
}
function applyCut(b,c){
 const stamp=biteStamp(c.r),res=b.cut(c,stamp);
 if(res.hit)b.marks.at(-1).stamp=stamp;
 else b.marks.pop();
 return res;
}
// Regrow only original edible cells in a small disk around the first successful bite.
function heal(b,p){
 const original=new Board(b.level).mask;
 let added=0;
 for(let i=0;i<original.length;i++)if(original[i]&&!b.mask[i]){
  const dx=(i%N+.5-N/2)/RES-p.x,dy=((i/N|0)+.5-N/2)/RES-p.y;
  if(dx*dx+dy*dy<=26*26){b.mask[i]=1;added++}
 }
 b.remaining+=added;
 return added;
}
export function restore(r){
 const b=new Board(spec(r));
 for(const v of r.log){
  b.shots+=v.cost;
  if(v.phase===r.phase){for(const c of v.cuts)applyCut(b,c);if(v.heal)heal(b,v.heal)}
 }
 if(b.shots)b.findSpecks();
 return b;
}
export function play(r,b,p){
 if(r.screen!=='play'||b.status!=='playing')return;
 const oldSeed=r.seed,bet=r.ids.includes('bet'),jackpot=bet&&roll(r)<.5;
 const cuts=p.blocked?[]:plan(r,b,{...p,jackpot}),before=b.remaining,fx=[];
 function strike(c){
  const hit=applyCut(b,c);
  if(hit.hit)fx.push({...c,crumbs:hit.crumbs});
 }
 cuts.forEach(strike);
 function extra(c){cuts.push(c);strike(c)}
 const has=id=>r.ids.includes(id),hit=before>b.remaining;
 if(hit&&b.remaining&&has('chain')){
  const q=seek(b,p);extra(mark(q.x,q.y,23,'chain'));
  if(has('spark')){const bloom=[];petals(bloom,q.x,q.y,23);bloom.forEach(extra)}
 }
 if(hit&&b.remaining&&has('luck')&&roll(r)<.35){
  const q=seek(b,p,roll(r));extra(mark(q.x,q.y,42,'luck'))
 }
 b.findSpecks();
 if(hit&&has('magnet'))for(let i=0;i<1+Number(has('slow'))&&b.specks.length;i++){
   const q=b.specks[0];extra(mark(q.x,q.y,25,'magnet'));b.findSpecks();
 }
 const free=!hit&&has('mercy')&&!r.log.some(v=>v.free);
 const cost=free?0:Math.min(b.moves,bet&&!jackpot?2:1);
 b.shots+=cost;r.used++;
 const entry={phase:r.phase,cuts,hit,free,oldSeed,cost};
 r.log.push(entry);
 let healed=false;
 if(b.level.regen&&b.remaining&&r.log.filter(v=>v.phase===r.phase).length%3===0){
  const seed=r.log.findLast(v=>v.phase===r.phase&&v.hit);
  if(seed){
   entry.heal=seed.cuts[0];healed=heal(b,entry.heal)>0;b.findSpecks();
  }
 }
 const final=r.phase+1===b.level.count;
 if(!b.remaining&&!final&&b.moves>0)r.phase++;
 else if(!b.remaining&&final){
  const stars=Math.min(3,1+b.moves);r.stars+=stars;r.earned=stars;
  r.screen=r.round===15?'won':'clear';
 }else if(!b.moves)r.screen='empty';
 return {hit,free,fx,healed,jackpot,cost,blocked:p.blocked};
}
export function rewind(r){
 if(!['play','empty'].includes(r.screen)||!r.log.length||rewinds(r)<=0)return;
 const v=r.log.pop();r.seed=v.oldSeed;r.phase=v.phase;r.undos++;r.used--;r.screen='play';
}
export function advanceRun(r){
 if(r.screen==='empty'){
  r.lives--;
  if(r.lives===0){r.screen='lost';return}
  r.screen='play';
 }else if(r.screen==='clear'||r.screen==='won'){
  if(r.ids.includes('bank'))r.bank=Math.min(r.ids.includes('meal')?3:2,remaining(r));
  r.round++;
  if(r.round>15){
   const pool=[3,6,9,12,15].filter(k=>k!==r.route.at(-1));
   r.route.push(r.round%5===0?15:draw(r,pool.filter(k=>k!==15)));
  }
  r.screen=drafts.includes(r.round)?'draft':'play';
  if(r.screen==='draft')deal(r);
 }else return;
 r.phase=0;r.log=[];r.undos=0;
}
