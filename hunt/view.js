import {TAU,disc,star,clamp,mix,smooth,glow,rand} from '../dist/art.js';
import {sky,seat,starlight,aura} from '../dist/sky.js';
import {kitten} from '../dist/kitten.js';
import {changeFlavor,tones} from '../dist/palette.js';
import {Board,biteStamp} from '../dist/board.js';
import {levelFor,poseAt} from '../dist/levels.js';
import {showMoon,bakeMoon} from '../dist/moon.js';
import {unlock,sfx} from '../dist/audio.js';
import {plan} from './run.js?v=3';
const $=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rise=.32,chew=.093,total=.706;
const colors={main:'#fffada',mirror:'#dcc3ff',twin:'#b0fff2',spark:'#ffb5a4',ray:'#bafffc',nova:'#ffec89',chain:'#aff4ff',luck:'#fff3a8',magnet:'#f0ceff'};
const cats=['main','mirror','twin'];
export function createView(contact,landed){
 const canvas=$('stage'),g=canvas.getContext('2d'),base=$('base').getContext('2d',{alpha:false});
 const hero=new Board(levelFor(1));
 let L,run,moon,mode,t=0,age=0,motion=0,prev=0,aim=null,grip=null,flight=null,effects=[],timer=0;
 function layout(){
  const a=$('safe').getBoundingClientRect(),w=innerWidth,h=innerHeight;
  if(!w||!h)return;
  const unit=Math.min(a.width/390,a.height/765,1.46);
  const d=Math.min(3,devicePixelRatio||1,Math.sqrt(3900000/(w*h)));
  const at=f=>(a.top+a.height*f)/unit;
  L={w:w/unit,h:h/unit,unit,scale:unit*d,R:105,my:at(.435),cy:at(mode==='play'?.806:.735),at};
  document.documentElement.style.setProperty('--u',unit+'px');
  for(const ctx of [base,g]){
   ctx.canvas.width=Math.round(w*d);ctx.canvas.height=Math.round(h*d);
   ctx.setTransform(L.scale,0,0,L.scale,ctx.canvas.width/2,0);
  }
  sky(base,L);cancel();effects=[];
 }
 function set(next,r,b){
  mode=next;run=r;age=motion=timer=0;flight=null;cancel();effects=[];$('notice').textContent='';
  moon=mode==='play'?b:mode==='result'&&r.screen==='empty'&&b?.remaining?b:hero;
  changeFlavor(moon.level.color);bakeMoon(moon);layout();
 }
 function say(text){
  $('notice').textContent=text;timer=1.17;
  if(!reduced)$('notice').animate?.([{transform:'translateY(9px)',opacity:0},{transform:'translateY(0)',opacity:1}],{duration:140});
 }
 function pose(){
  const m=poseAt(moon.level,motion,L.my,reduced);
  if(moon.level.dual){m.a=0;m.x*=.48;m.y=L.my}
  return m;
 }
 function offset(side){
  return (reduced?13:46)*Math.sin(motion*(side<0?1.04:1.39)*moon.level.speed+side);
 }
 function world(p,m){
  const pos=moon.world(p,m);
  if(moon.level.dual)pos.y+=offset(p.x<0?-1:1);
  return pos;
 }
 const guard=()=>moon.level.guard&&age%3.4>2.55;
 const veil=()=>moon.level.fade?clamp((Math.cos(age*2.05)+.4)*2,0,1):1;
 function cancel(){aim=grip=null}
 function pointer(e){
  const p={x:(e.clientX-innerWidth/2)/L.unit,y:e.clientY/L.unit};
  if(grip?.pad){p.y-=grip.dy;p.x-=grip.dx}
  return p;
 }
 function target(){
  const m=pose(),d=moon.local(aim.x,aim.y,m);
  if(moon.level.dual)d.y-=offset(d.x<0?-1:1);
  const k=Math.min(1,(moon.level.extent+4)/Math.max(1,Math.hypot(d.x,d.y)));
  return {x:d.x*k,y:d.y*k};
 }
 const allowed=()=>mode==='play'&&!flight&&!$('panel').open&&run.screen==='play';
 function launch(){
  if(!aim||!allowed())return;
  const p=target();p.blocked=!!guard();
  flight={marks:plan(run,moon,p),p,age:0,phase:run.phase};
  cancel();sfx('jump');$('notice').textContent='';
 }
 canvas.onpointerdown=e=>{
  if(!allowed()||grip||e.button!==0)return;
  e.preventDefault();unlock();
  const p=pointer(e),m=pose();
  grip={id:e.pointerId,pad:p.y>L.my+152,dx:p.x-m.x,dy:p.y-m.y-48};
  canvas.setPointerCapture(e.pointerId);aim=pointer(e);
 };
 canvas.onpointermove=e=>{if(grip?.id===e.pointerId)aim=pointer(e)};
 canvas.onpointerup=e=>{if(grip?.id===e.pointerId){aim=pointer(e);launch()}};
 canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(grip?.id===e.pointerId)cancel()};
 canvas.oncontextmenu=e=>e.preventDefault();
 window.addEventListener('blur',cancel);
 window.addEventListener('keydown',e=>{
  if(!allowed()||grip||e.target instanceof HTMLButtonElement)return;
  const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(dir){e.preventDefault();const a=aim||pose();aim={x:a.x+12*dir[0],y:a.y+12*dir[1]}}
  if(e.key==='Escape')cancel();
  if(!e.repeat&&[' ','Enter'].includes(e.key)){e.preventDefault();unlock();aim??=pose();launch()}
 });
 function ring(x,y,r,color,thick=2,dash=[]){
  g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.lineWidth=thick;g.strokeStyle=color;
  g.setLineDash(dash);g.lineDashOffset=-t*18;g.lineCap='round';g.stroke();g.restore();
 }
 function hit(){
  const a=contact(flight.p);
  flight.bitten=true;flight.success=a.hit;
  bakeMoon(moon);
  const m=pose();
  for(const c of a.fx){
   const q=world(c,m),color=colors[c.kind]||tones[1];
   if(c.kind==='chain'||c.kind==='luck'){
    const o=c.kind==='luck'?{x:q.x+78,y:q.y-188}:world(flight.p,m);
    effects.push({kind:'line',...q,o,life:.33,age:0,color});
   }
   if(c.kind!=='ray')effects.push({kind:'ring',...q,r:c.r,life:.38,age:0,color});
   if(reduced)continue;
   for(let i=0;i<Math.min(13,Math.ceil(c.crumbs.length/32));i++){
    const point=world(c.crumbs[Math.floor(Math.random()*c.crumbs.length)],m);
    const u=rand(0,TAU);
    effects.push({kind:'star',...point,vx:Math.cos(u)*rand(40,155),vy:Math.sin(u)*137-72,r:rand(2,7),color:i%2?color:tones[2],life:rand(.38,.77),age:0});
   }
  }
 }
 function fx(dt){
  for(const f of effects){
   f.age+=dt;const a=clamp(f.age/f.life);
   g.save();g.globalAlpha=1-a;
   if(f.kind==='ring')ring(f.x,f.y,f.r*(.5+.94*a),f.color,3*(1-a));
   else if(f.kind==='line'){
    g.beginPath();g.moveTo(f.o.x,f.o.y);
    for(let i=1;i<=7;i++)g.lineTo(mix(f.o.x,f.x,i/7)+Math.sin(i*3.8)*8,mix(f.o.y,f.y,i/7));
    g.lineWidth=4;g.strokeStyle=f.color;g.stroke();
   }else star(g,f.x+f.vx*f.age,f.y+f.vy*f.age+202*f.age**2,f.r*(1-.65*a),f.color,f.age*4);
   g.restore();
  }
  effects=effects.filter(f=>f.age<f.life);
 }
 function orbit(y,front){
  g.save();g.translate(0,y);g.rotate(-.36);
  g.beginPath();g.ellipse(0,0,164,45,0,front?0:Math.PI,front?Math.PI:TAU);
  g.lineWidth=1.7;g.strokeStyle='#ffecad97';g.stroke();
  for(let i=0;i<8;i++){
   const a=TAU*i/8+t*.22;
   if((Math.sin(a)>0)!==front)continue;
   const x=Math.cos(a)*164,v=Math.sin(a)*45;
   glow(g,x,v,17,'#ffbf7966');star(g,x,v,i%3?5:10,'#ffea9b',.3);
   disc(g,x,v,2,'#fffbee');
  }
  g.restore();
 }
 function titleScene(){
  const end=mode==='result',lost=end&&['lost','empty'].includes(run.screen),won=end&&run.screen==='won';
  const y=L.at(end?.491:.494)+Math.sin(t*1.54)*5;
  const m={x:0,y,a:.15*Math.sin(t*.74)};
  if(end&&!lost){
   // The cat floats into a constellation once the last crumb is gone.
   const k=reduced?1:smooth(age/.64),v=L.at(.523)+Math.sin(t*2)*6;
   seat(g,L,t,0,0);aura(g,0,v,1,1.22);
   g.save();g.translate(0,v);g.scale(.72+.28*k,.72+.28*k);
   for(let i=0;i<18;i++){
    const a=i*TAU/18+t*.16,d=(i%2?117:144)+Math.sin(i+t*3)*6;
    star(g,Math.cos(a)*d,Math.sin(a)*d,i%2?5:11,i%2?'#fffcd4':'#ffdf72',-a);
   }
   if(age<1&&!reduced)for(let i=0;i<28;i++){
    const a=i*2.4,d=255*age;
    star(g,Math.cos(a)*d,Math.sin(a)*d,8*(1-age),'#fffbd2',age*5);
   }
   kitten(g,t,{x:0,y:78,scale:1.36,air:.45,happy:true,gold:won,angle:.05*Math.sin(t*2),fullness:1});
   g.restore();return;
  }
  if(!lost){aura(g,0,y,1,1.17);orbit(y,false)}
  if(!lost||moon!==hero)showMoon(g,moon,m,t,0,null,lost);
  if(!lost)orbit(y,true);
  seat(g,L,t,0,1);
  kitten(g,t,{x:0,y:L.cy+Math.sin(t*1.7)*2,scale:1.16,happy:end&&!lost,gold:won,sad:lost,look:Math.sin(t*.72)*.45});
  if(!lost)for(let i=0;i<7;i++){
   const a=i*2.4+t*.15;
   star(g,Math.cos(a)*142,y+Math.sin(a)*116,4+2*Math.sin(t*2+i),'#ffefad',.12);
  }
 }
 function guide(m,cuts){
  const p=world(cuts[0],m);
  for(let i=1;i<=12;i++){
   const a=i/14,x=p.x*(1-(1-a)**1.4),y=mix(L.cy-53,p.y,a);
   if(Math.hypot(x-p.x,y-p.y)>cuts[0].r+6)disc(g,x,y,2.6,'#fffeec');
  }
  for(const c of cuts){
   if(c.kind==='ray'||c.kind==='spark')continue;
   const q=world(c,m);
   ring(q.x,q.y,c.r,'#6b3d7466',3);
   ring(q.x,q.y,c.r,colors[c.kind],2.2,[6,6]);
   star(g,q.x,q.y,8,'#d47543');star(g,q.x,q.y,5,'#fffcda');
  }
 }
 function battle(){
  const m=pose();
  const cuts=aim?plan(run,moon,target()).map(c=>({...c,stamp:biteStamp(c.r)})):null;
  if(!moon.level.fade&&!moon.shots&&moon.level.shape==='full')aura(g,m.x,m.y);
  if(moon.level.boss){
   g.save();g.translate(m.x,m.y-127+2*Math.sin(t*2));g.rotate(.08*Math.sin(t*1.7));
   g.beginPath();g.moveTo(-23,7);g.lineTo(-29,-12);g.lineTo(-12,-4);g.lineTo(0,-22);
   g.lineTo(12,-4);g.lineTo(29,-12);g.lineTo(23,7);g.closePath();
   g.strokeStyle='#ab663e';g.lineWidth=3;g.stroke();g.fillStyle='#ffdc78';g.fill();
   star(g,0,-4,7,'#fff9d4');g.restore();
   for(let i=0;i<12;i++){
    const a=i*TAU/12+t*(run.phase?.68:.27);
    star(g,m.x+Math.cos(a)*148,m.y+Math.sin(a)*148,i%3?3:7,'#ffe2ac',a);
   }
  }
  const level=moon.level;
  if(level.dual&&veil()>0){
   for(const side of [-1,1]){
    g.save();g.beginPath();g.rect(m.x,m.y-194,side*190,388);g.clip();
    showMoon(g,moon,{...m,y:m.y+offset(side)},t,0,cuts?{cuts}:null);g.restore();
   }
  }else{
   const visibility=veil();
   if(visibility>0){
    g.save();g.globalAlpha=visibility;
    showMoon(g,moon,m,t,0,visibility===1&&cuts?{cuts}:null);g.restore();
   }
   if(level.ice){
    g.save();g.translate(m.x,m.y);g.rotate(m.a);
    ring(0,0,118,'#bcfaff',1.8,[3,7]);
    for(let i=0;i<8;i++){g.rotate(TAU/8);star(g,0,-118,9,'#bafaff')}
    g.restore();
   }
  }
  if(level.guard&&age%3.4>1.85){
   ring(m.x,m.y,136,guard()?'#ff758b':'#ffdc88',guard()?6:3,[9,5]);
  }
  if(level.guard||level.fade){
   const hint=level.guard?(guard()?'红盾 · 现在出手会被挡住':age%3.4>1.85?'即将开盾！':'避开红盾 · 每三口再生'):veil()<.9?'隐身中 · 可以预判位置':'星光熄灭时月亮会隐身';
   if($('guide').textContent!==hint)$('guide').textContent=hint;
  }
  if(cuts)guide(m,cuts);
  const full=1-moon.left;
  const growth=run.ids.includes('grow')?Math.min(5,run.log.filter(v=>v.hit).length)*.03:0;
  const size=(run.ids.includes('giant')?.12:0)+growth;
  seat(g,L,t,0,flight?.15:1);
  if(!flight){
   kitten(g,t,{x:0,y:L.cy+Math.sin(t*1.7)*2,look:clamp((aim?.x??m.x)/110,-1,1),focus:aim?1:0,fullness:full,scale:.96+.09*full+size,sy:aim?.89:1,sx:aim?1.08:1});return;
  }
  const a=flight.age,up=a<rise,down=clamp((a-rise-chew)/(total-rise-chew)),u=up?1-(1-a/rise)**2:1-down**2;
  const stretch=Math.sin(Math.PI*u),bite=clamp((a-rise)/chew);
  for(const c of flight.marks.filter(c=>cats.includes(c.kind)).reverse()){
   const clone=c.kind!=='main',p=world(c,m),x=p.x*(1-(1-u)**1.4),scale=clone?.53:mix(1+size,.81+size*.7,u);
   const sy=1+.18*stretch-.2*Math.sin(Math.PI*bite);
   const y=mix(L.cy,p.y+scale*48*sy,u);
   g.save();
   if(clone){g.globalAlpha=u*.84;glow(g,x,y-35,68,'#eabfff')}
   if(up&&!reduced)for(let i=1;i<7;i++){
    const k=Math.max(0,u-i*.055);
    star(g,p.x*(1-(1-k)**1.4)+i*2*Math.cos(t*8+i),mix(L.cy-25,p.y,k),7-i,colors[c.kind],t+i);
   }
   kitten(g,t,{x,y,scale,sy,sx:1-stretch*.12,air:u,angle:.14*stretch*x/90,open:up?smooth((a/rise-.3)*1.7):1-smooth(bite*1.6),happy:flight.success&&bite>.5,fullness:full,look:0});
   g.restore();
  }
 }
 function frame(now){
  const dt=prev?Math.min((now-prev)/1000,.08):0;
  prev=now;requestAnimationFrame(frame);
  if(!L||document.hidden||$('panel').open)return;
  t+=dt;age+=dt;
  if(timer>0&&(timer-=dt)<=0)$('notice').textContent='';
  if(mode==='play'){
   motion+=dt*(moon.level.tide?1.18+.88*Math.sin(age*2.6):1);
   if(flight){
    flight.age+=dt;
    if(!flight.bitten&&flight.age>=rise)hit();
    if(flight.age>=total){
     const changed=run.phase!==flight.phase;
     flight=null;sfx('land');landed(changed);
    }
   }
  }
  g.clearRect(-L.w/2-1,-1,L.w+2,L.h+2);
  starlight(g,L,t,reduced);
  if(mode==='play')battle();
  else if(mode==='draft'){
   seat(g,L,t,0,0);
   for(let i=0;i<14;i++){
    const a=i*2.4+t*.09;
    star(g,Math.cos(a)*184,L.at(.53)+Math.sin(a)*192,3+2*Math.sin(t*2+i),'#ffe5aa',a);
   }
  }else titleScene();
  fx(dt);
 }
 window.addEventListener('resize',layout);
 document.addEventListener('visibilitychange',()=>{prev=0;cancel()});
 requestAnimationFrame(frame);
 return {set,cancel,say,busy:()=>!!flight};
}
