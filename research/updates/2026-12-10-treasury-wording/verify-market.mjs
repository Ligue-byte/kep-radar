import fs from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
for(const file of ['preview/Market.html','Market.html']){
 const html=await fs.readFile(file,'utf8');
 const code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 const app={innerHTML:'',addEventListener(){}};
 const document={querySelector:s=>s==='#app'?app:null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},documentElement:{style:{setProperty(){}}},body:{classList:{add(){},remove(){}}}};
 const ctx=vm.createContext({document,window:{addEventListener(){},scrollTo(){}},location:{hash:'#comparison',href:'file:///review.html'},history:{replaceState(){}},URL,URLSearchParams,TextEncoder,Intl,requestAnimationFrame(){},setTimeout(){},clearTimeout(){},console});
 vm.runInContext(code,ctx,{timeout:5000});
 vm.runInContext('marketPeriodsController.mount=()=>{};marketMchdController.mount=()=>{};marketSignalsController.mount=()=>{};renderMarket();',ctx);
 const cards=app.innerHTML.match(/<div class="share-cards">([\s\S]*?)<\/div>/)[1];
 assert.ok(cards.includes('<strong>5,0% → 5,1%</strong>'));
 assert.ok(cards.includes('<strong>13,1% → 14,1%</strong>'));
 assert.equal((cards.match(/role="tooltip"/g)||[]).length,2);
 const visible=cards.replace(/<span role="tooltip">[\s\S]*?<\/span>/g,'');
 assert.ok(!visible.includes('п.п.'));
 assert.ok(cards.includes('Изменение доли: +0,07 п.п.'));
 assert.ok(cards.includes('Изменение доли: +1,1 п.п.'));
 const signal=JSON.parse(vm.runInContext('JSON.stringify(marketSignalsData.events.find(e=>e.id==="treasury-fee-2027-2029"))',ctx));
 assert.ok(signal.description.includes('Платная выдача предусмотрена на 2027–2029 годы.'));
 assert.ok(app.innerHTML.includes('14,900 млн')&&app.innerHTML.includes('17,700 млн'));
 console.log(file+': runtime, share rounding, tooltip-only deltas, totals and Treasury wording verified.');
}
