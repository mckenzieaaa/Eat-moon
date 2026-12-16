import {read,save} from './audio.js';
export const rooms=[
 ['窗景','蓝莓夜','蜜桃暮色','薄荷极光'],
 ['软垫','云朵白','草莓奶昔','抹茶布丁'],
 ['吊灯','小星星','琥珀月','水母灯'],
 ['盆栽','绿豆芽','铃兰','星星树'],
 ['猫咪','小黑猫','月光猫','小王冠']
];
export function cottage(){
 let data;
 try{data=JSON.parse(read('cottage.v1','null'))}catch{}
 return {stars:6,owned:[],wear:[0,0,0,0,0],best:{},...data};
}
export function reward(game,amount,score){
 const h=cottage();
 h.stars+=amount;
 h.best[game]=Math.max(h.best[game]||0,score);
 save('cottage.v1',JSON.stringify(h));
 return h;
}
export function decorate(i,j){
 const h=cottage(),key=i+'-'+j;
 if(!rooms[i]?.[j+1]||![0,1,2].includes(j))return;
 if(j&&!h.owned.includes(key)){
  const cost=j*(i===4?10:5);
  if(h.stars<cost)return;
  h.stars-=cost;h.owned.push(key)
 }
 h.wear[i]=j;save('cottage.v1',JSON.stringify(h));return h
}
