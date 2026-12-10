import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {competitors} from '../../../src/data/competitors.js';
const dir='research/updates/2026-12-08-saby-public-review';
const proposal=JSON.parse(await fs.readFile('research/updates/2026-12-08-competitors-preview/candidate-competitors.json','utf8')).tenzor.events.find(e=>e.id==='tenzor-goskey-edo-2026-11');
assert.ok(proposal);
const profile=structuredClone(competitors.tenzor);
const index=profile.events.findIndex(e=>e.id===proposal.id||e.title==='Saby автоматизирует подготовку электронной подписи к работе');
assert.ok(index>=0);profile.events[index]=proposal;
let text=await fs.readFile('src/data/competitors.js','utf8');
const start=text.indexOf('{',text.indexOf('  tenzor:'));
let level=0,quote=null,escaped=false,end=-1;
for(let i=start;i<text.length;i++){
  const c=text[i];
  if(quote){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c===quote)quote=null;continue;}
  if(c==='"'||c==="'"||c==='`')quote=c;
  else if(c==='{')level++;
  else if(c==='}'&&--level===0){end=i+1;break;}
}
assert.ok(start>=0&&end>start);
await fs.writeFile('src/data/competitors.js',text.slice(0,start)+JSON.stringify(profile,null,2)+text.slice(end));
await fs.copyFile('src/data/competitors.js',dir+'/canonical-after.js');
console.log('Approved Saby event applied; market scale text unchanged.');
