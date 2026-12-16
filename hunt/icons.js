import {powers} from './run.js?v=3';
const shapes={
 cats:'M5 15Q1 11 4 2L10 6H15L20 2L21 11Q21 17 15 17M8 10v1m6-1v1 M10 16L11 10L16 14L21 13L26 10L27 18Q26 27 16 25Q10 24 10 16M15 18v1m7-1v1',
 big:'M9 5H3v6m22 0V5h-6M3 17v6h6m10 0h6v-6M8 14a6 6 0 1 0 12 0a6 6 0 1 0-12 0',
 burst:'M14 2l3 8 8-4-4 8 6 5-9 1-3 6-4-7-9 3 5-8-5-6 9 2z',
 pair:'M9 2L11 9L17 11L11 13L9 20L7 13L1 11L7 9ZM21 13L23 18L27 19L23 21L21 26L19 21L15 19L19 18Z',
 up:'M5 24V15m8 9V11m8 13V5m-5 5 5-5 5 5M3 8l3-3 3 3',
 bolt:'M16 2L4 16h9l-2 10 13-15h-9z',
 ray:'M12 2L9 26h10L16 2ZM3 10l3 2m16 5 3-2M3 20h2M23 6h2',
 sun:'M8 14a6 6 0 1 0 12 0a6 6 0 1 0-12 0M14 1v3m0 20v3M1 14h3m20 0h3M5 5l2 2m14 14 2 2M5 23l2-2M21 7l2-2',
 pie:'M13 3Q3 4 3 14a11 11 0 0 0 22 0H13ZM17 2q8 0 9 9h-9zM7 15v1m6 4h1',
 fish:'M2 14Q9 2 20 12l6-5v14l-6-5Q9 26 2 14ZM8 13v1m4-4q3 4 0 8',
 clock:'M4 13a10 10 0 1 1 2 9M4 8v6l6-1m4-4v6l4 2',
 note:'M10 20V7l14-4v14m-14 3a4 3.5 0 1 1-8 0 4 3.5 0 1 1 8 0m14-3a4 3.5 0 1 1-8 0 4 3.5 0 1 1 8 0M10 11l14-4',
 magnet:'M4 4H10V15a4 4 0 0 0 8 0V4h6v11a10 10 0 0 1-20 0ZM4 10h6m8 0h6',
 paw:'M7 17Q14 8 21 17Q27 26 15 24Q1 26 7 17M3 12a2 3 0 1 0 4 0a2 3 0 1 0-4 0M9 6a2 3 0 1 0 4 0a2 3 0 1 0-4 0M16 6a2 3 0 1 0 4 0a2 3 0 1 0-4 0M22 12a2 3 0 1 0 4 0a2 3 0 1 0-4 0',
 tri:'M4 14l10-10 10 10M4 21l10-10 10 10M10 24l4-4 4 4',
 fang:'M3 6q11-7 22 0l-3 13-4-9-4 15-4-15-4 9ZM10 10h8',
 nova:'M14 2v6m0 12v6M2 14h6m12 0h6M5 5l5 5m8 8 5 5M5 23l5-5m8-8 5-5M12 14h4m-2-2v4',
 star:'M14 2l4 8 8 1-6 6 1 9-7-5-8 5 2-9-6-6 8-1z',
 bag:'M4 10h20l1 11q0 4-5 4H8q-5 0-5-4ZM9 12V8a5 5 0 0 1 10 0v4M11 17l3 3 3-3',
 heart:'M14 25C-9 9 8-3 14 8C21-3 37 9 14 25Z',
 sound:'M3 10H8L14 5V23L8 18H3ZM18 10q4 4 0 8m4-12q8 8 0 16',
 mute:'M3 10H8L14 5V23L8 18H3ZM19 11l6 6m0-6-6 6'
};
export const svg=k=>'<svg aria-hidden="true" viewBox="0 0 28 28" fill="'+(k==='heart'?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2"><path d="'+shapes[k]+'"/></svg>';
export const icon=id=>'<span class="icon f'+powers[id][3]+'">'+svg(powers[id][2])+'</span>';
