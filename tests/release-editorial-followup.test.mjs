import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {marketPeriodsData} from '../src/data/market-periods.js';
import {createMarketPeriods} from '../src/market-periods.js';
test('ranking conclusions follow the selected cumulative period, not an arbitrary month',()=>{
 const c=createMarketPeriods(marketPeriodsData);
 c.setSelection(2026,Array.from({length:11},(_,i)=>i+1));
 assert.match(c.getAnalysis(),/ФНС/);
 c.setSelection(2026,[11]);assert.equal(c.getAnalysis(),'');
 c.setSelection(2026,Array.from({length:9},(_,i)=>i+1));assert.match(c.getAnalysis(),/28,5%/);
});
test('publication period control is attached to the persistent header',()=>{
 const source=fs.readFileSync('src/publication-history.js','utf8');
 assert.ok(source.includes('header.append(picker)'));
 assert.ok(!source.includes("eyebrow.replaceChildren(document.createTextNode(prefix+' · '),picker)"));
});
