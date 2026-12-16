import {cottage,rooms,decorate,reward} from '../dist/home.js';
import {sound,toggle,sfx,unlock,read} from '../dist/audio.js';
import {kitten} from '../dist/kitten.js';
import {TAU,disc,oval,glow,star,clamp,rand,linear} from '../dist/art.js';
import {room,box,sky} from './room.js';
const $=s=>document.querySelector(s),canvas=$('canvas'),g=canvas.getContext('2d'),modal=$('dialog'),body=$('#body');
g.scale(2,2);
const games=[
 ['hunt','月王之夜','十五关肉鸽 · 五位首领','♛','../hunt/'],
 ['rain','接住流星','左右拖动小猫接金星，避开红刺','✦'],
 ['fish','月光钓鱼','光标进入绿色区域时点一下','≈'],
 ['memo','星座回声','记住亮起的顺序，再依次点亮','✧'],
 ['night','轻松夜游','八轮冒险 · 能力组合','☾','../night/'],
 ['classic','经典吃月亮','用有限的口数吃光月亮','◐','../']
];
let h=cottage(),preview,game,t=0,pet=0,last=0;
function wallet(){h=cottage();$('#wallet').textContent='✦ '+h.stars;$('#audio').textContent=sound?'♫':'×♫'}
wallet();window.onpageshow=wallet;window.onstorage=wallet;
document.addEventListener('pointerdown',unlock,true);
$('#audio').onclick=()=>{toggle();wallet()};
function open(title){
 $('#title').textContent=title;body.replaceChildren();
 if(!modal.open)modal.showModal();
 modal.scrollTop=0
}
function close(){modal.close();preview=null}
$('#close').onclick=close;
modal.oncancel=e=>{e.preventDefault();close()};
function btn(label,fn,cls='',parent=body){
 const b=document.createElement('button');b.className=cls;b.innerHTML=label;b.onclick=fn;parent.append(b);return b
}
function tile(icon,name,desc,tag,fn){
 return btn('<i>'+icon+'</i><b>'+name+'<span>'+desc+'</span></b><em>'+tag+'</em>',fn,'tile')
}
function home(){
 close();game=null;wallet();$('#hud').hidden=true;$('#intro').hidden=$('footer').hidden=false;$('#toast').textContent='';$('#menu').textContent='换游戏'
}
function menu(){
 if(preview)home();
 open('今晚玩什么？');
 for(const [id,title,hint,symbol,url] of games){
  const saved=url&&id!=='classic'?JSON.parse(read(id+'.v1','null')):null;
  const best=h.best[id];
  tile(symbol,title,hint,saved&&!['won','lost'].includes(saved.screen)?'续 '+saved.round:best?'最高 '+best:'›',()=>{
   if(url)location.assign(url);
   else if(game?.id===id&&!game.over)close();
   else instructions(id)
  })
 }
 btn(game&&!game.over?'结束本局，回小屋':'回小屋',home);
 if(game&&!game.over)body.insertAdjacentHTML('beforeend','<p>当前已暂停，切换后本局不结算。</p>')
}
$('#play').onclick=$('#menu').onclick=menu;
function shop(i=0){
 open('布置小屋　✦ '+h.stars);
 const tabs=document.createElement('div');tabs.className='tabs';body.append(tabs);
 rooms.forEach(([name],n)=>btn(name,()=>shop(n),n===i?'on':'',tabs));
 rooms[i].slice(1).forEach((name,j)=>{
  const owned=!j||h.owned.includes(i+'-'+j),cost=owned?0:j*(i===4?10:5);
  tile(['☾','☁','✦','♧','♛'][i],name,h.wear[i]===j?'正在使用':owned?'已拥有':'点击预览',cost?'✦ '+cost:'免费',()=>{
   preview={...h,wear:h.wear.slice()};preview.wear[i]=j;modal.close();
   $('#intro').hidden=$('footer').hidden=true;
   const actions=$('#toast');actions.innerHTML='';
   btn('返回',()=>{home();shop(i)},'',actions);
   const buy=btn(cost>h.stars?'还差 '+(cost-h.stars)+' ✦':cost?'购买并换上 · '+cost+' ✦':'换上',()=>{
    if(decorate(i,j)){sfx('end');home();pet=1}else{home();shop(i)}
   },'gold',actions);buy.disabled=h.stars<cost
  })
 });
 body.insertAdjacentHTML('beforeend','<p>玩小游戏或吃光一轮月亮就能攒星星。</p>')
}
$('#shop').onclick=()=>shop();
$('#wallet').onclick=()=>{if(!game&&!preview)shop();else if(game)menu()};
function instructions(id){
 const [,title,hint]=games.find(x=>x[0]===id);
 open(title);body.innerHTML='<p>'+hint+'。</p><p>'+({rain:'限时 25 秒，每颗金星得 1 分，碰到红刺扣 2 分。',fish:'一共 8 次机会，钓到鱼后绿区会变窄。',memo:'从三颗星开始，每轮多记一颗。点错两次结束，共 6 轮。'})[id]+'</p>';
 btn('开始',()=>start(id),'gold');btn('换游戏',menu)
}
function start(id){
 close();$('#intro').hidden=$('footer').hidden=true;$('#hud').hidden=false;$('#toast').textContent='';
 game={id,score:0,time:0,x:195,drops:[],next:0,turn:0,zone:180,age:0,lives:2};
 if(id==='memo')sequence();
 sfx('ready')
}
function sequence(){
 const a=game;a.seq=[];a.age=0;a.pos=0;
 while(a.seq.length<3+a.score){const v=Math.floor(rand(0,6));if(v!==a.seq.at(-1))a.seq.push(v)}
}
function end(){
 const a=game;if(a.over)return;a.over=true;
 const amount=a.id==='rain'?Math.min(10,Math.ceil(a.score/3)):a.id==='fish'?a.score:a.score*2;
 h=reward(a.id,amount,a.score);wallet();sfx(amount?'end':'lost');
 open(games.find(x=>x[0]===a.id)[1]);
 body.innerHTML='<h2 class="price">✦ +'+amount+'</h2><p>本局 '+a.score+' 分　·　最高 '+h.best[a.id]+' 分</p>';
 btn('再玩一局',()=>start(a.id),'gold');btn('换游戏',menu);btn('回小屋',home)
}
modal.addEventListener('close',()=>{if(!modal.open&&game?.over)home()});
function hud(title,desc){
 if($('h2').textContent!==title)$('h2').textContent=title;
 if($('#hud p').textContent!==desc)$('#hud p').textContent=desc
}
function note(text){$('#toast').textContent=text;game.until=game.time+.64}
const point=i=>[88+i%3*107,314+Math.floor(i/3)*142];
const needle=a=>195+143*Math.sin(a.age*(2.25+a.turn*.24)-Math.PI/2);
const width=a=>44-3*a.score;
function tap(e){
 if(modal.open||preview)return;
 const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)*390/rect.width,y=(e.clientY-rect.top)*780/rect.height,a=game;
 if(!a){
  if(e.type==='pointerdown'&&Math.hypot(x-190,y-502)<99){pet=1;sfx('yum',3)}
  return
 }
 if(a.over)return;
 if(a.id==='rain'){a.x=clamp(x,38,352);return}
 if(e.type!=='pointerdown')return;
 if(a.id==='fish'&&a.age>.26){
  const hit=Math.abs(needle(a)-a.zone)<=width(a);
  if(hit)a.score++;
  note(hit?'钓到了！':'差一点');sfx(hit?'yum':'empty',a.score);
  a.age=0;a.zone=rand(101,289);if(++a.turn===8)end()
 }
 if(a.id==='memo'&&a.age>=a.seq.length*.68){
  for(let i=0;i<6;i++){
   const [u,v]=point(i);if(Math.hypot(x-u,y-v)>48)continue;
   if(i!==a.seq[a.pos]){sfx('empty');if(--a.lives===0)end();else{a.pos=a.age=0;note('再看一遍')}return}
   a.flash=i;a.lit=a.time+.23;sfx('yum',i);
   if(++a.pos===a.seq.length){if(++a.score===6)end();else{sequence();a.age=-.65;note('记对啦！')}}
   return
  }
 }
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);tap(e)};
canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))tap(e)};
function mini(a,dt){
 a.time+=dt;a.age+=dt;
 if(a.time>a.until)$('#toast').textContent='';
 sky(g,t,h.wear[0]);g.fillStyle=linear(g,0,340,0,760,'#34265700','#372e68','#211d46');g.fillRect(0,335,390,445);
 if(a.id==='rain'){
  hud('✦ '+a.score+'　·　'+Math.ceil(25-a.time)+' 秒','拖动接金星，躲开红刺');
  if(a.time>=a.next){a.next=a.time+.58-a.time*.009;a.drops.push({x:rand(26,364),y:162,bad:Math.random()<.21,v:rand(170,217)+a.time*6})}
  for(const d of a.drops){
   d.y+=dt*d.v;
   if(Math.abs(d.y-563)<27&&Math.abs(d.x-a.x)<53){
    a.score=Math.max(0,a.score+(d.bad?-2:1));sfx(d.bad?'empty':'yum',a.score);d.y=900;continue
   }
   if(d.bad){for(let j=0;j<8;j++)disc(g,d.x+14*Math.cos(j*TAU/8),d.y+14*Math.sin(j*TAU/8),4,'#ff8588');disc(g,d.x,d.y,14,'#be415c');disc(g,d.x-4,d.y-5,4,'#ffa497')}
   else{glow(g,d.x,d.y,34,'#ffdf7977');star(g,d.x,d.y,21,'#ffe083',t,true)}
  }
  a.drops=a.drops.filter(d=>d.y<740);
  oval(g,a.x,677,63,13,'#14153a77');kitten(g,t,{x:a.x,y:665,scale:.77});
  if(a.time>=25)end()
 }else if(a.id==='fish'){
  hud('钓到 '+a.score+' 条　·　余 '+(8-a.turn)+' 竿','光标进入绿区时，轻点屏幕');
  disc(g,195,294,70,'#ffe6ad');
  for(let i=0;i<28;i++)oval(g,195+Math.sin(i*82+t)*41,369+i*6,68-i*2,1.6,'#ffe3b27a');
  kitten(g,t,{x:94,y:381,scale:.76,look:1});
  box(g,22,376,153,14,7,'#bc7f72');
  const x=needle(a);
  g.save();g.translate(x,466+Math.sin(t*4)*6);g.scale(Math.cos(a.age*(2.25+a.turn*.24)-Math.PI/2)>0?1:-1,1);
  oval(g,0,0,27,16,'#ffbc87');star(g,-26,0,17,'#ff9965',0,true);disc(g,12,-4,3,'#362344');g.restore();
  box(g,40,539,310,31,16,'#181b3f');box(g,a.zone-width(a),541,width(a)*2,27,14,'#72e8bb');box(g,x-4,531,8,47,4,'#fff6d8');
 }else{
  const see=a.age<a.seq.length*.68;
  hud('第 '+(a.score+1)+' 轮　'+('♥ '.repeat(a.lives)),see?'看仔细，记住顺序':'轮到你了　'+a.pos+' / '+a.seq.length);
  const idx=Math.floor(a.age/.68);
  if(see&&idx>=0&&idx!==a.beep){sfx('yum',a.seq[idx]);a.beep=idx}
  for(let i=0;i<6;i++){
   const [x,y]=point(i),lit=see?a.seq[idx]===i&&a.age%.68<.49:a.lit>a.time&&a.flash===i;
   if(lit)glow(g,x,y,69,'#ffd779cc');
   disc(g,x,y,44,lit?'#ffdf90':'#211d5299');star(g,x,y,lit?34:23,lit?'#fffbe4':'#b0aee0',0,true)
  }
  kitten(g,t,{x:195,y:693,scale:.79,happy:!see});
 }
}
function frame(ms){
 const dt=last?Math.min(.05,(ms-last)/1000):0;last=ms;
 if(!modal.open&&!document.hidden){
  t+=dt;pet=Math.max(0,pet-dt*1.5);
  if(!game)room(g,t,preview||h,pet);else if(!game.over)mini(game,dt)
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
