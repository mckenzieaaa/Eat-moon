import {tone,tones} from './palette.js';
import {disc,oval,linear,radial,star,TAU,seed,surface} from './art.js';
import {N,RES,SIZE,HALF} from './board.js';
export const RADIUS=105;
function bake(g){
  const s=seed(198),r=RADIUS;
  disc(g,0,0,r,linear(g,0,-r,0,r,tone(0,'#fffcdc'),tone(2,'#ffdf86'),tone(5,'#f8a74f')));
  disc(g,-.5,-3,r-3,radial(g,-36,-51,159,tone(1,'#fff6b7'),[.43,tone(2,'#ffe894')],[.78,tone(3,'#ffda71')],[.97,tone(4,'#ffbd56')],[1,tone(4,'#ffc064')]));
  disc(g,0,-1,r-1,radial(g,0,-1,r-1,[0,'#fff2b800'],[.93,'#fff2b800'],[.979,'#ffeca64f'],[1,'#fffbd0c4']));
  // Small pools of warm light in the craters
  function crater(x,y,rx,ry,angle,opacity){
    g.save();g.translate(x,y);g.rotate(angle);g.globalAlpha=opacity;
    oval(g,.3,1.7,rx+.1,ry,tone(0,'#fff5ba'));
    oval(g,0,-.4,rx,ry,linear(g,0,-ry,0,ry,tone(5,'#eda551'),tone(3,'#ffca63'),tone(3,'#ffd87c')));
    oval(g,.5,.5,rx*.86,ry*.78,linear(g,0,-ry,0,ry,tone(3,'#ffc35c'),tone(2,'#ffdf8c52')));
    g.restore();
  }
  crater(-58,-46,17,12,-.78,.65);
  crater(-35,-62,6.4,5.4,-.46,.54);
  crater(-64,-20,4,3.2,-.46,.6);
  crater(54,-56,10,6,.83,.55);
  crater(61,20,5.4,5.1,-.58,.56);
  crater(43,43,18,14,-.64,.74);
  crater(19,58,7.3,6,-.26,.59);
  crater(72,39,6.3,4.1,-.99,.65);
  crater(-54,56,12,8.5,.92,.50);
  crater(-69,33,4.2,3.7,.78,.5);
  crater(1,-80,4.4,2.9,0,.47);
  // Dapple and tiny flecks are baked only once.
  for(let i=0;i<730;i++){
    const a=s()*TAU,d=Math.sqrt(s())*99,x=Math.cos(a)*d,y=Math.sin(a)*d;
    const rr=s()**3*1.45+.24;
    g.globalAlpha=.045+s()*.21;disc(g,x,y,rr,s()<.5?tone(5,'#e88428'):'#ffffdc');
  }
  g.globalAlpha=1;
  g.lineCap='round';
  for(const [a,b,w] of [[3.74,4.02,3.2],[4.09,4.15,2.6],[5.55,5.79,2.2],[2.48,2.69,1.8]]){
    g.beginPath();g.arc(0,0,98,a,b);g.lineWidth=w;g.strokeStyle='#fff9c6bf';g.stroke();
  }
}
function notch(g,stamp,p,pad,color){
  for(const [x,y,r] of stamp.circles)disc(g,x+p.x,y+p.y,r+pad,color);
}
let texture,mask,preview,stencil,active,halo;
function paintTexture(level){
  const g=surface(SIZE,SIZE,RES);
  g.translate(HALF,HALF);
  // Each satellite has its own highlights and craters.
  const {balls,solid,holes=[]}=level.geometry;
  for(const [x,y,r] of balls||[[0,0,level.extent*1.12]]){
    g.save();g.translate(x,y);g.scale(r/RADIUS,r/RADIUS);bake(g);g.restore();
  }
  if(!balls||holes.length){
    const rim=linear(g,0,-108,0,102,tones[0],tones[1],tones[5]);
    for(const points of [...(!balls?solid:[]),...holes]){
      g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.closePath();
      g.lineJoin='round';g.lineWidth=12;g.strokeStyle=tones[3]+'74';g.stroke();
      g.lineWidth=6;g.strokeStyle=rim;g.stroke();
      g.lineWidth=2;g.strokeStyle=tones[0]+'dc';g.stroke();
    }
  }
  return g.canvas;
}
export function bakeMoon(moon){
  if(active!==moon){
    active=moon;texture=paintTexture(moon.level);
    if(!mask){
      mask=surface(SIZE,SIZE,RES);mask.translate(HALF,HALF);
      preview=surface(SIZE,SIZE,RES);preview.translate(HALF,HALF);
      stencil=mask.createImageData(N,N);halo=surface(240,240);
    }
  }
  // The rendered alpha and the win check read the exact same material.
  const data=stencil.data;
  for(let i=0;i<moon.mask.length;i++)data[i*4+3]=moon.mask[i]*255;
  mask.putImageData(stencil,0,0);
  mask.globalCompositeOperation='source-in';
  mask.drawImage(texture,-HALF,-HALF,SIZE,SIZE);
  mask.globalCompositeOperation='source-atop';
  for(const p of moon.marks)notch(mask,p.stamp||moon.stamp,p,3.8,tone(1,'#fff1a1'));
  for(const p of moon.marks)notch(mask,p.stamp||moon.stamp,p,2.6,tone(5,'#f7ad51'));
  mask.globalCompositeOperation='source-over';
  if(moon.remaining){
    halo.clearRect(0,0,240,240);
    halo.save();
    // Cache a shape-shaped soft glow; never leave a disk in an eaten hole.
    halo.shadowColor=tones[2];halo.shadowOffsetX=300;
    for(const blur of [8,27,49]){
      halo.shadowBlur=blur;halo.globalAlpha=blur===8 ? .3 : .4;
      halo.drawImage(mask.canvas,48-300,48,144,144);
    }
    halo.restore();
  }
}
export function showMoon(g,moon,m,t,offset,aim,lost=false){
  if(!moon.remaining)return;
  g.save();g.translate(m.x,m.y);g.rotate(m.a);g.scale(1+offset,1-offset);
  if(moon.shots||moon.level.shape!=='full'){
    g.save();g.globalCompositeOperation='screen';g.globalAlpha=.7;
    g.drawImage(halo.canvas,-240,-240,480,480);g.restore();
  }
  g.drawImage(mask.canvas,-HALF,-HALF,SIZE,SIZE);
  if(aim) {
    preview.clearRect(-HALF,-HALF,SIZE,SIZE);
    for(const point of aim.cuts||[moon.local(aim.x,aim.y,m)]){
      const p={...point};
      p.x=Math.round(p.x*RES)/RES;p.y=Math.round(p.y*RES)/RES;
      notch(preview,p.stamp||moon.stamp,p,0,'#fffce2');
    }
    preview.globalCompositeOperation='destination-in';
    preview.drawImage(mask.canvas,-HALF,-HALF,SIZE,SIZE);
    preview.globalCompositeOperation='source-over';
    g.globalAlpha=.55+.06*Math.cos(t*6);
    g.drawImage(preview.canvas,-HALF,-HALF,SIZE,SIZE);g.globalAlpha=1;
  }
  if(!moon.shots){
    const a=.82+.18*Math.cos(t*3);
    if(moon.level.shape==='full'){
      star(g,-85,-59,12*a,'#fffbe1',.17);
      star(g,-99,-44,4.7*a,'#ffffed',.08);
      star(g,93,47,8.3*(1.7-a),'#fff7ce',-.16);
    }else{
      const contour=moon.level.geometry.solid[0];
      const [x,y]=contour[Math.floor(contour.length*.6)];
      star(g,x,y,10*a,'#fffbe1',.17);
      const q=moon.level.geometry.solid.at(-1),r=q[Math.floor(q.length*.16)];
      star(g,r[0],r[1],6*(1.77-a),'#fff7ce',-.16);
    }
  }
  // Highlight tiny pieces, including a lone half-pixel cell. The highlight
  // carries no collision area of its own and never clears the piece.
  for(const p of moon.specks){
    g.save();g.translate(p.x,p.y);g.rotate(-m.a);
    const wave=.5+.5*Math.sin(t*4.8);
    const color=lost?'#ffd3b4':'#fff8be';
    g.strokeStyle=color;g.lineWidth=1.65;g.globalAlpha=.56+.34*wave;
    g.beginPath();g.arc(0,0,12+wave*3,0,TAU);g.stroke();
    g.globalAlpha=.9;
    disc(g,0,0,2.2,color);
    star(g,10+wave*2,-9,4.5,color,.15);
    g.restore();
  }
  g.restore();
}
