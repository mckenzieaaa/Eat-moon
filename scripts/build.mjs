// This game has a small, fixed set of dependency-free modules. Keep their
// mutable bindings (sound and the active palette) live in one lexical scope.
import {readFileSync,writeFileSync} from 'node:fs';
import {Script} from 'node:vm';
const root=new URL('../',import.meta.url);
const read=name=>readFileSync(new URL('dist/'+name,root),'utf8');
const order=['art','levels','board','palette','sky','moon','kitten','audio','home','progress','share','game'];
const code=order.map(name=>{
  let code=read(name+'.js').replace(/^import .*?;\s*$/gm,'').replace(/^export /gm,'');
  if(name==='levels')code='const {levelFor,poseAt,CHAPTER}=(()=>{\n'+code+'\nreturn {levelFor,poseAt,CHAPTER};\n})();';
  return '// '+name+'.js\n'+code.trim();
}).join('\n\n');
const wrapped="(()=>{\n'use strict';\n"+code+"\n})();";
new Script(wrapped);
const html=read('index.html')
  .replace(/^<link rel="modulepreload".*?>\n/gm,'')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+read('style.css')+'</style>')
  .replace('<script type="module" src="game.js"></script>',()=>'<script>\n'+wrapped+'\n</script>');
if(/(?:src|href)="(?!data:)/.test(html))throw new Error('Unbundled resource');
writeFileSync(new URL('index.html',root),html);
