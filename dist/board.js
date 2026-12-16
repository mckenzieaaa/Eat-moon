// There is no percentage threshold. A cell is either still in the picture
// or it was covered by the player's teeth. Each cell is half a design pixel.
export const RES=2, HALF=144, SIZE=2*HALF, N=SIZE*RES;
const C=N/2, coord=i=>(i+.5-C)/RES;
const stamps=new Map();
function spans(poly,fn){
  for(let row=0;row<N;row++){
    const y=coord(row),cuts=[];
    for(let i=0,j=poly.length-1;i<poly.length;j=i++){
      const [x0,y0]=poly[i],[x1,y1]=poly[j];
      if((y0>y)!==(y1>y))cuts.push(x0+(y-y0)*(x1-x0)/(y1-y0));
    }
    cuts.sort((a,b)=>a-b);
    for(let i=0;i+1<cuts.length;i+=2){
      const x=Math.max(0,Math.ceil(C+cuts[i]*RES-.5)),end=Math.min(N,Math.ceil(C+cuts[i+1]*RES-.5));
      if(x<end)fn(row*N+x,row*N+end);
    }
  }
}
export function biteStamp(radius){
  if(stamps.has(radius))return stamps.get(radius);
  const circles=[[0,0,radius*59/63]];
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,r=radius*44/63;
    circles.push([Math.cos(a)*r,Math.sin(a)*r,radius*22/63]);
  }
  // Compact row intervals retain the same scalloped outline as the art.
  const rows=[],limit=Math.ceil(radius*1.06*RES);
  for(let j=-limit;j<limit;j++){
    const y=(j+.5)/RES,segments=[];
    for(const [cx,cy,r] of circles){
      const dx=Math.sqrt(r*r-(y-cy)**2);
      if(!(dx>0))continue;
      const x0=Math.ceil((cx-dx)*RES-.5),x1=Math.floor((cx+dx)*RES-.5)+1;
      if(x1>x0)segments.push([x0,x1]);
    }
    segments.sort((a,b)=>a[0]-b[0]);
    let current;
    for(const [l,r] of segments){
      if(current&&l<=current[2])current[2]=Math.max(r,current[2]);
      else {current=[j,l,r];rows.push(current)}
    }
  }
  const stamp={circles,rows};stamps.set(radius,stamp);return stamp;
}
export class Board{
  constructor(level){
    this.level=level;this.mask=new Uint8Array(N*N);
    const {solid,holes=[]}=level.geometry;
    for(const path of solid)spans(path,(a,b)=>this.mask.fill(1,a,b));
    for(const path of holes)spans(path,(a,b)=>this.mask.fill(0,a,b));
    this.remaining=this.initial=this.mask.reduce((a,b)=>a+b,0);
    this.stamp=biteStamp(level.radius);
    this.shots=0;this.marks=[];this.specks=[];
    this.queue=new Int32Array(this.initial);this.visited=new Uint8Array(N*N);
  }
  get left(){return this.remaining/this.initial}
  get moves(){return this.level.limit-this.shots}
  get status(){
    if(this.remaining===0)return 'won';
    return this.moves===0?'lost':'playing';
  }
  local(x,y,m){
    const dx=x-m.x,dy=y-m.y,c=Math.cos(m.a),s=Math.sin(m.a);
    return {x:c*dx+s*dy,y:c*dy-s*dx};
  }
  world(p,m){
    const c=Math.cos(m.a),s=Math.sin(m.a);
    return {x:m.x+p.x*c-p.y*s,y:m.y+p.x*s+p.y*c};
  }
  // Empty attempts cost one turn, including when the center is on an old mark.
  // Covering even the very tip of a fragment removes exactly that part.
  take(mark){
    if(this.status!=='playing')return null;
    this.shots++;
    const result=this.cut(mark);
    if(result.hit)this.findSpecks();
    return result;
  }
  // A night turn may contain multiple cuts, but still costs only one bite.
  cut(mark,stamp=this.stamp){
    const x=Math.round(mark.x*RES),y=Math.round(mark.y*RES);
    const crumbs=[];let removed=0;
    for(const [v,l,r] of stamp.rows){
      const row=C+y+v;
      if(row<0||row>=N)continue;
      const start=Math.max(0,C+x+l),end=Math.min(N,C+x+r);
      for(let u=start,i=row*N+start;u<end;u++,i++){
        if(!this.mask[i])continue;
        this.mask[i]=0;
        if(!(removed++%53))crumbs.push({x:coord(u),y:coord(row)});
      }
    }
    this.remaining-=removed;
    this.marks.push({x:x/RES,y:y/RES});
    return {hit:removed>0,removed,portion:removed/this.initial,crumbs};
  }
  findSpecks(){
    // Only point out the small islands. This pass never erases cells.
    this.specks=[];
    if(!this.remaining)return;
    const {mask,visited,queue}=this;
    visited.fill(0);
    for(let i=0;i<mask.length;i++){
      if(!mask[i]||visited[i])continue;
      let end=1;queue[0]=i;visited[i]=1;
      let xMin=N,xMax=0,yMin=N,yMax=0;
      for(let k=0;k<end;k++){
        const idx=queue[k],x=idx%N,y=(idx/N)|0;
        if(x<xMin)xMin=x;if(x>xMax)xMax=x;
        if(y<yMin)yMin=y;if(y>yMax)yMax=y;
        for(let j=0;j<4;j++){
          const p=idx+(j===0?-1:j===1?1:j===2?-N:N);
          if(mask[p]&&!visited[p]){visited[p]=1;queue[end++]=p}
        }
      }
      if(end<RES*RES*510||Math.min(xMax-xMin,yMax-yMin)<RES*10){
        const mid=queue[end>>1],x=coord(mid%N),y=coord(Math.floor(mid/N));
        if(!this.specks.some(q=>Math.hypot(q.x-x,q.y-y)<22))this.specks.push({x,y});
      }
    }
  }
}
