// A level's silhouette is defined once in local coordinates. Each contour is
// rasterized at the same resolution as the edible layer in board.js.
const TAU=Math.PI*2;
const polar=(a,d)=>[Math.cos(a)*d,Math.sin(a)*d];
function oval(x,y,rx,ry=rx,tilt=0){
  const c=Math.cos(tilt),s=Math.sin(tilt);
  return Array.from({length:200},(_,i)=>{
    const a=TAU*i/200,dx=Math.cos(a)*rx,dy=Math.sin(a)*ry;
    return [x+c*dx-s*dy,y+s*dx+c*dy];
  });
}
function curve(start,...segments){
  const pts=[start];
  for(const [x1,y1,x2,y2,x3,y3] of segments){
    const [x,y]=pts.at(-1);
    for(let i=1;i<=36;i++){
      const b=i/36,a=1-b;
      pts.push([a*a*a*x+3*a*a*b*x1+3*a*b*b*x2+b*b*b*x3,a*a*a*y+3*a*a*b*y1+3*a*b*b*y2+b*b*b*y3]);
    }
  }
  return pts;
}
function roundedStar(n,outer,inner){
  const ends=Array.from({length:n*2},(_,i)=>polar(i*Math.PI/n-Math.PI/2,i%2?inner:outer));
  const points=[];
  for(let i=0;i<ends.length;i++){
    const [x,y]=ends[i],l=ends[(i+ends.length-1)%ends.length],r=ends[(i+1)%ends.length];
    const f=i%2 ? .25 : .21;
    for(let j=0;j<=10;j++){
      const u=j/10,a=(1-u)**2*f,b=u*u*f;
      points.push([x*(1-a-b)+a*l[0]+b*r[0],y*(1-a-b)+a*l[1]+b*r[1]]);
    }
  }
  return points;
}
function flower(n){
  return Array.from({length:360},(_,i)=>{
    const a=i*TAU/360, petal=(1-Math.cos((a+Math.PI/2)*n))/2;
    return polar(a,112-43*petal**2.4);
  });
}
const heart=curve([0,-58],[-44,-122,-115,-91,-110,-30],[-106,27,-44,70,-9,98],[-3,103,3,103,9,98],[44,70,106,27,110,-30],[115,-91,44,-122,0,-58]);
const cat=curve([-100,-19],[-107,-73,-101,-112,-82,-105],[-68,-101,-51,-83,-39,-73],[-15,-82,15,-82,39,-73],[51,-83,68,-101,82,-105],[101,-112,107,-73,100,-19],[134,69,53,96,0,94],[-53,96,-134,69,-100,-19]);
const pad=curve([-56,12],[-35,-33,35,-33,56,12],[93,50,76,100,32,88],[12,83,-12,83,-32,88],[-76,100,-93,50,-56,12]);
const cloud=curve([-77,65],[-140,60,-145,-21,-77,-31],[-47,-112,53,-102,69,-34],[135,-34,153,58,84,65],[44,73,-47,71,-77,65]);
const rounds=(...balls)=>({solid:balls.map(b=>oval(...b)),balls});
const shapes={
  full:rounds([0,0,105]),
  heart:{solid:[heart]},
  crescent:{...rounds([0,0,110]),holes:[oval(51,-32,86)]},
  twins:rounds([-58,4,69],[79,-14,49]),
  star:{solid:[roundedStar(5,128,66)]},
  ring:{...rounds([0,0,111]),holes:[oval(0,0,49)]},
  paw:{solid:[pad,oval(-89,-17,22,30,-.48),oval(89,-17,22,30,.48),oval(-36,-69,25,34,-.18),oval(36,-69,25,34,.18)]},
  trio:rounds([0,-65,53],[-62,44,51],[62,44,51]),
  cloud:{solid:[cloud]},
  flower:{solid:[flower(5)]},
  orbit:rounds([-60,-52,45],[60,-52,45],[-60,52,45],[60,52,45]),
  cat:{solid:[cat]},
};
// name, shape, flavor, bite radius, budget, motion, movement speed
const course=[
  ['奶黄月','full',0,63,10,'drift',.83],
  ['蜜桃心','heart',1,61,9,'swing',.84],
  ['薄荷弯月','crescent',2,56,9,'turn',.79],
  ['双子月','twins',3,57,8,'turn',.94],
  ['流心星','star',0,57,8,'turn',1.05],
  ['草莓甜圈','ring',1,58,9,'wave',1.12],
  ['小猫爪','paw',3,53,9,'swing',1.24],
  ['三星伴月','trio',2,56,10,'turn',1.16],
  ['蜜糖云','cloud',0,56,9,'wave',1.35],
  ['樱花酥','flower',1,53,10,'turn',1.35],
  ['四季月','orbit',2,53,9,'turn',1.46],
  ['晚安小猫','cat',3,56,11,'swing',1.55],
];
export const CHAPTER=course.length;
function random(seed){
  let x=seed>>>0;
  return ()=>((x=(Math.imul(1664525,x)+1013904223)>>>0)/4294967296);
}
function order(chapter){
  const list=course.map((_,i)=>i);
  if(!chapter)return list;
  const roll=random(Math.imul(chapter,0x45d9f3b));
  // Keep one anchor at the end of each chapter. No immediate repeats.
  for(let i=list.length-2;i>0;i--){
    const j=Math.floor(roll()*(i+1));[list[i],list[j]]=[list[j],list[i]];
  }
  return list;
}
export function levelFor(number){
  const chapter=Math.floor((number-1)/CHAPTER),index=order(chapter)[(number-1)%CHAPTER];
  let [name,shape,color,radius,limit,travel,speed]=course[index];
  const randomize=random(Math.imul(number,0x5646f1a9));
  let direction=index%2?1:-1,phase=0;
  if(chapter){
    color=(color+chapter+Math.floor(randomize()*3))%4;
    speed=Math.min(1.95,1.12+.12*Math.min(chapter,5)+.36*randomize());
    direction=randomize()<.5?-1:1;phase=randomize()*TAU;
    travel=['drift','swing','wave','turn'][Math.floor(randomize()*4)];
    if(travel===course[index][5])travel='loop';
  }
  const geometry=shapes[shape];
  const extent=Math.ceil(Math.max(...geometry.solid.flat().map(([x,y])=>Math.hypot(x,y))));
  return {number,name,color,shape,radius,limit,travel,speed,direction,phase,extent,geometry};
}
export function poseAt(level,motion,height,reduced=false){
  const {direction:d,travel,speed,phase,extent}=level;
  const k=motion*speed,a=reduced ? .32 : 1;
  const ramp=1-Math.exp(-2*motion),maxX=Math.min(55,170-extent),maxY=Math.min(21,141-extent);
  const z=k+phase;
  let x=Math.sin(z),y=Math.sin(1.35*z),angle=0;
  switch(travel){
    case 'turn': angle=k*.49+.08*Math.sin(1.3*k);x*=.58;break;
    case 'swing': angle=.32*Math.sin(z*1.4);y=Math.cos(z*2);break;
    case 'wave': x=.7*Math.sin(z)+.3*Math.sin(2*z);y=Math.sin(1.7*z);angle=k*.2;break;
    case 'loop': x=Math.cos(z);y=Math.sin(z);angle=.7*Math.sin(z*.86);break;
    default:angle=.16*k;x*=.72;y*=.55;
  }
  return {x:a*d*ramp*maxX*x,y:height+a*(2.8*Math.sin(motion*1.52)+ramp*maxY*y),a:a*d*angle*ramp};
}
