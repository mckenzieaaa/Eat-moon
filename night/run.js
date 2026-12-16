import {Board,biteStamp,RES,N} from '../dist/board.js';
import {levelFor} from '../dist/levels.js';

// Name, short rule, icon, family. Seeded choices are persisted with the run.
export const powers={
 mirror:['影子猫','对面多咬一口，半径为原来的 70%','cats',0],
 giant:['大胃王','每一口的半径增加 22%','big',1],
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
 ['giant','grow','无底洞','成长翻倍，最高增加 60%'],
 ['spark','chain','连环爆破','闪电落点也会爆炸'],
 ['spark','ray','十字星','月光束同时打穿横排'],
 ['first','last','甜点时间','首尾强化同时作用在第一口和最后两口'],
 ['nova','luck','流星雨','烟花在倒数第二口也会绽放'],
 ['slow','magnet','梦游','碎屑磁铁每次多吸一块'],
 ['meal','bank','囤粮','每轮存粮上限变成四口'],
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
 const pool=[2,3,4,5,7,8,9,10,11];
 while(r.route.length<7)r.route.push(draw(r,pool));
 r.route.push(6);r.route.push(12);
 return r;
}
function deal(r,exclude=[]){
 const pool=Object.keys(powers).filter(id=>!r.ids.includes(id)&&!exclude.includes(id));
 if(r.round===1){
  const starters=pool.filter(k=>['mirror','giant','spark','twin','grow','chain','ray','risk','first','streak','last','nova'].includes(k));
  r.offers=[draw(r,starters),draw(r,starters),draw(r,starters)];return;
 }
 const paired=pool.filter(id=>links(r,id).length);
 const special=paired.length&&(r.round===2||roll(r)<.56)?draw(r,paired):null;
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
 r.ids.push(id);r.offers=[];r.screen='play';
 if(id==='heart'){r.lives++;r.rerolls++}
 if(id==='bank')r.bank=1;
}
export function spec(r){
 const boss=r.round===8,l=levelFor(r.route[r.round-1+r.phase]);
 const has=id=>r.ids.includes(id);
 const base=boss?12:l.limit-Math.floor((r.round-1)/3);
 l.limit=base+2*has('meal')+r.bank-2*has('risk');
 l.speed=(.84+r.round*.112)*(has('slow')?.55:1);
 l.phase=(r.route[1]+r.round)*.74;
 if(r.round===4||r.round===7){l.travel='loop';l.tide=true}
 if(boss){l.color=r.phase?0:3;l.name=r.phase?'月王真身':'月王光环';l.travel=r.phase?'swing':'turn'}
 else if(r.round>1)l.color=(r.route[2]+r.round)%4;
 return l;
}
export const remaining=r=>spec(r).limit-r.log.filter(v=>!v.free).length;
export const rewinds=r=>r.ids.includes('undo')?1+Number(r.ids.includes('mercy'))-r.undos:0;
const mark=(x,y,r,kind)=>({x:Math.round(x*2)/2,y:Math.round(y*2)/2,r:Math.round(r),kind});
export function plan(r,b,p){
 const has=id=>r.ids.includes(id),n=r.log.length+1,left=b.level.limit-b.shots;
 const hits=r.log.filter(v=>v.hit).length;
 let combo=0;
 for(let i=n-2;i>=0&&r.log[i].hit;i--)combo++;
 const bookends=has('first')&&has('last');
 let scale=1+.22*has('giant')+.32*has('risk');
 if(has('grow'))scale+=Math.min(hits,5)*(has('giant')?.12:.06);
 if(n===1&&has('first')||bookends&&left<=2)scale+=.45;
 if(left<=2&&has('last')||bookends&&n===1)scale+=.35;
 if(has('streak')&&combo%3===2)scale+=.55;
 const rad=Math.round(b.level.radius*scale),{x,y}=p;
 const cuts=[mark(x,y,rad,'main')];
 if(has('mirror'))cuts.push(mark(-x,-y,rad*(has('twin')?.9:.7),'mirror'));
 if(has('twin')&&(n%2||has('mirror')))for(const d of [-1,1])cuts.push(mark(-d*y,d*x,rad*(has('mirror')?.7:.52),'twin'));
 if(has('spark'))petals(cuts,x,y,rad);
 if(has('ray')&&n%2===0)for(let a=-120;a<=120;a+=30){
   cuts.push(mark(x,a,21,'ray'));
   if(has('spark'))cuts.push(mark(a,y,21,'ray'));
 }
 if(has('nova')&&left<=(has('luck')?2:1))for(let i=0;i<6;i++)cuts.push(mark(Math.cos(i*Math.PI/3)*81,Math.sin(i*Math.PI/3)*81,44,'nova'));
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
export function restore(r){
 const b=new Board(spec(r));
 for(const v of r.log){
  if(!v.free)b.shots++;
  if(v.phase===r.phase)for(const c of v.cuts)applyCut(b,c);
 }
 if(b.shots)b.findSpecks();
 return b;
}
export function play(r,b,p){
 if(r.screen!=='play'||b.status!=='playing')return;
 const oldSeed=r.seed,cuts=plan(r,b,p),before=b.remaining,fx=[];
 function strike(c){
  const hit=applyCut(b,c);
  if(hit.hit)fx.push({...c,crumbs:hit.crumbs});
 }
 cuts.forEach(strike);
 function extra(c){cuts.push(c);strike(c)}
 const has=id=>r.ids.includes(id),hit=before>b.remaining;
 if(hit&&b.remaining&&has('chain')){
  const q=seek(b,p);extra(mark(q.x,q.y,31,'chain'));
  if(has('spark')){const bloom=[];petals(bloom,q.x,q.y,31);bloom.forEach(extra)}
 }
 if(hit&&b.remaining&&has('luck')&&roll(r)<.35){
  const q=seek(b,p,roll(r));extra(mark(q.x,q.y,42,'luck'))
 }
 b.findSpecks();
 if(hit&&has('magnet'))for(let i=0;i<1+Number(has('slow'))&&b.specks.length;i++){
   const q=b.specks[0];extra(mark(q.x,q.y,25,'magnet'));b.findSpecks();
 }
 const free=!hit&&has('mercy')&&!r.log.some(v=>v.free);
 if(!free)b.shots++;
 r.used++;
 r.log.push({phase:r.phase,cuts,hit,free,oldSeed});
 if(!b.remaining&&r.round===8&&!r.phase&&b.moves>0)r.phase=1;
 else if(!b.remaining&&(r.round!==8||r.log.at(-1).phase===1)){
  const stars=Math.min(3,1+b.moves);r.stars+=stars;r.earned=stars;
  r.screen=r.round===8?'won':'clear';
 }else if(!b.moves)r.screen='empty';
 return {hit,free,fx};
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
 }else if(r.screen==='clear'){
  if(r.ids.includes('bank'))r.bank=Math.min(r.ids.includes('meal')?4:2,remaining(r));
  r.round++;r.screen='draft';deal(r);
 }else return;
 r.phase=0;r.log=[];r.undos=0;
}
