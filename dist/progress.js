import {CHAPTER,levelFor} from './levels.js';
import {read,save} from './audio.js';
const KEY='journey.2';

export function loadProgress(){
  const fresh={current:1,open:1,best:{},marks:[]};
  try{
    const data=JSON.parse(read(KEY,'null'));
    if(!Number.isSafeInteger(data?.open)||data.open<1||!data.best||typeof data.best!=='object')return fresh;
    if(!Number.isSafeInteger(data.current)||data.current<1||data.current>data.open)return {...fresh,open:data.open,current:data.open,best:data.best};
    const n=levelFor(data.current).limit;
    if(!Array.isArray(data.marks)||data.marks.length>=n||!data.marks.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)))data.marks=[];
    return data;
  }catch{return fresh}
}
export function checkpoint(progress,board){
  const n=board.level.number;
  if(board.status==='won'){
    progress.best[n]=Math.min(progress.best[n]||Infinity,board.shots);
    progress.open=Math.max(progress.open,n+1);
    progress.current=n+1;
  }else progress.current=n;
  progress.marks=board.status==='playing'?board.marks.slice():[];
  save(KEY,JSON.stringify(progress));
}
const sparkle='<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M10 1.7Q11 -.2 12 1.7L14.7 7L20 7.8Q22.3 8.1 20.6 9.8L16.7 13.8L17.6 19.3Q17.9 21.4 16 20.4L11 17.8L6 20.4Q4.1 21.4 4.4 19.3L5.3 13.8L1.4 9.8Q-.3 8.1 2 7.8L7.3 7Z" fill="currentColor"/></svg>';
export function rating(level,used){
  const count=used?Math.min(3,level.limit-used+1):0;
  return '<span class="rating" aria-label="'+count+' 星">'+sparkle.repeat(count)+'<span class="dim">'+sparkle.repeat(3-count)+'</span></span>';
}
function miniature(level){
  const {solid,holes=[]}=level.geometry;
  let d='',outer='';
  for(const part of [...solid,...holes]){
    const path='M'+part.filter((_,i)=>!(i%3)).map(([x,y])=>Math.round(x)+' '+Math.round(y)).join('L')+'Z';
    if(solid.includes(part))outer+=path;
    d+=path;
  }
  const c=['#ffdf87','#ffadba','#87ebd6','#d4adff'][level.color];
  const clip='rim'+level.number;
  return '<svg class="mini" aria-hidden="true" viewBox="-144 -144 288 288"><clipPath id="'+clip+'"><path d="'+outer+'"/></clipPath><path clip-path="url(#'+clip+')" fill-rule="evenodd" fill="'+c+'" d="'+d+'"/></svg>';
}
export function setupPicker(progress,current,onPick){
  const $=id=>document.getElementById(id),panel=$('picker');
  let page=0;
  const render=()=>{
    const start=page*CHAPTER+1;
    $('range').textContent=start+' – '+(start+CHAPTER-1);
    $('prior').disabled=!page;$('next').disabled=start+CHAPTER>progress.open;
    $('pages').hidden=progress.open<=CHAPTER;
    $('tiles').replaceChildren();
    for(let i=start;i<start+CHAPTER;i++){
      const level=levelFor(i),best=progress.best[i],item=document.createElement('button');
      item.type='button';item.disabled=i>progress.open;
      const locked=item.disabled;
      item.setAttribute('aria-label','第 '+i+' 关 '+level.name+'，'+(locked?'未解锁':best?'最佳 '+best+' 口':'限 '+level.limit+' 口'));
      if(i===current())item.setAttribute('aria-current','step');
      item.innerHTML=miniature(level)+'<b>'+i+'</b>'+(best?rating(level,best):locked?'<svg class="lock" viewBox="0 0 16 16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="M4 8V5a4 4 0 1 1 8 0V8"/><rect x="2" y="7" width="12" height="8" rx="2" fill="currentColor"/></svg>':'<small>限 '+level.limit+' 口</small>');
      item.onclick=()=>{panel.close();onPick(i)};
      $('tiles').append(item);
    }
  };
  $('prior').onclick=()=>{page--;render()};
  $('next').onclick=()=>{page++;render()};
  $('close').onclick=()=>panel.close();
  panel.addEventListener('click',e=>{if(e.target===panel)panel.close()});
  return ()=>{page=Math.floor((current()-1)/CHAPTER);render();panel.showModal()};
}
