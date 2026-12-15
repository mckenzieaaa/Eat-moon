import {seed,TAU,clamp,mix,disc,oval,star,radial,linear,glow,stroke,surface} from './art.js';

let sparks=[], drifting=[], bed=null, haze=null;
const stars=[
  [-.81,.234,9, .14], [.735,.302,11,.14], [-.74,.47,13,-.11], [.83,.508,5,.18],
  [-.48,.573,6,.20],[.6,.606,8,-.22], [-.83,.655,4,.12],
  [.54,.215,3.7,-.22],[-.89,.106,3.8,-.15],[.04,.234,4,0],
  [-1.46,.35,6,.1], [1.84,.258,8,.2], [-2.18,.169,8,-.24],[1.22,.536,4,-.14]
];
// Puffs share a rim contour. The lower hemisphere melts into the bank behind it.
function puff(g,x,y,r,colors,ratio=1,hi=.72){
  g.save();g.translate(x,y);g.scale(1,ratio);
  const color=radial(g,0,.05*r,r*1.07,[0,colors[2]],[.54,colors[2]],[.84,colors[1]],[.965,colors[0]],[1,colors[0]]);
  disc(g,0,0,r,color);
  g.globalAlpha*=hi;
  const halo=radial(g,-.12*r,-.96*r,r*1.43,colors[0],colors[0]+'00');
  disc(g,0,0,r,halo);
  g.restore();
}
function bank(g,w,h,u,depth,rMin,rMax,slope,colors,seedVal) {
  const r=seed(seedVal);
  let x=-w*.5-rMax, puffs=[];
  while(x<w*.5+rMax) {
    const sz=mix(rMin,rMax,r()),b=clamp(Math.abs(x)/u,0,1.85);
    const y=h*depth +r()*28 -slope*Math.pow(b,1.33);
    puffs.push([x,y+sz*.5,sz,.84+r()*.25]);
    if(r()<.55) puffs.push([x+sz*.84,y+sz*.34,sz*.39,.9]);
    x+=sz*(.85+r()*.4);
  }
  g.save();
  g.beginPath();g.moveTo(-w/2,h+2);
  for(const [x,y,sz] of puffs) g.lineTo(x,y+sz*.1);
  g.lineTo(w/2,h+2);g.fillStyle=colors[2];g.fill();
  for(const p of puffs)puff(g,p[0],p[1],p[2],colors,p[3]);
  g.restore();
}

