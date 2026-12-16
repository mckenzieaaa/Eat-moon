import {reward} from './home.js';
import {TAU,rand,clamp,smooth,mix,ease,disc,oval,star,grain,glow} from './art.js';
import {sky,starlight,seat,aura} from './sky.js';
import {changeFlavor,tones} from './palette.js';
import {Board} from './board.js';
import {levelFor,poseAt} from './levels.js';
import {loadProgress,checkpoint,setupPicker,rating} from './progress.js';
import {setupShare} from './share.js';
import {RADIUS,bakeMoon,showMoon} from './moon.js';
import {kitten} from './kitten.js';
import {unlock,sfx,sound,toggle,read,save} from './audio.js';

const $=name=>document.getElementById(name),world=$('world'),canvas=$('game');
const g=canvas.getContext('2d'),back=$('sky').getContext('2d',{alpha:false});
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const UP=.40,BITE=.106,DOWN=.405,SHOT=UP+BITE+DOWN;
const progress=loadProgress();
let level=levelFor(progress.current),moon=new Board(level);
for(const mark of progress.marks)moon.take(mark);
if(moon.status!=='playing')moon=new Board(level);
let L,motion=0,t=0,scene=moon.shots?'playing':'ready',hits=0;
let cursor=null,aim=null,grip=null,flight=null,queued=null;
let notice='',noticeTime=0;
let particles=[],landAge=8,hitAge=3,finishAge=0,finish=null,born=10,prev=0;
function layout(){
  const css=getComputedStyle(world),padTop=parseFloat(css.paddingTop)||0,padBottom=parseFloat(css.paddingBottom)||0;
  const width=world.clientWidth,height=world.clientHeight;
  if(!height||!width)return;
  const safe=height-padTop-padBottom;
  const unit=Math.min(width/390,safe/755),w=width/unit,h=height/unit,dpr=Math.max(1,Math.min(3,devicePixelRatio||1,Math.sqrt(4000000/(width*height))));
  const top=padTop/unit,fh=safe/unit,at=f=>top+fh*f;
  const my=at(.393),cy=at(.795),old=L;
  const scale=dpr*unit;
  L={w,h,unit,scale,my,cy,R:RADIUS,top,fh};
  const px=(k,v)=>world.style.setProperty('--'+k,v+'px');
  px('u',unit);px('top',padTop);px('pad',Math.min(32,Math.max(10,unit*16)));
  px('title-y',at(.141)*unit);px('hint-y',at(.894)*unit);
  px('end-y',at(.159)*unit);px('again-y',at(.782)*unit);
  for(const ctx of [back,g]){
    ctx.canvas.width=Math.round(width*dpr);ctx.canvas.height=Math.round(height*dpr);
    ctx.setTransform(scale,0,0,scale,ctx.canvas.width*.5,0);
  }
  if(old){
    const dy=my-old.my;
    for(const a of [cursor,aim,flight,queued,finish])if(a)a.y+=dy;
    if(grip){grip=null;setAim(null);}
    particles=[];
  }
  sky(back,L);bakeMoon(moon);render();
}
function moonPose(){
  return poseAt(level,motion,L.my,reduce);
}
function showScene(next){
  scene=next;world.dataset.scene=next;
  const end=next==='won'||next==='lost';
  $('again').disabled=!end;
  $('again').textContent=next==='lost'?'再试一次':'下一关';
  $('result').setAttribute('aria-hidden',end?'false':'true');
  $('stage').disabled=next==='finish';
}
function updateCount(n){
  $('count').textContent=n;
  $('score').classList.toggle('last',n===1);
}
function label(){
  world.dataset.level=level.number;
  $('stageNo').textContent='第 '+level.number+' 关';
  $('stage').setAttribute('aria-label','第 '+level.number+' 关，选择关卡');
  $('instruction').textContent=level.number===1?'拖动瞄准，'+level.limit+' 口内吃光':level.name;
  updateCount(moon.moves);
  $('tip').textContent=moon.specks.length?'别漏掉光圈里的碎屑':'';
  $('say').textContent='第 '+level.number+' 关，'+level.name+'，剩 '+moon.moves+' 口。';
  showScene(moon.shots?'playing':'ready');
}
function startLevel(n){
  if(n<1||n>progress.open)return;
  level=levelFor(n);changeFlavor(level.color);
  hits=motion=born=finishAge=noticeTime=0;moon=new Board(level);
  particles=[];flight=finish=queued=grip=null;hitAge=landAge=5;
  setAim(null);bakeMoon(moon);label();checkpoint(progress,moon);
  sfx('ready');canvas.focus({preventScroll:true});
}
function reset(){
  if(scene==='won')startLevel(level.number+1);
  else if(scene==='lost')startLevel(level.number);
}
const showPicker=setupPicker(progress,()=>level.number,startLevel);
$('stage').onclick=()=>{
  if(flight&&playable()&&!flight.bitten)return;
  cancel();queued=null;showPicker();
};
function resume(){prev=0;canvas.focus({preventScroll:true})}
$('picker').addEventListener('close',resume);
setupShare(()=>cancel(),resume);
function updateSound(){
  $('sound').setAttribute('aria-pressed',String(sound));$('sound').setAttribute('aria-label',sound?'关闭声音':'打开声音');
}
$('sound').addEventListener('click',()=>{toggle();updateSound();$('sound').blur()});
$('again').addEventListener('click',()=>{unlock();reset()});
function playable(){return scene==='ready'||scene==='playing'}
function inMenu(){return $('picker').open||$('sharePanel').open}
function setAim(a){
  cursor=a;
  aim=cursor?target(cursor.x,cursor.y):null;
  world.classList.toggle('aiming',!!a);
}
function point(e){
  const rect=canvas.getBoundingClientRect();
  return {x:(e.clientX-rect.left-rect.width/2)/L.unit,y:(e.clientY-rect.top)/L.unit}
}
function target(x,y,m=moonPose()){
  const dx=x-m.x,dy=y-m.y,k=Math.min(1,(level.extent+4)/Math.max(1,Math.hypot(dx,dy)));
  return {x:clamp(m.x+dx*k,-L.w/2+14,L.w/2-14),y:m.y+dy*k};
}
function accepting(){
  return playable()&&!inMenu()&&!queued&&(!flight||(flight.bitten&&moon.moves>0));
}
function drag(e){
  if(!grip||e.pointerId!==grip.id||!playable())return;
  const p=point(e);
  // Treat the bottom as a thumb pad. Touching the moon itself always
  // targets the actual point on its surface.
  if(grip.pad){
    const a=grip.start,dy=p.y-a.y;
    // A continuous, monotone mapping keeps long swipes from doubling back.
    const upper=grip.oy-126;
    const v=clamp((p.y-upper)/(a.y-upper));
    const y=dy>=0 ? grip.oy+dy : p.y<=upper ? p.y : mix(upper,grip.oy,v**1.65);
    const x=mix(p.x,grip.ox+(p.x-a.x)*1.14,v);
    setAim({x,y});
  }else setAim(p);
}
canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0||grip||!accepting())return;
  e.preventDefault();unlock();
  const p=point(e),m=moonPose();
  grip={id:e.pointerId,start:p,pad:p.y>L.my+Math.max(148,level.extent+28),ox:m.x,oy:m.y+64};
  canvas.setPointerCapture(e.pointerId);
  drag(e);sfx('ready');
});
canvas.addEventListener('pointermove',drag);
canvas.addEventListener('pointerup',e=>{
  if(!grip||grip.id!==e.pointerId)return;
  drag(e);grip=null;
  if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);
  release();
});
function cancel(e){
  if(e?.pointerId!==undefined&&grip?.id!==e.pointerId)return;
  setAim(null);grip=null;
}
for(const ev of ['pointercancel','lostpointercapture'])canvas.addEventListener(ev,cancel);
canvas.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('blur',()=>{cancel();if(!inMenu())queued=null;});
window.addEventListener('keydown',e=>{
  if(e.target instanceof HTMLButtonElement||grip||inMenu())return;
  if(e.key==='Escape'){cancel();return}
  if(['Enter',' '].includes(e.key)){
    e.preventDefault();if(e.repeat)return;
    unlock();
    if(scene==='won'||scene==='lost'){reset();return}
    if(!accepting())return;
    if(!aim){const m=moonPose();setAim({x:m.x,y:m.y})}
    release();return;
  }
  const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
  if(dir&&accepting()){
    e.preventDefault();
    const a=aim||moonPose();setAim({x:a.x+dir[0]*15,y:a.y+dir[1]*15});
  }
});
function release(){
  if(!accepting()||!aim)return;
  // Save the exact patch under the guide, not the moon's screen position.
  const p={...aim,mark:moon.local(aim.x,aim.y,moonPose())};
  setAim(null);
  if(flight){queued=p;return}
  launch(p);
}
function launch(p){
  if(!playable()||moon.moves===0)return;
  if(scene==='ready')showScene('playing');
  flight={...p,time:0,bitten:false,success:false};
  updateCount(moon.moves-1);
  $('tip').textContent='';noticeTime=0;
  if(!reduce)$('count').animate?.([{transform:'scale(1.24)'},{transform:'scale(1)'}],{duration:300,easing:'ease-out'});
  sfx('jump');
}
function particle(x,y,vx,vy,life,size,kind,color,gravity=0){
  particles.push({x,y,vx,vy,life,max:life,size,kind,color,gravity,rot:rand(-3,3),spin:rand(-5,5)});
}
function crumbs(m,points,n){
  for(let i=0;i<n&&points.length;i++){
    const p=moon.world(points[Math.floor(Math.random()*points.length)],m);
    const a=rand(0,TAU),speed=rand(53,202);
    particle(p.x,p.y,Math.cos(a)*speed,Math.sin(a)*speed-70,rand(.36,.86),rand(1.7,6.7),i%4===0?'glint':'crumb',i%2?tones[3]:tones[1],440);
  }
}
function burst(x,y,amount,speed){
  for(let i=0;i<amount;i++){
    const a=rand(0,TAU),v=rand(.45,1)*speed;
    particle(x,y,Math.cos(a)*v,Math.sin(a)*v,rand(.34,.78),rand(3,11),'glint',i%2?tones[2]:tones[0],30);
  }
}
function bite(){
  const p=flight,m=moonPose();
  const result=moon.take(p.mark);
  p.bitten=true;
  checkpoint(progress,moon);
  if(result.hit){
    hits++;p.success=true;hitAge=0;
    bakeMoon(moon);sfx('yum',hits-1);
    if(!reduce)crumbs(m,result.crumbs,Math.round(8+result.portion*52));
  }else sfx('empty');
  $('say').textContent=(result.hit?'咬到了':'咬空了')+'，剩 '+moon.moves+' 口。';
  notice=result.hit?'':'咬空啦';
  noticeTime=result.hit?0:1.2;
  // Test the empty board first: clearing the last cell on turn zero wins.
  if(moon.status==='won'){
    reward('classic',1,level.number);
    showScene('finish');finishAge=0;cancel();queued=null;
    finish={x:p.x,y:p.y};
    $('message').textContent=level.number===1?'今晚，猫成了月亮':level.name+'吃光啦';
    $('record').innerHTML=rating(level,moon.shots)+'<span>用了 '+moon.shots+' 口</span>';
    sfx('end');
  }else if(moon.status==='lost'){
    cancel();queued=null;
  }
}
function tip(){
  if(!playable())return;
  const hint=noticeTime>0?notice:moon.specks.length?'别漏掉光圈里的碎屑':moon.moves===1?'最后一口':'';
  if($('tip').textContent!==hint)$('tip').textContent=hint;
}
function landed(){
  flight=null;landAge=0;sfx('land');
  if(!reduce){
    for(const d of [-1,1])for(let i=0;i<7;i++)particle(d*rand(26,68),L.cy+2,d*rand(32,138),-rand(20,98),rand(.26,.51),rand(4,12),'puff','#fffaff',90);
  }
  if(moon.status==='lost'){
    $('message').textContent=moon.left<.13?'还差一点点':'口数用完啦';
    $('record').textContent='第 '+level.number+' 关　·　限 '+level.limit+' 口';
    $('say').textContent='还有碎屑，口数用完啦。再试一次。';
    showScene('lost');sfx('lost');return;
  }
  tip();
  if(queued){const next=queued;queued=null;launch(next)}
}
function advance(dt){
  t+=dt;born+=dt;hitAge+=dt;landAge+=dt;
  if(noticeTime>0){noticeTime-=dt;if(noticeTime<=0)tip()}
  if(playable()){
    // A fixed finger lets the moon slide underneath it. After release, the
    // kitten follows the chosen patch, even if this is the next jump in line.
    motion+=dt;
    const m=moonPose();
    if(cursor)aim=target(cursor.x,cursor.y,m);
    if(queued)Object.assign(queued,moon.world(queued.mark,m));
    if(flight&&flight.time<UP+BITE)Object.assign(flight,moon.world(flight.mark,m));
  }
  if(flight&&playable()){
    flight.time+=dt;
    if(flight.time>=UP&&!flight.bitten)bite();
    if(flight.time>=SHOT&&playable())landed();
  }
  if(scene==='finish'){
    const old=finishAge;finishAge+=dt;
    if(old<.53&&finishAge>=.53)burst(0,L.my+32,reduce?4:48,295);
    if(finishAge>=1.29){
      showScene('won');$('say').textContent=$('message').textContent+'，'+$('record').textContent;
    }
  }
  for(let i=particles.length-1;i>=0;i--){
    const p=particles[i];p.life-=dt;
    if(p.life<=0){particles.splice(i,1);continue}
    p.vy+=dt*p.gravity;p.x+=dt*p.vx;p.y+=dt*p.vy;p.rot+=p.spin*dt;
  }
}
function drawBits(){
  for(const p of particles){
    const k=clamp(p.life/p.max),r=p.size*Math.sqrt(k);
    g.globalAlpha=Math.min(1,k*2.5);
    if(p.kind==='crumb')oval(g,p.x,p.y,r,r*.77,p.color,p.rot);
    else if(p.kind==='puff'){g.globalAlpha*=.7;disc(g,p.x,p.y,r*(2-k),p.color);}
    else star(g,p.x,p.y,r,p.color,p.rot);
  }
  g.globalAlpha=1;
}
function path(p,u){
  return {x:p.x*(1-(1-u)**1.38),y:mix(L.cy-59,p.y,u)};
}
function guide(p){
  const CHOMP=level.radius;
  // The ring is the size of one real bite.
  g.save();
  for(let k=.14;k<.84;k+=.058){
    const s=path(p,k);
    if(Math.hypot(p.x-s.x,p.y-s.y)<CHOMP+8)continue;
    const r=2.8+.6*Math.cos(25*k-t*8);
    disc(g,s.x,s.y,r,'#fffbe1');
  }
  g.translate(p.x,p.y);
  g.beginPath();g.arc(0,0,CHOMP,0,TAU);g.lineWidth=3.4;g.strokeStyle='#ad601d85';g.stroke();
  g.strokeStyle='#fffdee';g.lineWidth=2.6;g.setLineDash([7,6]);g.lineDashOffset=-t*17;g.lineCap='round';g.stroke();
  star(g,0,0,8,'#dd803e');star(g,0,0,5,'#fff5cf');
  g.restore();
}
function movingCat(m,age,bounce){
  const base=L.cy+Math.sin(t*1.7)*2.3+bounce;
  const fullness=1-moon.left,focus=aim||queued?1:0;
  const gaze=clamp(((aim||queued||m).x)/118,-1,1);
  const squish=.16*Math.cos(landAge*23)*Math.exp(-landAge*7);
  const scale=1.01+fullness*.17;
  if(!flight){
    const squash=squish+focus*.105;
    kitten(g,t,{x:0,y:base,scale,sx:1+squash,sy:1-squash,angle:gaze*.035,look:gaze,focus,fullness,sad:scene==='lost'});
    return;
  }
  const p=flight,going=age<UP,chew=clamp((age-UP)/BITE),drop=clamp((age-UP-BITE)/DOWN);
  const u=going?1-(1-age/UP)**2:1-drop*drop;
  const pos=path(p,u),air=Math.sin(u*Math.PI*.5),stretch=Math.sin(u*Math.PI);
  const squash=.22*Math.sin(chew*Math.PI);
  const size=mix(scale,.825,air);
  const x=pos.x;
  // Keep the mouth exactly on the target at the apex.
  const sy=1+.17*stretch-squash,anchor=mix(base,p.y+48*size*sy,u);
  if(!reduce&&going&&u>.12){
    for(let i=1;i<12;i++){
      const v=Math.max(0,u-i*.039),q=path(p,v);
      g.globalAlpha=.52*(1-i/12);
      star(g,q.x+Math.sin(i*13+t*6)*i*3,q.y+20,2+((i*7)%6),'#fff3a3',t+i);
    }
    g.globalAlpha=1;
  }
  const open=going?smooth((age/UP-.47)*2):1-smooth(chew*1.8);
  kitten(g,t,{x,y:anchor,scale:size,sx:1-stretch*.12+squash,sy,air:air*(1-chew*.49),focus:going ? .58 : 0,angle:.23*stretch*p.x/95*(going?1:-1),look:going?gaze:0,open,happy:p.success&&chew>.46,fullness});
}
function celebration(){
  const a=finishAge,k=smooth((a-.12)/.89),pop=Math.sin(Math.PI*clamp((a-.5)/.65));
  const x=mix(finish.x,-6,k),y=mix(finish.y,L.my+L.fh*.04,k)+4*Math.sin(t*1.86)*k;
  const size=.825+k*.65+pop*.12,shine=smooth((a-.18)/.38);
  aura(g,x,y,.96*shine,1.15);
  if(a>.54){
    for(let i=0;i<10;i++){
      const p=i*2.4+t*.16,h=144+Math.cos(i*57)*16;
      star(g,x+Math.cos(p)*h,y+Math.sin(p)*h,6.5+3.5*Math.sin(t*2+i*5),i%2?'#ffe077':'#fff1b8',p/4);
    }
  }
  kitten(g,t,{x,y:y+57*size,scale:size,air:.63*(1-k),happy:true,gold:a>.51,angle:Math.sin(t*1.2)*.06*k});
  if(a<.94){
    const f=Math.pow(Math.sin(Math.PI*clamp((a-.18)/.67)),2);
    g.save();g.globalAlpha=f;glow(g,x,y,185*f+.01,'#fff8cd');disc(g,x,y,113*f,'#fff4b8');g.restore();
  }
}
function render(){
  if(!L)return;
  g.clearRect(-L.w*.5-1,-1,L.w+2,L.h+2);
  const m=moonPose(),intro=born<.32&&!reduce&&!aim&&!flight?ease(born/.32):1;
  starlight(g,L,t,reduce);
  const bounce=landAge<1?9*Math.sin(landAge*23)*Math.exp(-landAge*6):0;
  const age=flight?.time||0;
  const celebrating=scene==='won'||scene==='finish';
  seat(g,L,t,bounce,celebrating?0:flight?Math.max(1-age/.12,(age-SHOT+.14)/.14,0):1);
  if(celebrating)celebration();
  else {
    const wobble=hitAge<.54&&!reduce&&!aim&&!queued ? .085*Math.sin(hitAge*32)*Math.exp(-hitAge*6):0;
    g.save();
    if(intro<1){g.translate(m.x,m.y);g.scale(intro,intro);g.translate(-m.x,-m.y);g.globalAlpha=intro;}
    if(level.shape==='full'&&!moon.shots)aura(g,m.x,m.y,.94+.035*Math.sin(t*1.73));
    showMoon(g,moon,m,t,wobble,aim||queued,scene==='lost');
    g.restore();
    if(aim||queued)guide(aim||queued);
    movingCat(m,age,bounce);
  }
  drawBits();
}
function loop(now){
  const dt=prev?Math.min(.12,(now-prev)/1000):0;
  prev=now;
  if(!document.hidden&&!inMenu()){
    let remaining=dt;
    while(remaining>.025){advance(.025);remaining-=.025}
    advance(remaining);render();
  }
  requestAnimationFrame(loop);
}
document.addEventListener('visibilitychange',()=>{prev=0;if(document.hidden)cancel()});
changeFlavor(level.color);label();updateSound();grain($('grain'));layout();
window.addEventListener('resize',layout);
requestAnimationFrame(loop);
