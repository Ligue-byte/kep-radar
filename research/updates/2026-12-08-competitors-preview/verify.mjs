import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {competitors} from '../../../src/data/competitors.js';
import {competitorReviewPages} from '../../../scripts/lib/competitor-review-pages.mjs';
const dir='research/updates/2026-12-08-competitors-preview';
const data=JSON.parse(fs.readFileSync(`${dir}/candidate-competitors.json`));
const expected={osnovanie:['9 280 ₽','КЭП для ЕГАИС','4 850 ₽','Основание подтвердило аккредитацию','Базовые тарифы и комплектация опубликованы в открытом каталоге.','интеграторы автоперевыпуска — 50 %'],tenzor:['Saby подключает бизнес к ЭДО через Госключ'],taxcom:['Скидки при открытии счёта в Альфа-Банке','20 % на КЭП · 30 % на ЭДО или ЭПД','Translogistica Ural 2026'],astral:['4 500 ₽','Астрал Отчет 5.0 + Астрал Доверенность','1 000 ₽ · 5 МЧД в подарок','Доки','КЭП с токена применяется на смартфоне','Астрал восстановил сервисы после сбоя']};
const report=[];
for(const page of competitorReviewPages){
  const html=fs.readFileSync(page.file,'utf8');
  assert.equal(html,fs.readFileSync(page.legacy,'utf8'));
  const code=html.match(/<script>([\s\S]*?)<\/script>/)[1];new vm.Script(code);
  const listeners=[],cards=new Map(),buttons=new Map(),panels=new Map();
  const groups={base:{cards:[],columns:Math.min(data[page.slug].productsV2.baseOffers.length,3)},other:{cards:[],columns:data[page.slug].productsV2.otherOffers.length===4?2:Math.min(data[page.slug].productsV2.otherOffers.length,3)}};
  for(const group of Object.values(groups))group.querySelectorAll=()=>group.cards;
  const app={innerHTML:'',querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){}};
  const addonKey=page.slug+'-addons',addonPanel={hidden:true},addonButton={dataset:{productAddonsToggle:addonKey},setAttribute(){}};
  const document={querySelector:s=>s==='#app'?app:s===`[data-product-addons-panel="${addonKey}"]`?addonPanel:panels.get(s.match(/^\[data-product-panel="([^"]+)"\]$/)?.[1])??null,querySelectorAll:s=>s==='[data-product-card]'?[...cards.values()]:s==='[data-product-index]'?[...buttons.values()]:s==='[data-product-panel]'?[...panels.values()]:[],addEventListener(type,fn){if(type==='click')listeners.push(fn);},documentElement:{style:{setProperty(){}}},body:{classList:{add(){},remove(){}}}};
  const context=vm.createContext({document,window:{addEventListener(){},scrollTo(){}},location:{hash:'#competitor/'+page.slug,href:'file:///preview.html'},history:{replaceState(){}},URL,URLSearchParams,TextEncoder,Intl,requestAnimationFrame(){},setTimeout(){},clearTimeout(){},console});
  vm.runInContext(code,context,{timeout:5000});
  for(const text of expected[page.slug])assert.ok(app.innerHTML.includes(text),`${page.slug}: ${text}`);
  for(const match of app.innerHTML.matchAll(/data-product-card="([^"]+)"/g)){
    const key=match[1],group=key.startsWith('base-')?groups.base:groups.other,index=group.cards.length,classes=new Set();
    const card={classList:{contains:x=>classes.has(x),add:x=>classes.add(x),remove:x=>classes.delete(x)},closest:s=>s==='.product-card-grid'?group:null,getBoundingClientRect:()=>({top:Math.floor(index/group.columns)*400}),insertAdjacentElement(where,panel){assert.equal(where,'afterend');panel.after=key;}};
    cards.set(key,card);group.cards.push(card);
  }
  for(const m of app.innerHTML.matchAll(/data-product-panel="([^"]+)"/g))panels.set(m[1],{hidden:true,classList:{add(){}}});
  for(const m of app.innerHTML.matchAll(/data-product-index="([^"]+)"/g)){const key=m[1];assert.ok(panels.has(key));buttons.set(key,{dataset:{productIndex:key},closest:s=>s==='[data-product-card]'?cards.get(key):null});}
  const click=(selector,button)=>listeners.forEach(fn=>fn({target:{closest:s=>s===selector?button:null}}));
  for(const [key,button]of buttons){click('[data-product-index]',button);assert.equal(panels.get(key).hidden,false);assert.ok(panels.get(key).after);click('[data-product-index]',button);assert.equal(panels.get(key).hidden,true);}
  if(data[page.slug].productsV2.addons?.length){assert.ok(app.innerHTML.includes(`data-product-addons-toggle="${addonKey}"`));click('[data-product-addons-toggle]',addonButton);assert.equal(addonPanel.hidden,false);click('[data-product-addons-toggle]',addonButton);assert.equal(addonPanel.hidden,true);}
  for(let i=0;i<data[page.slug].events.length;i++){const detail=vm.runInContext(`competitorEventDetails(competitors.${page.slug}.events[${i}], 'test')`,context);assert.ok(detail.includes('signal-panel-content')); const encoded=String(data[page.slug].events[i].details??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c])); assert.ok(detail.includes(encoded));}
  if(page.slug==='astral'){assert.ok(!app.innerHTML.includes('Астрал объявил расширение платных ЭПД'));assert.ok(app.innerHTML.includes('Бессрочно · подключение через регионального представителя.'));assert.ok(app.innerHTML.includes('Доки — сервис ГК'));}
  assert.deepEqual(data[page.slug].reputation,competitors[page.slug].reputation);
  assert.deepEqual(data[page.slug].presenceV2?.reputation,competitors[page.slug].presenceV2?.reputation);
  report.push({file:page.file,sha256:crypto.createHash('sha256').update(html).digest('hex'),renderedCharacters:app.innerHTML.length,productDisclosures:buttons.size,eventDetails:data[page.slug].events.length,reputationPreserved:true});
}
assert.equal(fs.readFileSync('src/data/competitors.js','utf8'),fs.readFileSync('research/updates/2026-12-10-comparison-review/canonical-after.js','utf8'));
fs.writeFileSync(`${dir}/verification.json`,JSON.stringify({pages:report,sourceUnchanged:true,published:false,browser:'Full JavaScript executed with DOM fixtures; no visual browser QA or workaround of prior local-file browser restriction.'},null,2)+'\n');
console.log(JSON.stringify(report));
