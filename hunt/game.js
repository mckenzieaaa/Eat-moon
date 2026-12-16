import {reward} from '../dist/home.js';
import {drafts,powers,combos,active,links,fresh,reroll,pick,spec,remaining,rewinds,restore,play,rewind,advanceRun} from './run.js?v=3';
import {icon,svg} from './icons.js?v=3';
import {qr} from './qr.js';
import {read,save,unlock,sound,sfx,toggle} from '../dist/audio.js';
import {createView} from './view.js?v=3';

const $=id=>document.getElementById(id);
const panel=$('panel'),inside=$('inside'),shell=$('shell');
const key='hunt.v1',url='https://mckenzieaaa.github.io/Eat-moon/hunt/';
const parse=(key,alt)=>{try{return JSON.parse(read(key,'null'))??alt}catch{return alt}};
let run=parse(key,null),stats=parse('hunt.album.v1',{best:0,wins:0,seen:[],runs:0});
if(!Array.isArray(run?.route)||!Array.isArray(run?.log)||!Array.isArray(run?.ids)||!run.ids.every(id=>powers[id]))run=null;
let board=null;
const view=createView(contact,landed);
const number=n=>String(n).padStart(2,'0');
const saveAll=()=>{save(key,JSON.stringify(run));save('hunt.album.v1',JSON.stringify(stats))};
const mode=m=>{shell.dataset.mode=m;view.set(m,run,board)};
const buttons=(parent,actions)=>{
 for(const [name,label,fn] of actions){
  const b=document.createElement('button');b.type='button';b.className=name;b.textContent=label;
  b.onclick=()=>{unlock();fn()};parent.append(b);
 }
};
function home(){
 board=null;
 if(run&&run.screen==='lost'){run=null;saveAll()}
 $('start').textContent=run?'继续夜游 · '+run.round+(run.round>15?' · 无尽':'/15'):'挑战月王';
 $('resetHome').hidden=!run;
 $('book').textContent='能力图鉴'+(stats.seen.length?' '+stats.seen.length+'/26':'');
 mode('home');
}
function syncSound(){
 $('audio').innerHTML=svg(sound?'sound':'mute');
 $('audio').setAttribute('aria-label',sound?'关闭声音':'打开声音');
}
$('audio').onclick=()=>{toggle();syncSound();$('audio').blur()};
function begin(){
 run=fresh(crypto.getRandomValues(new Uint32Array(1))[0]);stats.runs++;
 saveAll();show();
}
$('start').onclick=()=>{unlock();sfx('ready');run?show():begin()};
function header(){
 $('bag').innerHTML=svg('bag')+'能力 <em>'+run.ids.length+'</em>';
 $('hearts').innerHTML=Array.from({length:run.lives>4?1:Math.max(3,run.lives)},(_,i)=>'<span class="'+(i>=run.lives?'spent':'')+'">'+svg('heart')+'</span>').join('');
 if(run.lives>4)$('hearts').append(' × '+run.lives);
 $('hearts').setAttribute('aria-label','剩余 '+run.lives+' 颗心');
}
function show(){
 header();
 if(run.screen==='draft')draft();
 else if(run.screen==='play'){
  board=restore(run);mode('play');hud();
  if(board.level.boss&&!run.log.length)view.say(board.level.hint);
  if(!board.level.boss&&board.level.tide&&!run.log.length)view.say('潮汐来了 · 月亮忽快忽慢');
 }else {if(run.screen==='empty')board=restore(run);result()}
}
function draft(){
 board=null;mode('draft');
 $('draftLabel').textContent='第 '+number(run.round)+' / 15 轮';
 $('draftTitle').textContent=run.round===1?'挑一份初始能力':'再选一份能力';
 $('forecast').textContent=spec(run).boss?'首领 · '+spec(run).title:(spec(run).tide?'潮汐加速 · ':'即将遇见 · ')+spec(run).name;
 const cards=$('cards');cards.replaceChildren();
 for(const id of run.offers){
  const [name,rule]=powers[id],link=links(run,id)[0];
  const b=document.createElement('button');b.className=(powers[id][3]===4?'curse ':'')+'card'+(link?' linked':'');
  b.innerHTML=icon(id)+'<span class="copy"><strong>'+name+(link?'<span class="badge">✦ '+link[2]+'</span>':'')+'</strong><small>'+rule+'</small>'+(link?'<small style="color:#93522a">'+link[3]+'</small>':'')+'</span>';
  b.onclick=()=>{
   unlock();pick(run,id);for(const k of run.ids)if(!stats.seen.includes(k))stats.seen.push(k);
   saveAll();sfx('yum',link?6:1);show();
   if(id==='offer')view.say(run.ids.slice(-2).map(k=>powers[k][0]).join(' ＋ '));else if(link&&!board.level.boss&&!board.level.tide)view.say('✦ '+link[2]+' ✦');
  };
  cards.append(b);
 }
 $('shuffle').disabled=run.rerolls===0;
 $('shuffle').textContent=run.rerolls?'↻　换一批 · 余 '+run.rerolls+' 次':'本局换牌已用完';
}
$('shuffle').onclick=()=>{sfx('ready');reroll(run);saveAll();draft()};
function hud(){
 const l=board.level;
 $('phase').textContent=(run.round>15?'∞ '+run.round:number(run.round)+' / 15')+'　'+l.name+(l.count>1?' · '+(run.phase+1)+'/'+l.count:'');
 $('rail').innerHTML=Array.from({length:run.round>15?5:15},(_,i)=>{
  const at=run.round>15?(run.round-16)%5:run.round-1;
  return '<i class="'+(i===at?'now':i<at?'done':'')+'"></i>';
 }).join('');
 $('bites').innerHTML='剩 <b>'+board.moves+'</b> 口';
 $('bites').className=board.moves<3?'warn':'';
 $('chips').innerHTML=run.ids.slice(-8).map(icon).join('');
 $('rewind').hidden=!run.log.length||rewinds(run)<=0||run.screen!=='play';
 $('rewind').textContent='↶ 回溯 '+rewinds(run);
 const growth=run.ids.includes('grow')?Math.min(5,run.log.filter(v=>v.hit).length)*(run.ids.includes('giant')?7:6):0;
 const dynamic=run.ids.includes('ray')&&run.log.length%2?'下一口 · 月光束':growth?'半径已成长 '+growth+'%':'';
 $('guide').textContent=board.specks.length?'光圈里还有碎屑':board.moves===1?'最后一口，别漏掉边角':l.regen?'再过 '+(3-run.log.filter(v=>v.phase===run.phase).length%3)+' 口再生':l.boss?l.hint:!run.log.length?'拖动瞄准，松手咬一口':dynamic||'把每个角落都吃光';
}
function contact(mark){
 const action=play(run,board,mark);
 if(!action)return;
 if(run.screen==='clear'||run.screen==='won')stats.best=Math.max(stats.best,run.stars);
 if(['clear','won'].includes(run.screen)){
  run.dust=board.level.boss?6:2;
  reward('hunt',run.dust,run.round);
 }
 if(run.screen==='won')stats.wins++;
 saveAll();hud();
 if(action.hit){
  sfx('yum',Math.min(6,run.log.length-1));
  const proc=action.fx.find(c=>['luck','magnet','chain','nova'].includes(c.kind));
  if(proc)view.say('✦ '+powers[proc.kind][0]);
  else if(action.fx.length>1)view.say('连咬 × '+action.fx.length);
 }else{view.say(action.free?'软垫接住啦 · 返还一口':'咬空啦');sfx('empty')}
 if(action.blocked)view.say('红盾挡住了这一口');
 else if(action.healed)view.say('再生 · 月光长回来了');
 else if(action.jackpot)view.say('幸运一击 × 3');
 else if(action.cost===2)view.say('赌徒 · 消耗两口');
 return action;
}
function landed(changed){
 if(run.screen!=='play'){
  sfx(['clear','won'].includes(run.screen)?'end':'lost');result();
 }else if(changed){
  show();sfx('ready');view.say(board.level.name+' · 还剩 '+board.moves+' 口');
 }
}
function previous(){
 if(view.busy())return;
 rewind(run);saveAll();sfx('ready');show();view.say('时间回溯');
}
$('rewind').onclick=previous;
function next(){advanceRun(run);saveAll();show()}
function result(){
 const state=run.screen,win=state==='won',clear=state==='clear',empty=state==='empty';
 const panel=$('result');
 let title=win?'月王被吃掉啦':clear?spec(run).name+'吃光啦':empty?'还差一点点':'今晚先回家吧';
 const sub=win||state==='lost'?'吃光 '+(win?15:run.round-1)+' 轮　·　★ '+run.stars+'　·　共 '+run.used+' 口':
 clear?'第 '+run.round+' 轮　·　剩 '+remaining(run)+' 口　·　小屋 ✦ +'+(run.dust||0):
 !restore(run).remaining?'外层吃完了，里面还有月亮':'第 '+run.round+' 轮　·　口数用完啦';
 panel.innerHTML='<div class="resultTop"><div class="eyebrow">'+(win||state==='lost'?'本局结算':'月 王 之 夜')+'</div><h2>'+title+'</h2><p>'+sub+'</p>'+
 (clear?'<div class="bigStars">'+'★'.repeat(run.earned)+'<span>'+'★'.repeat(3-run.earned)+'</span></div>':
 '<p style="margin-top:12px;color:#ffe49f">'+(empty?'♥ '.repeat(run.lives):'最佳 ★ '+stats.best+'　·　触发 '+active(run).length+' 种组合')+'</p>')+'</div><div class="actions"></div>';
 const actions=[];
 if(clear)actions.push(['primary',run.round===14?'挑战吞噬月王':drafts.includes(run.round+1)?'选择下一份能力':run.round>=15?'继续无尽挑战':'下一轮 · '+(run.round+1),next],['secondary','查看本局能力',inventory]);
 else if(win)actions.push(['primary','继续 · 无尽挑战',next],['secondary','收下星星，回家',()=>{run=null;saveAll();home()}]);
 else if(empty){
  const undo=rewinds(run)>0;
  if(undo)actions.push(['primary','↶ 撤回最后一口',previous]);
  actions.push([undo?'secondary':'primary',run.lives>1?'消耗 1 ♥ 重试':'结束本次夜游',next]);
 }else actions.push(['primary','再来一夜',begin],['secondary','回到首页',()=>{run=null;saveAll();home()}]);
 buttons(panel.querySelector('.actions'),actions);mode('result');
}
function openPanel(title){
 view.cancel();$('panelTitle').textContent=title;inside.replaceChildren();
 if(!panel.open)panel.showModal();
 inside.scrollTop=0;
}
function rows(ids,album=false){
 return ids.map(id=>'<div class="row '+(album&&!stats.seen.includes(id)?'locked':'')+'">'+icon(id)+'<div class="copy"><b>'+powers[id][0]+'</b>'+(album&&!stats.seen.includes(id)?'<em>未获得</em>':'')+'<small>'+powers[id][1]+'</small></div></div>').join('');
}
function recipes(ids){
 return ids.map(([a,b,title,rule])=>'<h4>✦ '+title+'</h4><p>'+powers[a][0]+' ＋ '+powers[b][0]+'<br>'+rule+'</p>').join('');
}
function album(){
 openPanel('能力图鉴 · '+stats.seen.length+' / 26');
 inside.innerHTML='<p>夜游 '+stats.runs+' 次　通关 '+stats.wins+' 次　最高 ★ '+stats.best+'</p>'+rows(Object.keys(powers),true)+'<h3 style="margin-top:22px">组合配方</h3>'+recipes(combos);

}
function restart(){
 openPanel('重新出发？');
 inside.innerHTML='<p>将清除本次夜游的能力与进度。图鉴、纪录和经典模式的存档都会保留。</p>';
 buttons(inside,[['gold','继续当前冒险',()=>{panel.close();show()}],['','确认放弃，重新开始',()=>{panel.close();begin()}]]);
}
function inventory(){
 if(view.busy())return;
 openPanel('本局能力 · ★ '+run.stars);
 inside.innerHTML='<p>每三轮挑战一位首领。第 15 轮后可进入无尽模式，每五轮叠加难度。每轮全部吃光得一星，每省一口多一星，最多三星。失败消耗一颗心，保留能力重试。</p>'+rows(run.ids)+recipes(active(run));
 if(spec(run).boss)inside.insertAdjacentHTML('afterbegin','<h4>'+spec(run).title+'</h4><p>'+spec(run).hint+'。'+(spec(run).guard?'黄圈预警，红圈挡住整次攻击。':'')+'</p>');
 buttons(inside,[['gold','继续夜游',()=>panel.close()],['','保存并回首页',()=>{panel.close();home()}],['','重新出发',restart]]);
}
$('bag').onclick=$('chips').onclick=inventory;
$('book').onclick=album;
$('resetHome').onclick=restart;
$('close').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel)panel.close()};
$('share').onclick=()=>{
 openPanel('分享夜游');
 inside.innerHTML='<img alt="扫码玩月下夜游" src="'+qr+'"><p style="text-align:center">扫码开玩，看看谁先吃掉月王</p><input aria-label="分享链接" readonly value="'+url+'">';
 const input=inside.querySelector('input');input.onclick=()=>input.select();
 const actions=[['gold','复制链接',async()=>{
  try{await navigator.clipboard.writeText(url);inside.querySelector('p').textContent='链接已复制'}catch{input.select();inside.querySelector('p').textContent='长按选中的链接复制'}
 }]];
 if(navigator.share)actions.push(['','分享给好友',async()=>{try{await navigator.share({title:document.title,url})}catch{}}]);
 buttons(inside,actions);
};
syncSound();home();
