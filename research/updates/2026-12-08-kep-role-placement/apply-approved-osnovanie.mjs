import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const file='src/data/competitors.js';
let text=await fs.readFile(file,'utf8');
const approved=JSON.parse(await fs.readFile('research/updates/2026-12-08-competitors-preview/candidate-competitors.json','utf8')).osnovanie;
const start=text.indexOf('{',text.indexOf('  osnovanie:'));
let level=0,quote=null,escaped=false,end=-1;
for(let i=start;i<text.length;i++){
  const c=text[i];
  if(quote){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c===quote)quote=null;continue;}
  if(c==='"'||c==="'"||c==='`')quote=c;
  else if(c==='{')level++;
  else if(c==='}'&&--level===0){end=i+1;break;}
}
assert.ok(start>=0&&end>start);
await fs.writeFile(file,text.slice(0,start)+JSON.stringify(approved,null,2)+text.slice(end));
await fs.copyFile(file,'research/updates/2026-12-08-kep-role-placement/canonical-competitors-after.js');
console.log('All five approved Osnovanie proposals integrated into canonical profile.');