function makeBed(lite){
  const g=surface(660,410,lite);
  g.translate(330,0);
  const a=['#fff9f3','#f4f0ff','#c2c7f8'];
  const b=['#fffaf3','#f7f3ff','#e5e2ff'];
  const c=['#eee9ff','#dfdfff','#c9cbfc'];
  // Under the little paws there is a single springy cushion.
  puff(g,-165,161,87,a,.97);
  puff(g,178,170,98,a,.96);
  puff(g,-114,144,82,b,.8);
  puff(g,109,137,74,b,.88);
  puff(g,7,120,111,b,.87);
  // One unbroken, luminous foreground slope
  g.beginPath();g.moveTo(-300,400);g.lineTo(-300,161);
  g.bezierCurveTo(-218,148,-184,104,-134,100);
  g.bezierCurveTo(-78,94,-34,78,13,75);
  g.bezierCurveTo(56,76,92,98,150,100);
  g.bezierCurveTo(205,104,252,139,300,160);g.lineTo(300,400);g.closePath();
  g.fillStyle=linear(g,0,75,0,292,'#f9f5ff','#e6e4ff','#c0c8fc');g.fill();
  // low wisps
  puff(g,-218,234,102,c,1);puff(g,239,243,120,c,1);
  puff(g,-151,252,83,c,1);puff(g,146,257,89,c,1);
  puff(g,-20,302,134,c,1);
  g.globalCompositeOperation='destination-in';
  g.fillStyle=linear(g,-330,0,330,0,[0,'#0000'],[.16,'#000'],[.84,'#000'],[1,'#0000']);g.fillRect(-330,0,660,410);
  return g.canvas;
}
export function sky(g,L) {
  const {w,h,R,cy,my}=L,half=w/2,edge=Math.min(half,233);
  const random=seed(232634);
  g.fillStyle=linear(g,0,0,0,h,
    [0,'#141642'],[.2,'#22256a'],[.45,'#38469d'],[.64,'#5f72cc'],[.78,'#ab9cdd'],[1,'#f0bddc']);
  g.fillRect(-half,0,w,h);
  g.save();g.globalCompositeOperation='screen';g.globalAlpha=.20;
  glow(g,-80,my,360,'#6b68eb');glow(g,320,my-92,390,'#645bd9');
  g.restore();
  // Distant lights only. Keep text and sight line quiet.
  sparks=[];drifting=[];
  for(let i=0;i<Math.round(w*h/3150);i++){
    const x=(random()-.5)*w, y=h*random()*.83;
    if(Math.abs(x)<156 && Math.abs(y-h*.145)<41 || Math.abs(x)<21&&y>my+R&&y<cy)continue;
    const a=.21+random()*.65, s=.32+random()**3*1.22;
    if(random()<.23)sparks.push({x,y,r:s*1.24,a,p:random()*TAU,speed:1+random()*1.7});
    else {g.globalAlpha=a;disc(g,x,y,s,random()<.35?'#ffd690':'#fff9e8');}
  }
  g.globalAlpha=1;
  for(const [fx,fy,r,a] of stars){
    if(Math.abs(fx)*edge<half-7)
      sparks.push({x:fx*edge,y:fy*h,r,a,p:random()*TAU,speed:1.35+random()*.9,big:true});
  }
  for(let i=0;i<Math.floor(w/40);i++)drifting.push({x:(random()-.5)*w,y:random(),r:random()*.95+.6,p:random()*TAU});
  // Layered cloud banks at the horizon
  bank(g,w,h,edge,cy/h+.016,42,83,50,['#c2b4ed','#9c9ce3','#8186d7'],836);
  bank(g,w,h,edge,cy/h+.075,48,98,43,['#efdbf7','#c4b7ee','#969ae5'],440);
  bank(g,w,h,edge,cy/h+.134,47,103,41,['#ffeef9','#d2d0fa','#a6aaed'],654);
  bank(g,w,h,edge,cy/h+.228,78,116,52,['#f4eaff','#d4d4fa','#bdc4f8'],478);
  const fade=linear(g,0,cy+16,0,h,'#d0cafa00','#c2c9fc');
  g.fillStyle=fade;g.fillRect(-half,cy+16,w,h-cy+1);
  bed=makeBed(Math.min(L.scale,2.3));
  const f=surface(580,580);
  f.fillStyle=radial(f,290,290,290,[0,'#fde99377'],[.32,'#ffdf8580'],[.385,'#ffda7a44'],[.52,'#ffc3751f'],[.78,'#ffad690a'],[1,'#ffc07600']);
  f.fillRect(0,0,580,580);haze=f.canvas;
}
export function seat(g,L,t,bounce,catHere){
  g.save();g.translate(0,L.cy+Math.sin(t*1.7)*2.3+bounce-30);
  g.drawImage(bed,-330,0,660,410);
  g.globalAlpha=catHere;
  g.translate(0,33);g.scale(1,.21);
  disc(g,0,0,100,radial(g,0,0,100,'#726dbaa3','#8681cb50','#918ece00'));
  g.restore();
}
export function starlight(g,L,t,calm){
  const {cy,w}=L;
  for(const s of sparks){
    const wave=Math.cos(t*s.speed+s.p);
    if(s.big){
      g.globalAlpha=.83+.16*wave;
      star(g,s.x,s.y,s.r*(1+.16*wave),s.r>6?'#ffdf8d':'#fff2cf',s.a+.08*wave);
    }else{
      g.globalAlpha=s.a*(.63+.37*wave);disc(g,s.x,s.y,s.r,'#fcf1dd');
    }
  }
  for(const s of drifting){
    const dy=(t*.032+s.y)%1, a=Math.sin(dy*Math.PI);
    g.globalAlpha=.63*a;
    disc(g,s.x+Math.cos(s.p+t*.6)*9,cy+3-dy*215,s.r,'#ffefaf');
  }
  g.globalAlpha=1;
  if(calm)return;
  const life=((t+3.3)%11)/1.22;
  if(life<1){
    g.save();g.globalAlpha=.76*Math.sin(life*Math.PI)**2;
    const x=Math.min(302,w*.65)-life*173,y=L.my-204+life*91;
    const tail=linear(g,x,y,x+84,y-44,'#fff3ca','#fbdac900');
    stroke(g,'M'+x+' '+y+' l84 -44',tail,1.5);
    star(g,x,y,3.5,'#fff5d2',.3);g.restore();
  }
}
export function aura(g,x,y,amount=1,scale=1){
  g.save();g.globalAlpha*=amount;
  g.globalCompositeOperation='screen';
  const z=290*scale;
  g.drawImage(haze,x-z,y-z,z*2,z*2);
  g.restore();
}
