// All copies point to the public game. Never share a visitor's query string,
// saved moves or a local file path.
export function setupShare(pause,resume){
  const $=id=>document.getElementById(id),panel=$('sharePanel');
  const input=$('gameLink'),hint=$('shareHint'),initial=hint.textContent;
  const url=document.querySelector('meta[property="og:url"]').content;
  const data={title:document.title,text:'你能在 10 口内把月亮吃干净吗？',url};
  input.value=url;
  $('sendLink').hidden=typeof navigator.share!=='function';
  $('share').onclick=()=>{
    pause();hint.textContent=initial;input.hidden=true;
    panel.showModal();
  };
  $('closeShare').onclick=()=>panel.close();
  panel.addEventListener('click',e=>{if(e.target===panel)panel.close()});
  panel.addEventListener('close',resume);
  input.onclick=()=>input.select();
  $('copyLink').onclick=async()=>{
    try{
      await navigator.clipboard.writeText(url);
      input.hidden=true;hint.textContent='链接已复制，发给朋友吧';
    }catch{
      if(!panel.open)return;
      input.hidden=false;input.focus();input.select();
      hint.textContent='长按链接复制，或直接扫码';
    }
  };
  $('sendLink').onclick=async()=>{
    try{await navigator.share(data)}
    catch(error){
      if(error?.name!=='AbortError')hint.textContent='请复制链接，或直接扫码';
    }
  };
}
