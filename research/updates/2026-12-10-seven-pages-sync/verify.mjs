import fs from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {kontur} from '../../../src/data/kontur.js';
import {competitors} from '../../../src/data/competitors.js';
const files=['preview/Market.html','preview/Контур.html','preview/Основание.html','preview/Saby.html','preview/Такском.html','preview/Калуга Астрал.html','preview/Сравнение УЦ.html'];
const normalize=x=>JSON.parse(JSON.stringify(x,(key,value)=>key==='src'?'[embedded asset]':value));
const report=[];
for(const file of files){
 const html=await fs.readFile(file,'utf8'),code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 const app={innerHTML:'',addEventListener(){}},document={querySelector:s=>s==='#app'?app:null,querySelectorAll:()=>[],addEventListener(){},documentElement:{style:{setProperty(){}}},body:{classList:{add(){},remove(){}}}};
 const ctx=vm.createContext({document,window:{addEventListener(){},scrollTo(){}},location:{hash:'#comparison',href:'file:///review.html'},history:{replaceState(){}},URL,URLSearchParams,TextEncoder,Intl,requestAnimationFrame(){},setTimeout(){},clearTimeout(){},console});
 vm.runInContext(code,ctx,{timeout:5000});
 const embedded=JSON.parse(vm.runInContext('JSON.stringify({kontur,competitors})',ctx));
 assert.deepEqual(normalize(embedded.kontur),normalize(kontur),file+' Kontur source mismatch');assert.deepEqual(normalize(embedded.competitors),normalize(competitors),file+' competitor source mismatch');
 assert.ok(app.innerHTML.includes('Что такое Доки'));
 report.push({file,canonicalDataEqual:true,runtimePassed:true});
}
assert.deepEqual(kontur.productsV2.baseOffers.map(o=>o.tariffs.length),[9,11,5]);
for(const o of kontur.productsV2.baseOffers)assert.equal(new Set(o.tariffs.map(t=>t.name)).size,o.tariffs.length,'Duplicate tariffs');
assert.ok(!competitors.astral.events.some(e=>e.id==='astral-epd-paid-documents-2027-01'));
await fs.writeFile('research/updates/2026-12-10-seven-pages-sync/verification.json',JSON.stringify(report,null,2)+'\n');
console.log('All 7 HTML files execute and embed exactly the canonical Kontur and competitor data; no duplicate tariffs.');
