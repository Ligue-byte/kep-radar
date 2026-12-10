import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {competitors} from '../../../src/data/competitors.js';
const dir='research/updates/2026-12-08-taxcom-astral-followup';
const saved=JSON.parse(await fs.readFile(`${dir}/approval-table.json`,'utf8'));
const grid=saved.sheets.find(s=>s.properties.title==='Такском').data[0];
const live=grid.rowData.filter(r=>r.values?.[0]?.userEnteredValue?.numberValue);
const rows=JSON.parse(await fs.readFile('research/updates/2026-12-08-competitors-preview/review-rows.json','utf8'));
for(const r of live){const n=r.values[0].userEnteredValue.numberValue;assert.equal(r.values[5].userEnteredValue.stringValue,'Согласовано');assert.equal(r.values[3].userEnteredValue.stringValue,rows.find(x=>x.item.numberValue===n).after);}
const candidate=JSON.parse(await fs.readFile('research/updates/2026-12-08-competitors-preview/candidate-competitors.json','utf8')).taxcom;
const profile=structuredClone(competitors.taxcom);
profile.productsV2.promotions=candidate.productsV2.promotions;
profile.productsV2.promotionsCheck=candidate.productsV2.promotionsCheck;
delete profile.productsV2.promotionsEmptyNote;
profile.presenceV2.events=candidate.presenceV2.events;
profile.asOf='2026-12-08';
assert.equal(profile.presenceV2.events.filter(e=>e.title==='Translogistica Ural 2026').length,1);
assert.deepEqual(profile.presenceV2.reputation,competitors.taxcom.presenceV2.reputation);
let text=await fs.readFile('src/data/competitors.js','utf8');
if(!await fs.stat(`${dir}/before-competitors.js`).catch(()=>null))await fs.writeFile(`${dir}/before-competitors.js`,text);
const start=text.indexOf('{',text.indexOf('  taxcom:'));let depth=0,quote=null,escaped=false,end=-1;
for(let i=start;i<text.length;i++){const c=text[i];if(quote){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c===quote)quote=null;continue;}if(c==='"'||c==="'"||c==='`')quote=c;else if(c==='{')depth++;else if(c==='}'&&--depth===0){end=i+1;break;}}
assert.ok(start>=0&&end>start);
await fs.writeFile('src/data/competitors.js',text.slice(0,start)+JSON.stringify(profile,null,2)+text.slice(end));
await fs.copyFile('src/data/competitors.js',`${dir}/canonical-after.js`);
console.log('Taxcom approved items 39 and 40 applied; reputation preserved.');
