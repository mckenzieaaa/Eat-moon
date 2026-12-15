export const TAU = Math.PI*2;
export const clamp = (x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const mix = (a,b,t)=>a+(b-a)*t;
export const smooth = t=>(t=clamp(t))*t*(3-2*t);
export const ease = t=>1-(1-clamp(t))**3;
export const rand = (a,b)=>a+Math.random()*(b-a);
export function seed(s) {
  return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
}
export function disc(g,x,y,r,color) {
  if (r<=0) return;
  g.fillStyle=color; g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
}
export function oval(g,x,y,rx,ry,color,a=0) {
  if(rx<=0||ry<=0) return;
  g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,a,0,TAU);g.fill();
}
export function fill(g,shape,color){
  g.fillStyle=color;g.fill(typeof shape==='string'?new Path2D(shape):shape);
}
export function stroke(g,shape,color,width){
  g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';
  g.stroke(typeof shape==='string'?new Path2D(shape):shape);
}
function stops(gradient,colors){
  colors.forEach((c,i)=>Array.isArray(c)?gradient.addColorStop(c[0],c[1]):gradient.addColorStop(i/(colors.length-1),c));
  return gradient;
}
export const linear=(g,x0,y0,x1,y1,...colors)=>stops(g.createLinearGradient(x0,y0,x1,y1),colors);
export const radial=(g,x,y,r,...colors)=>stops(g.createRadialGradient(x,y,0,x,y,r),colors);
export function glow(g,x,y,r,color){
  disc(g,x,y,r,radial(g,x,y,r,color,color.slice(0,7)+'00'));
}
const glint=new Path2D('M0 -1 C.12 -.24 .22 -.16 .78 0 C.22 .13 .11 .23 0 1 C-.11 .23 -.22 .13 -.78 0 C-.22 -.16 -.12 -.24 0 -1Z');
const starShape = new Path2D('M-.19 -.8 Q0 -1.18 .2 -.8 L.43 -.41 L.84 -.32 Q1.25 -.26 .91 .09 L.6 .39 L.64 .8 Q.67 1.2 .32 1 L0 .82 L-.38 1 Q-.78 1.18 -.68 .75 L-.6 .37 L-.9 .06 Q-1.23 -.26 -.79 -.34 L-.37 -.41 Z');
export function star(g,x,y,r,color='#fff6cc',angle=0,five=false){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(r,r); fill(g,five?starShape:glint,color);g.restore();
}
export function surface(w,h,s=1){
  const c=document.createElement('canvas');
  c.width=Math.round(w*s);c.height=Math.round(h*s);
  const g=c.getContext('2d');g.scale(s,s);
  return g;
}
export function grain(el){
  const g=surface(180,180),im=g.createImageData(180,180),r=seed(1721);
  for(let i=0;i<im.data.length;i+=4){
    const a=r()*255|0;im.data[i]=im.data[i+1]=im.data[i+2]=a;im.data[i+3]=255;
  }
  g.putImageData(im,0,0);el.style.backgroundImage='url('+g.canvas.toDataURL()+')';
}
