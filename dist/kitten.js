import {tone} from './palette.js';
import {TAU,smooth,disc,oval,linear,radial,star,fill,stroke} from './art.js';

// Model origin is the spot between the front paws. The head and two ears
// move separately, so the blink, tail and gaze stay alive while aiming.
const head=new Path2D('M-64 -78 C-61 -101 -38 -110 -10 -109 Q-1 -114 3 -110 Q8 -114 12 -109 C38 -109 60 -98 65 -77 C72 -61 76 -48 71 -34 Q77 -30 67 -28 Q73 -24 61 -22 C50 -9 28 -7 0 -7 C-30 -7 -49 -8 -61 -22 Q-72 -24 -67 -28 Q-77 -30 -71 -34 C-77 -49 -71 -62 -64 -78Z');
const roundHead=new Path2D();roundHead.arc(0,-57,71,0,TAU);
const ear=new Path2D('M-67 -67 C-69 -84 -68 -115 -62 -127 C-58 -136 -50 -131 -42 -125 Q-29 -116 -18 -101Z');
const earPink=new Path2D('M-59 -83 Q-61 -102 -56 -116 C-54 -121 -51 -118 -47 -116 Q-36 -107 -33 -99Z');
const toe=new Path2D('M-16 0 C-16 -14 -11 -22 0 -22 C11 -22 16 -14 16 -1 C16 6 10 9 0 9 C-11 9 -16 6 -16 0Z');
const tuft=new Path2D('M-7 -106 Q-6 -95 0 -94 Q6 -95 7 -106');
function drawEar(g,s,t,gold,jump){
  g.save();g.scale(s,1);g.translate(-41,-90);
  const twitch=Math.pow(Math.max(0,Math.cos(t*1.97+s*2.21)),30)*Math.sin(t*29)*.135;
  g.rotate(-jump*.11+twitch+s*.018*Math.sin(t*2.2));g.translate(41,90);
  stroke(g,ear,gold?'#fff2af':'#8791e0',3);
  fill(g,ear,gold?linear(g,-57,-127,-41,-87,tone(1,'#ffe692'),tone(5,'#ec9e43')):
    linear(g,-58,-129,-44,-89,'#41447e','#1e2043','#121328'));
  fill(g,earPink,linear(g,-50,-115,-55,-87,gold?'#ff8b6f':'#ed96a2',gold?'#ffb477':'#b65882'));
  g.restore();
}
function eyes(g,side,look,blink,gold,happy,wide){
  g.save();g.translate(side*29,-58.5);
  if(happy||blink<.12){
    stroke(g,happy?'M-10 0 Q-.5 -12 10 0':'M-9 -1 Q0 6 9 -1',gold?'#533145':'#fff2bf',gold?4.4:3.4);
  }else{
    g.scale(1+wide*.15,blink*(1+wide*.14));
    const xx=look*4-side*1.1,yy=-3.1+wide*1.8;
    oval(g,0,1,13.4,16.4,'#090b1c');
    oval(g,0,0,13.1,16.2,linear(g,0,-15,0,15,'#fff4bf','#fff6cd','#ffdc83'));
    oval(g,xx,yy,8.1,12.7,'#0a0a1a');
    disc(g,xx-2.1,yy-5,3.2,'#fff');
    if(wide>.2)star(g,xx+1,yy,.6+wide*4.1,'#fff8af');
    else disc(g,xx+2,yy+5,1.1,'#fff6ce');
  }
  g.restore();
}
function paws(g,s,t,reach,gold){
  g.save();
  g.translate(s*(31+reach*28),-3-reach*(65+5*Math.cos(t*11+s)));
  g.rotate(s*(.11+reach*.42));g.scale(1+.04*reach,1+.22*reach);
  stroke(g,toe,gold?tone(5,'#eea047'):'#0e1129',2.6);
  fill(g,toe,gold?linear(g,0,-21,0,6,tone(1,'#fff0a4'),tone(3,'#ffc45a')):linear(g,0,-21,0,9,'#282a50','#181933','#1e203e'));
  stroke(g,'M-5 7 Q-6 3 -5 0 M5 7 Q6 3 5 0',gold?tone(5,'#eea14d'):'#0a0c20',2);
  if(reach>.32){
    g.globalAlpha*=smooth((reach-.32)/.6);
    oval(g,0,-3,6,4.7,'#f79297');
    for(let i=-1;i<2;i++)oval(g,i*6,-12+Math.abs(i)*1.4,2.4,2.7,'#fbb6b4');
  }
  g.restore();
}
function tail(g,t,gold,air){
  g.save();
  g.translate(47,-10);if(gold)g.scale(.82,.87);g.rotate(.09*Math.sin(t*2.1)+air*.75);
  const tip=55+Math.sin(t*2.8)*7,top=-49+8*Math.cos(t*2.7),curl=tip-29;
  const path=new Path2D('M0 0 C36 7 60 -6 62 -25 C'+(tip+10)+' '+top+' '+curl+' '+(top+2)+' '+(curl+7)+' '+(top+16));
  stroke(g,path,gold?tone(0,'#ffed9b'):'#8388d3',20);
  stroke(g,path,gold?linear(g,0,-49,0,-2,tone(1,'#ffe984'),tone(5,'#f2a43e')):linear(g,0,-54,0,2,'#353562','#1e2041','#11132c'),17);
  g.restore();
}
function littleMouth(g,gold,open,lick,happy){
  const line=gold?'#703b3b':'#ffebcd';
  g.save();g.translate(0,-48);
  if(open>.15){
    g.scale(.32+.64*open,.3+open*.67);
    oval(g,0,3,25,19,'#ffe6b6');
    oval(g,0,3,23,16.8,'#561f3e');
    oval(g,0,12,14,6.4,'#ff91a1');
    for(const s of [-1,1]){
      g.save();g.scale(s,1);fill(g,'M9 -12 L13 -4 Q15 -2 17 -10Z','#fff9e7');g.restore();
    }
  }else{
    if(!happy){
      g.save();g.translate(1,6);g.rotate(-lick*.87);
      oval(g,0,2,5.75,5+lick*3.8,'#fa8595');
      stroke(g,'M.5 1 L.4 4','#db6277',1.2);g.restore();
    }
    stroke(g,'M-10 3 Q-6 9 0 2 Q6 9 10 3',line,2.5);
  }
  g.restore();
  if(open<.2)fill(g,'M-3.7 -49 Q-4.5 -52 0 -52 Q4.5 -52 3.7 -49 Q.4 -44 -3.7 -49Z',gold?'#a94943':'#ffb5ac');
}
function face(g,t,opt){
  const {gold=false,happy=false,open=0,look=0,focus=0}=opt;
  const period=(t+.83)%4.54;
  let blink=1-.99*Math.exp(-(((period-1.32)/.068)**2))-.976*Math.exp(-(((period-3.83)/.074)**2));
  if(open>.18)blink=1;
  g.save();g.translate(look*6,-focus*3+open*3);
  for(const s of [-1,1]){
    g.save();g.scale(s,1);
    oval(g,47,-40,10.4,5.4,gold?'#f39974':'#f38a9f',-.12);
    stroke(g,'M43 -41 l-1.1 2.6 M48 -41.5 l-1.1 2.6 M53 -42 l-1 2.6',gold?'#e27564':'#ffb6bd',1.45);
    if(!gold){
      stroke(g,'M61 -44 Q69 -49 79 -49 M61 -38 Q71 -37 78 -34','#181735',2.7);
    }
    g.restore();
    if(opt.sad){
      g.save();g.scale(s,1);
      stroke(g,'M18 -62 Q24 -55 37 -53','#fff0ba',3.4);
      fill(g,'M38 -52 Q30 -42 37 -41 Q44 -41 38 -52','#99d9ff');
      g.restore();
    }else{
      g.save();g.translate(open*s*6,-open*7);eyes(g,s,look,blink,gold,happy,focus);g.restore();
    }
  }
  const lick=Math.pow(Math.max(0,Math.cos(t*1.41)),22);
  if(opt.sad)stroke(g,'M-6 -37 Q0 -43 6 -37','#ffebcd',2.25);
  else littleMouth(g,gold,open,lick,happy);
  g.restore();
}
function charm(g,t,air){
  stroke(g,'M-38 -15 Q0 -5 38 -15','#b95457',5);
  g.save();g.translate(0,-10);g.rotate(.14*Math.sin(t*2.95)+air*.42);
  disc(g,0,1,2.8,'#ffa35b');
  star(g,0,7,9.2,'#c16d37',-.05,true);
  star(g,0,5,9,'#ffcf56',-.05,true);
  star(g,-1,3,4.5,'#ffef9d',-.05,true);g.restore();
}
export function kitten(g,t,opt) {
  const {x,y,scale=1,sx=1,sy=1,air=0,focus=0,gold=false,angle=0,fullness=0}=opt;
  g.save();g.translate(x,y);g.rotate(angle);g.scale(scale*sx,scale*sy);
  tail(g,t,gold,air);
  // Chest, behind the oversized head
  oval(g,0,-22,54+fullness*6,26,gold?tone(5,'#f2a743'):'#10112a');
  g.save();g.translate(0,(-1.45+1.4*Math.cos(3.43*t))*(1-air)+focus*3);
  const fur=radial(g,-9,-120,104,[0,'#40467f'],[.19,'#2b2e5a'],[.5,'#191b39'],[.82,'#111329'],[1,'#13142c']);
  const silhouette=gold?roundHead:head;
  g.save();
  if(gold)g.translate(0,-13);
  drawEar(g,-1,t,gold,air);drawEar(g,1,t,gold,air);
  g.restore();
  stroke(g,silhouette,gold?tone(0,'#ffeb97'):'#7d85cf',2.45);
  fill(g,silhouette,gold?radial(g,-19,-100,112,tone(1,'#fff4ad'),tone(2,'#ffe081'),tone(3,'#ffca5b')):fur);
  g.save();g.clip(silhouette);
  for(const s of [-1,1]){
    g.save();g.scale(s,1);
    if(!gold)stroke(g,'M53 -97 Q64 -90 68 -66','#5d609a',2);
    fill(g,'M65 -77 Q53 -71 63 -69 L72 -70 L70 -78Z M69 -66 Q55 -62 67 -59 L74 -60 L74 -66Z',gold?tone(5,'#efa547a6'):'#2c2c52');
    if(gold){
      oval(g,34,-91,9,6,tone(3,'#ffd16d'),.5);
      oval(g,48,-78,3,2,tone(4,'#f6b952'));
      oval(g,42,-22,7,4.5,tone(4,'#ffb04d'),-.6);
    }
    g.restore();
  }
  for(const i of [-1,0,1]){
    g.save();g.translate(i*14,(gold?-22:0)+Math.abs(i)*-11);g.scale(1,1-Math.abs(i)*.088);
    fill(g,tuft,gold?tone(3,'#ffce59'):'#2023469c');g.restore();
  }
  g.restore();
  face(g,t,opt);
  g.restore();
  if(gold){
    star(g,-47,-108,7,'#fffbe1',.17);
    star(g,64,-32,5.5,'#fffbe1',.06);
    g.translate(0,5);
  }
  charm(g,t,air);
  paws(g,-1,t,air,gold);paws(g,1,t,air,gold);
  g.restore();
}
