import fs from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {market} from '../../../src/data/market.js';
import {kontur} from '../../../src/data/kontur.js';
import {competitors} from '../../../src/data/competitors.js';
import {comparison} from '../../../src/data/comparison.js';
import {market as beforeMarket} from './before/market.js';
import {kontur as beforeKontur} from './before/kontur.js';
import {competitors as beforeCompetitors} from './before/competitors.js';
import {comparison as beforeComparison} from './before/comparison.js';
const files=[['Market.html','#market'],['Контур.html','#kontur'],['Основание.html','#competitor/osnovanie'],['Saby.html','#competitor/tenzor'],['Такском.html','#competitor/taxcom'],['Калуга Астрал.html','#competitor/astral'],['Сравнение УЦ.html','#comparison']];
const canonical=JSON.parse(JSON.stringify({market,kontur,competitors}));
const normalize=o=>JSON.parse(JSON.stringify(o,(k,v)=>k==='src'?'[embedded asset]':v));
const report=[];
for(const[file,route]of files){
 const html=await fs.readFile(file,'utf8'),preview=await fs.readFile('preview/'+file,'utf8');
 assert.equal(html,preview.replace('baseURL:new URL("../",location.href)','baseURL:new URL("./",location.href)'));
 assert.match(html.match(/<title>(.*?)<\/title>/s)[1],/ноябрь 2026/);
 const code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 const app={innerHTML:'',addEventListener(){}},document={querySelector:s=>s==='#app'?app:null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},documentElement:{style:{setProperty(){}}},body:{classList:{add(){},remove(){}}}};
 const ctx=vm.createContext({document,window:{addEventListener(){},scrollTo(){}},location:{hash:'#comparison',href:'file:///review.html'},history:{replaceState(){}},URL,URLSearchParams,TextEncoder,Intl,requestAnimationFrame(){},setTimeout(){},clearTimeout(){},console});
 vm.runInContext(code,ctx,{timeout:5000});
 const embedded=JSON.parse(vm.runInContext('JSON.stringify({market,kontur,competitors})',ctx));
 assert.deepEqual(normalize(embedded),normalize(canonical),file+' canonical data');
 if(route==='#market')vm.runInContext('marketPeriodsController.mount=()=>{};marketMchdController.mount=()=>{};marketSignalsController.mount=()=>{};',ctx);
 ctx.location.hash=route;vm.runInContext('render()',ctx,{timeout:5000});
 if(route==='#market'){
  assert.ok(app.innerHTML.includes('Рынок КЭП: что изменилось за январь–ноябрь 2026'));
  for(const c of market.conclusions){assert.ok(app.innerHTML.includes(c.fact));assert.ok(app.innerHTML.includes(c.implication));}
  const cards=app.innerHTML.match(/<div class="share-cards">([\s\S]*?)<\/div>/)[1];assert.ok(cards.includes('5,0% → 5,0%'));assert.ok(cards.includes('13,4% → 14,0%'));assert.equal((cards.match(/role="tooltip"/g)||[]).length,2);
 }
 if(['#kontur','#competitor/tenzor','#competitor/osnovanie'].includes(route)){
  assert.ok(app.innerHTML.includes('Январь–ноябрь 2025'));
  assert.ok(app.innerHTML.includes('База января–ноября 2025 рассчитана'));
  assert.ok(!app.innerHTML.includes('За январь–октябрь 2026 года Тензор выпустил'));
 }
 if(route==='#kontur')assert.ok(app.innerHTML.includes('815 → 978 тыс.'));
 if(route==='#competitor/tenzor')assert.ok(app.innerHTML.includes('406 → 516 тыс.'));
 if(route==='#competitor/osnovanie'){assert.ok(app.innerHTML.includes('417 тыс. → Нет данных'));assert.ok(!app.innerHTML.includes('Тензор выпустил'));}
 report.push({file,previewEqual:true,canonicalDataEqual:true,actualRouteRendered:true,novemberTitle:true});
}
// Price, product, functionality, presence/reputation and independent metrics remain unchanged.
for(const key of Object.keys(beforeKontur))if(!['marketComparison','methodologyV2'].includes(key))assert.deepEqual(kontur[key],beforeKontur[key],'Kontur '+key);
assert.deepEqual(kontur.marketComparison.categories,beforeKontur.marketComparison.categories);
for(const id of Object.keys(beforeCompetitors))for(const key of Object.keys(beforeCompetitors[id]))if(!(['osnovanie','tenzor'].includes(id)&&['marketComparison','methodologyV2',...(id==='osnovanie'?['events']:[])].includes(key)))assert.deepEqual(competitors[id][key],beforeCompetitors[id][key],id+' '+key);
const comparisonOutput=o=>JSON.parse(JSON.stringify(o,(k,v)=>k==='profile'?undefined:v));
assert.deepEqual(comparisonOutput(comparison),comparisonOutput(beforeComparison));
for(const key of['financials','mchd','demographics'])assert.deepEqual(market[key],beforeMarket[key]);
await fs.writeFile(new URL('./html-verification.json',import.meta.url),JSON.stringify({report,unrelatedDataPreserved:true},null,2)+'\n');
console.log('All seven actual routes and both HTML locations verified; unrelated prices, reputation and independent data unchanged.');
