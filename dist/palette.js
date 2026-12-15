// Keep the background and the controls quiet. Only the moon, crumbs and
// the little cat that swallowed them take on the night's new flavor.
const flavors=[
  ['#fffce0','#fff5b3','#ffe58a','#ffd56e','#ffbd55','#f1a044'],
  ['#fff7ef','#ffe0d0','#ffbeb5','#ff9ea5','#f88297','#de6483'],
  ['#f4fffb','#cefff0','#95f4de','#6ce7dc','#50bcd4','#3594bb'],
  ['#fff9ff','#f6dcff','#e6bdff','#c999fc','#aa7ce3','#8f5ac4']
];
export let flavor=0, tones=flavors[0];
export function changeFlavor(i) {
  flavor=i%flavors.length;tones=flavors[flavor];
}
export const tone=(i,original)=>flavor?tones[i]:original;
