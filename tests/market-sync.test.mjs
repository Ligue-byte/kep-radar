import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {market} from '../src/data/market.js';import {marketSignalsData} from '../src/data/market-signals.js';import {marketPeriodsData} from '../src/data/market-periods.js';import {createMarketSignals} from '../src/market-signals.js';import {createMarketPeriods} from '../src/market-periods.js';import {buildDemographics} from '../scripts/lib/demographics.mjs';
const approved=JSON.parse(fs.readFileSync('research/updates/2026-12-07-market-feedback/approved-candidate-data.json'));
const novemberEditorial=JSON.parse(fs.readFileSync('research/market/editorial-2026-12-10-final-approved.json'));
test('working Market preserves approved conclusions and October NPD across demographic regeneration',()=>{
 assert.deepEqual(market.conclusions,novemberEditorial.conclusions);
 const history=JSON.parse(fs.readFileSync('research/demographics/history.json'));const next=buildDemographics(history,market.demographics);const npd=next.indicators[2];
 assert.equal(npd.current.replace(/\s/g,''),'17961088');assert.equal(npd.currentAsOf,'31.10.2026');assert.equal(npd.change,'+20,5%');assert.equal(npd.changeLabel,'г/г · к 31.10.2025');assert.equal(next.conclusion,approved.market.demographics.conclusion);assert.match(next.conclusion,/ИП и самозанятых растёт/);
});
test('working signal registry is the agreed five-card selection and retains historical events',()=>{
 assert.deepEqual(marketSignalsData.currentIds,approved.signals.currentIds.map(id=>id==='tbank-top10-october-2026'?'tbank-top10-november-2026':id));assert.equal(new Set(marketSignalsData.events.map(e=>e.id)).size,marketSignalsData.events.length);
 for(const old of approved.signals.events)assert.ok(marketSignalsData.events.some(e=>e.id===old.id));
 const treasury=marketSignalsData.events.find(e=>e.id==='treasury-fee-2027-2029');assert.equal(treasury.effectiveAt,'2027-04-01');assert.equal(treasury.meaning,approved.signals.events.find(e=>e.id===treasury.id).meaning);
});
test('combined signal renders its facts without editorial instruction or empty analysis panel',()=>{
 const handlers={},root={innerHTML:'',addEventListener:(name,fn)=>handlers[name]=fn};createMarketSignals(marketSignalsData).mount(root);
 handlers.click({target:{closest:s=>s==='[data-expand-events]'?{}:null}});
 handlers.click({target:{closest:s=>s==='[data-open-event]'?{dataset:{openEvent:'goskey-commercial-edo-2026-11'}}:null}});
 assert.match(root.innerHTML,/Saby/);assert.doesNotMatch(root.innerHTML,/Анонс сохраняем|<div class="analysis-note"><b><\/b><\/div>/);
});
test('IIT full name survives period data generation and its government slice explanation is retained',()=>{
 assert.equal(marketPeriodsData.entities.iit.fullName,'ИнфоТеКС Интернет Траст');
 const original=globalThis.document;globalThis.document={addEventListener:()=>{}};
 try{const c=createMarketPeriods(marketPeriodsData),root={innerHTML:'',isConnected:true,querySelectorAll:()=>[],addEventListener:()=>{}};c.mount(root);assert.match(root.innerHTML,/ИнфоТеКС Интернет Траст/);c.setSlice('state');assert.match(root.innerHTML,/ИнфоТеКС Интернет Траст/);assert.ok(root.innerHTML.includes(marketPeriodsData.entities.iit.stateInfo));}finally{globalThis.document=original;}
});
