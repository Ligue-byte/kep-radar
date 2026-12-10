import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
const dir='research/updates/2026-12-08-kontur-preview';
const file='preview/Контур.html';
const html=fs.readFileSync(file,'utf8');
assert.equal(html,fs.readFileSync('preview/Контур.html','utf8'));
const code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
new vm.Script(code);
const listeners=[];
const cards=new Map(),buttons=new Map(),panels=new Map();
const productGrids={base:{cards:[],columns:3},other:{cards:[],columns:3}};
for(const grid of Object.values(productGrids))grid.querySelectorAll=()=>grid.cards;
const app={innerHTML:'',querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){}};
const addonPanel={hidden:true};
const addonButton={dataset:{productAddonsToggle:'kontur-addons'},attributes:{},setAttribute(k,v){this.attributes[k]=v;}};
const doc={
  querySelector(selector){
    if(selector==='#app')return app;
    if(selector==='[data-product-addons-panel="kontur-addons"]')return addonPanel;
    const key=selector.match(/^\[data-product-panel="([^"]+)"\]$/)?.[1];
    return key?panels.get(key):null;
  },
  querySelectorAll(selector){
    if(selector==='[data-product-card]')return [...cards.values()];
    if(selector==='[data-product-index]')return [...buttons.values()];
    if(selector==='[data-product-panel]')return [...panels.values()];
    return [];
  },
  addEventListener(type,fn){if(type==='click')listeners.push(fn);},
  documentElement:{style:{setProperty(){}}},body:{classList:{add(){},remove(){}}}
};
vm.runInNewContext(code,{document:doc,window:{addEventListener(){},scrollTo(){}},location:{hash:'#kontur',href:'file:///kontur.html'},history:{replaceState(){}},URL,URLSearchParams,TextEncoder,Intl,requestAnimationFrame(){},setTimeout(){},clearTimeout(){},console},{timeout:5000});
assert.ok(app.innerHTML.includes('КЭП с ESMART для медработников'));
assert.ok(app.innerHTML.includes('product-card-grid-3'));
assert.ok(app.innerHTML.includes('IV кв. · окт–ноя 2026'));
assert.equal([...app.innerHTML.matchAll(/class="kontur-category-period"/g)].length,4);
assert.ok(app.innerHTML.includes('aria-controls="kontur-addons-panel"'));
for(const m of app.innerHTML.matchAll(/data-product-card="([^"]+)"/g)){
  const classes=new Set();
  const key=m[1],grid=key.startsWith('base-')?productGrids.base:productGrids.other,index=grid.cards.length;
  const card={classList:{contains:x=>classes.has(x),add:x=>classes.add(x),remove:x=>classes.delete(x)},closest:s=>s==='.product-card-grid'?grid:null,getBoundingClientRect:()=>({top:Math.floor(index/grid.columns)*400}),insertAdjacentElement:(where,panel)=>{assert.equal(where,'afterend');panel.afterCardKey=key;}};
  grid.cards.push(card);
  cards.set(key,card);
}
for(const m of app.innerHTML.matchAll(/data-product-panel="([^"]+)"/g))panels.set(m[1],{hidden:true,classList:{add(){}}});
for(const m of app.innerHTML.matchAll(/data-product-index="([^"]+)"/g)){
  const key=m[1];assert.ok(panels.has(key),key);
  buttons.set(key,{dataset:{productIndex:key},closest:s=>s==='[data-product-card]'?cards.get(key):null});
}
const click=(selector,button)=>listeners.forEach(fn=>fn({target:{closest:s=>s===selector?button:null}}));
for(const [key,button]of buttons){
  click('[data-product-index]',button);assert.equal(panels.get(key).hidden,false,key);
  const grid=key.startsWith('base-')?productGrids.base:productGrids.other;
  const selected=cards.get(key),top=selected.getBoundingClientRect().top;
  const row=grid.cards.filter(c=>c.getBoundingClientRect().top===top);
  assert.equal(cards.get(panels.get(key).afterCardKey),row.at(-1),'detail must follow the selected visual row');
  assert.equal(button.textContent,'Скрыть ↑');
  click('[data-product-index]',button);assert.equal(panels.get(key).hidden,true,key);
  assert.equal(button.textContent,'Подробнее ↓');
}
click('[data-product-addons-toggle]',addonButton);assert.equal(addonPanel.hidden,false);assert.equal(addonButton.attributes['aria-expanded'],'true');
click('[data-product-addons-toggle]',addonButton);assert.equal(addonPanel.hidden,true);assert.equal(addonButton.attributes['aria-expanded'],'false');
const report={file,sha256:crypto.createHash('sha256').update(html).digest('hex'),bytes:Buffer.byteLength(html),renderedCharacters:app.innerHTML.length,productDisclosuresOpenedAndClosed:buttons.size,addonDisclosureOpenedAndClosed:true,syntax:'passed',runtime:'full embedded script with DOM fixtures passed',visualBrowserQa:'not performed; local-file browser automation previously blocked',published:false};
fs.writeFileSync(`${dir}/verification.json`,JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report));
