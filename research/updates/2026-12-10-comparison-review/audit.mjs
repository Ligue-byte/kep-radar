import fs from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const dir='research/updates/2026-12-10-comparison-review';
await fs.mkdir(`${dir}/before`,{recursive:true});
const files=['competitors.js','kontur.js','comparison.js'];
const publicResults=await Promise.allSettled(files.map(async file=>{
  const url=`https://ligue-byte.github.io/kep-radar-site/src/data/${file}`;
  const response=await fetch(url,{signal:AbortSignal.timeout(15000)});assert.equal(response.status,200,`${url}: ${response.status}`);
  const text=await response.text();await fs.writeFile(`${dir}/before/published-${file}`,text);return {file,url,status:response.status};
}));
await fs.writeFile(`${dir}/public-fetch.json`,JSON.stringify(publicResults.map(r=>r.status==='fulfilled'?r.value:{error:String(r.reason)}),null,2));
if(publicResults.some(r=>r.status!=='fulfilled'))throw new Error('Public baseline unavailable; see public-fetch.json');
const inline=s=>s.replace(/^import[^;]+;\s*/gm,'').replace(/\bexport\s+/g,'');
const code=(await Promise.all(files.map(f=>fs.readFile(`${dir}/before/published-${f}`,'utf8')))).map(inline).join('\n');
const baseline=vm.runInNewContext(code+'\nJSON.stringify({comparison,competitors,kontur})',{}, {timeout:3000});
await fs.writeFile(`${dir}/published-baseline.json`,baseline);
for(const file of files)if(!await fs.stat(`${dir}/before/${file}`).catch(()=>null))await fs.copyFile(`src/data/${file}`,`${dir}/before/${file}`);
const {comparison}=await import('../../../src/data/comparison.js');
const old=JSON.parse(baseline).comparison;
const diffs=[];
for(const group of comparison.groups)for(const row of group.rows)for(const player of comparison.players){
  const a=old.groups.find(g=>g.key===group.key)?.rows.find(r=>r.key===row.key)?.cells[player.key];
  const b=row.cells[player.key];
  const changed=Object.keys({...a,...b}).filter(k=>JSON.stringify(a?.[k])!==JSON.stringify(b?.[k]));
  if(changed.length)diffs.push({group:group.title,row:row.product,player:player.name,fields:changed,before:a,after:b});
}
const capabilities=[];
for(const row of comparison.capabilityRows)for(const p of comparison.players){const a=old.players.find(x=>x.key===p.key)?.profile.functionalityV2[row.group][row.key],b=p.profile.functionalityV2[row.group][row.key];if(JSON.stringify(a)!==JSON.stringify(b))capabilities.push({row:row.title,key:row.key,player:p.name,before:a,after:b});}
await fs.writeFile(`${dir}/audit-before.json`,JSON.stringify({priceCells:comparison.groups.reduce((n,g)=>n+g.rows.length*comparison.players.length,0),priceChanges:diffs,capabilityCells:comparison.capabilityRows.length*comparison.players.length,capabilityChanges:capabilities,analyses:comparison.groups.map(g=>({block:g.title,before:old.groups.find(x=>x.key===g.key)?.analysis,after:g.analysis}))},null,2));
console.log(JSON.stringify({priceChanges:diffs.map(d=>({group:d.group,row:d.row,player:d.player,fields:d.fields,before:d.before.priceDisplay,after:d.after.priceDisplay})),capabilityChanges:capabilities.map(d=>({row:d.row,player:d.player,before:d.before.status,after:d.after.status}))}));
