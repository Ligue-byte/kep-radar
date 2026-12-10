import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {comparison} from '../../../src/data/comparison.js';
const dir='research/updates/2026-12-10-comparison-review';
const baseline=JSON.parse(await fs.readFile(`${dir}/published-baseline.json`,'utf8')).comparison;
let priceCells=0;const priceGroups=[];
for(const group of comparison.groups){
 const old=baseline.groups.find(g=>g.key===group.key);
 const summary=group.rows.map(r=>`${r.product}: ${comparison.players.map(p=>`${p.name} — ${r.cells[p.key].priceDisplay||'—'}`).join('; ')}`).join('\n');
 for(const row of group.rows)for(const p of comparison.players){assert.deepEqual(JSON.parse(JSON.stringify(row.cells[p.key])),old.rows.find(r=>r.key===row.key).cells[p.key]);priceCells++;}
 assert.equal(group.analysis,old.analysis);priceGroups.push({key:group.key,title:group.title,summary,analysis:group.analysis});
}
const changedCapabilities=[];
for(const row of comparison.capabilityRows)for(const p of comparison.players){const old=baseline.players.find(x=>x.key===p.key).profile.functionalityV2[row.group][row.key],current=p.profile.functionalityV2[row.group][row.key];if(JSON.stringify(old)!==JSON.stringify(current))changedCapabilities.push({row:row.title,key:row.key,player:p.name,before:old,after:current});}
assert.equal(changedCapabilities.length,1);assert.equal(changedCapabilities[0].key,'nfc');assert.equal(changedCapabilities[0].player,'Калуга Астрал');
assert.equal(comparison.capabilityAnalysis,baseline.capabilityAnalysis);
const oldSources=new Set(baseline.methodology.sources.flatMap(g=>g.links.map(s=>s.href))),newSources=new Set(comparison.methodology.sources.flatMap(g=>g.links.map(s=>s.href)));
const report={checkedAt:'2026-12-10',publicSnapshot:'before/published-*.js',priceCells,priceGroups,capabilityCells:40,changedCapabilities,unchangedCapabilities:39,analysesChanged:false,addedSources:[...newSources].filter(x=>!oldSources.has(x)),removedSources:[...oldSources].filter(x=>!newSources.has(x))};
await fs.writeFile(`${dir}/audit-final.json`,JSON.stringify(report,null,2)+'\n');
const file='preview/Сравнение УЦ.html',html=await fs.readFile(file,'utf8');assert.equal(html,await fs.readFile('preview/Сравнение УЦ.html','utf8'));
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];new vm.Script(script);
const app={innerHTML:'',addEventListener(){}},listeners=[];
const document={querySelector:s=>s==='#app'?app:null,querySelectorAll:()=>[],addEventListener:(type,fn)=>listeners.push(fn),documentElement:{style:{setProperty(){}}},body:{classList:{add(){},remove(){}}}};
vm.runInNewContext(script,{document,window:{addEventListener(){},scrollTo(){}},location:{hash:'#comparison',href:'file:///comparison.html'},history:{replaceState(){}},URL,URLSearchParams,TextEncoder,Intl,requestAnimationFrame(){},setTimeout(){},clearTimeout(){},console},{timeout:5000});
assert.equal((app.innerHTML.match(/data-capability-player=/g)||[]).length,40);
const nfcRow=app.innerHTML.match(/<tr data-capability-row="nfc"[\s\S]*?<\/tr>/)[0];assert.match(nfcRow,/data-capability-player="astral" data-capability-status="conditional"/);assert.match(nfcRow,/Доки — добавление сертификата/);
assert.ok(app.innerHTML.includes('Базовые КЭП')&&app.innerHTML.includes('СКЗИ и носители'));
assert.ok(!app.innerHTML.includes('Астрал объявил расширение платных ЭПД'));
const marketHtml=await fs.readFile('preview/Market.html','utf8');
const marketScript=marketHtml.match(/<script>([\s\S]*?)<\/script>/)[1];
app.innerHTML='';
vm.runInNewContext(marketScript,{document,window:{addEventListener(){},scrollTo(){}},location:{hash:'#comparison',href:'file:///market.html'},history:{replaceState(){}},URL,URLSearchParams,TextEncoder,Intl,requestAnimationFrame(){},setTimeout(){},clearTimeout(){},console},{timeout:5000});
const marketNfc=app.innerHTML.match(/<tr data-capability-row="nfc"[\s\S]*?<\/tr>/)[0];
assert.match(marketNfc,/data-capability-player="astral" data-capability-status="conditional"/);
assert.equal((app.innerHTML.match(/data-capability-player=/g)||[]).length,40);
console.log(JSON.stringify({priceCells,capabilityCells:40,changedCapabilities:1,analysesChanged:false,addedSources:report.addedSources,standaloneRuntimePassed:true}));
