import {rand} from './art.js';
export const read=(key,alt)=>{try{return localStorage.getItem('moon.cat.'+key)??alt}catch{return alt}};
export const save=(key,v)=>{try{localStorage.setItem('moon.cat.'+key,String(v))}catch{}};
let ctx,master,noise;
export let sound=read('sound','yes')==='yes';
export function unlock(){
  if(!sound)return;
  try{
    if(!ctx){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return;
      ctx=new Audio();master=ctx.createGain();master.gain.value=.53;master.connect(ctx.destination);
      const n=Math.floor(ctx.sampleRate*.21);
      noise=ctx.createBuffer(1,n,ctx.sampleRate);
      const arr=noise.getChannelData(0);
      for(let i=0;i<n;i++)arr[i]=Math.random()*2-1;
    }
    if(ctx.state!=='running')ctx.resume().catch(()=>{});
  }catch{ctx=null;}
}
export function toggle(){
  sound=!sound;save('sound',sound?'yes':'no');
  unlock();
  if(ctx)master.gain.setTargetAtTime(sound?.53:0,ctx.currentTime,.008);
  if(sound)chime(880,.17,.19);
}
function voice(hz,end,dur,amp,type='sine',offset=0,attack=.007){
  if(!sound||!ctx)return;
  const t=ctx.currentTime+offset,osc=ctx.createOscillator(),gain=ctx.createGain();
  osc.type=type;
  osc.frequency.setValueAtTime(hz,t);
  osc.frequency.exponentialRampToValueAtTime(end,t+dur*.78);
  gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(amp,t+attack);
  gain.gain.exponentialRampToValueAtTime(.0001,t+dur);
  osc.connect(gain);gain.connect(master);osc.start(t);osc.stop(t+dur+.02);
}
function chime(freq,dur,vol,delay=0){
  voice(freq,freq*.997,dur,vol,'sine',delay);
  voice(freq*2.02,freq*2,dur*.5,vol*.22,'sine',delay);
}
function snap(when,freq,vol){
  if(!ctx||!sound||!noise)return;
  let t=ctx.currentTime+when,n=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
  n.buffer=noise;filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=.8;
  n.playbackRate.value=rand(.8,1.33);
  gain.gain.setValueAtTime(vol,t);gain.gain.exponentialRampToValueAtTime(.001,t+.095);
  n.connect(filter);filter.connect(gain);gain.connect(master);n.start(t);n.stop(t+.1);
}
export function sfx(event,n=0){
  switch(event){
    case 'ready': voice(260,393,.12,.14);break;
    case 'jump': voice(218,840,.29,.19,'sine',0,.025);voice(140,490,.22,.07,'triangle',.028,.025);break;
    case 'yum':{
      voice(323,104,.15,.36,'triangle');
      snap(.005,1120,.48);snap(.036,2380,.35);snap(.073,1380,.22);
      const hz=[523.25,659.25,783.99,880,1046.5,987.77,783.99,880][n%8];
      chime(hz,.58,.2,.09);chime(hz*1.5,.39,.075,.14);break;
    }
    case 'empty':voice(346,212,.25,.17,'triangle');break;
    case 'land': voice(141,69,.19,.19);snap(0,270,.14);break;
    case 'lost': chime(392,.24,.2);chime(329.63,.28,.16,.14);chime(261.63,.47,.17,.29);break;
    case 'end':
      [523.25,659.25,783.99,1046.5,1318.51,1567.98].forEach((f,i)=>chime(f,.88,.17,i*.093+.25));
      voice(720,1080,.28,.11,'triangle',.98,.065);
      voice(1060,684,.45,.097,'triangle',1.115,.024);
      break;
  }
}
