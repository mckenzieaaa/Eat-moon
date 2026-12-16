import {disc,oval,star,linear,glow,seed,TAU} from '../dist/art.js';
import {kitten} from '../dist/kitten.js';
const rng=seed(723),stars=Array.from({length:73},()=>[rng()*390,140+rng()*380,rng()*3+1]);
export function box(g,x,y,w,h,r,c){
 g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
}
export function sky(g,t,k){
 const colors=[['#211c4a','#584ca1','#ed9cba'],['#622d66','#e77982','#ffd994'],['#0c244b','#28788e','#9bf4cd']][k];
 g.fillStyle=linear(g,0,90,0,508,...colors);g.fillRect(0,0,390,780);
 for(const [x,y,r] of stars)star(g,x,y,r*(1+.35*Math.sin(t*2+x)),'#ffedc8');
}
export function room(g,t,h,pet){
 const [k,p,l,f,c]=h.wear;
 const rect=(...a)=>box(g,...a),el=(...a)=>oval(g,...a);
 const path=(d,color)=>{g.fillStyle=color;g.fill(new Path2D(d))};
 g.fillStyle=linear(g,0,0,0,780,'#251e44','#5d4779','#392643');g.fillRect(0,0,390,780);
 for(let i=0;i<390;i+=26)rect(i,0,2,550,1,'#fff4d709');
 for(const [x,y,w,r,col] of [[22,172,346,173,'#281d40'],[27,178,336,168,'#b27470'],[34,185,322,161,'#673d56'],[41,192,308,154,'#251f45']])rect(x,y,w,332,[r,r,0,0],col);
 g.save();g.beginPath();g.roundRect(48,200,294,310,[147,147,0,0]);g.clip();sky(g,t,k);
 glow(g,228,299,101,'#ffdd8a77');disc(g,228,299,47,'#ffde95');disc(g,225,296,44,'#fff2bf');
 for(const [x,y,r] of [[207,287,8],[220,277,4],[242,315,6]])disc(g,x,y,r,'#ffdb96aa');
 for(let i=0;i<3;i++){
  const x=(t*(2+i)+i*122)%490-50,y=358+i*24;
  for(const [dx,dy,r] of [[-35,0,21],[0,-6,32],[30,0,19]])el(x+dx,y+dy,r,r*.45,'#ffdeb639')
 }
 for(let i=0;i<12;i++){
  const x=i*31,y=430+Math.sin(i*5)*24;
  rect(x,y,35,126,2,'#443767');path('M'+(x-4)+' '+y+'l21 -20 22 20Z','#372d59');
  for(let j=0;j<3;j++)rect(x+9,y+8+j*18,7,9,2,j===i%3?'#ffd898':'#665380')
 }
 path('M0 474Q88 414 175 487Q280 424 390 464V520H0Z','#2f274b');
 g.restore();
 for(const x of [106,278])rect(x,240,6,270,2,'#513657');
 rect(41,380,308,7,2,'#603f60');
 for(let i=0;i<11;i++){
  const x=12+i*36.6,y=184+Math.sin(i*.314)*55;
  if(i) {g.strokeStyle='#372340';g.lineWidth=2;g.beginPath();g.moveTo(x-36.6,184+Math.sin((i-1)*.314)*55);g.lineTo(x,y);g.stroke()}
  glow(g,x,y,16,'#ffce8266');disc(g,x,y,3.8,'#ffedab')
 }
 g.save();g.translate(74,203);g.rotate(.05*Math.sin(t));rect(-1,0,2,118,1,'#fbd493');glow(g,0,118,62,'#ffc56366');
 if(l===0)star(g,0,117,23,'#ffde88',.2,true);
 if(l===1)path('M10 92A26 26 0 1 0 22 134Q-14 133 10 92','#ffc26a');
 if(l===2){for(let i=-2;i<3;i++)rect(i*8,122,3,26+6*Math.sin(t*3+i),2,'#bdefff');rect(-25,97,50,31,[25,25,6,6],'#85e8ef');disc(g,-10,108,5,'#fff9')}
 g.restore();
 rect(0,507,390,273,0,linear(g,0,507,0,770,'#c78478','#724767','#382946'));
 for(let y=535;y<780;y+=45)rect(0,y,390,2,1,'#481f4145');
 rect(10,505,370,15,7,'#71394f');rect(11,499,368,13,6,'#edac83');
 el(319,541,42,8,'#46294366');
 for(let i=-2;i<=2;i++){
  g.save();g.translate(315,508);g.rotate(i*.41+.035*Math.sin(t*2+i));rect(-1,-59,3,60,2,'#63968e');
  el(8,-29,8,19,'#65b39b',.65);
  if(!f)el(0,-57,12,24,i%2?'#85d3ad':'#62a693');
  if(f===1)rect(-10,-69,20,21,[10,10,4,4],'#fff1d9');
  if(f===2)star(g,0,-59,13,'#ffda71',t*.4,true);
  g.restore()
 }
 rect(292,501,46,40,[3,3,14,14],'#cc685d');rect(287,498,56,12,5,'#ffab85');star(g,315,524,9);
 el(190,594,146,29,'#2d193f66');
 const cols=[['#fff1d6','#d79491'],['#ffb0c4','#cf5a8a'],['#b9e7c5','#478d88']][p];
 el(190,572,130,41,cols[1]);el(190,563,131,39,cols[0]);el(190,560,96,27,'#62406022');
 const y=563-Math.sin(pet*Math.PI)*28;
 kitten(g,t,{x:190,y,scale:1.13,gold:c===1,happy:pet>0,look:Math.sin(t*.8)*.7});
 if(c===2){g.save();g.translate(190,y-122);g.rotate(-.12);path('M-21 0L-26 -25L-10 -15L0 -32L12 -15L24 -26L20 0Z','#ffca60');disc(g,0,-10,5,'#f27780');g.restore()}
 if(pet>0)star(g,234,y-151,14,'#ffe099',t,true)
}
