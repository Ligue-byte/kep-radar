import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {market} from '../src/data/market.js';
import {competitors,competitorList} from '../src/data/competitors.js';
import {kontur} from '../src/data/kontur.js';
import {comparison} from '../src/data/comparison.js';
import {marketPeriodsData} from '../src/data/market-periods.js';
function render(source,newController){
  const app={innerHTML:''},rank={innerHTML:'',isConnected:true,querySelectorAll:()=>[],addEventListener:()=>{}};
  const context=vm.createContext({market,competitors,competitorList,kontur,comparison,marketPeriodsData,downloadXlsx:()=>{},location:{hash:'#market'},URLSearchParams,document:{querySelector:()=>app,querySelectorAll:()=>[],getElementById:()=>rank,addEventListener:()=>{}},window:{scrollTo:()=>{},addEventListener:()=>{}}});
  if(newController)vm.runInContext(fs.readFileSync('src/market-periods.js','utf8').replace(/\bexport\s+/g,''),context);
  vm.runInContext(source.replace(/^import[^;]+;\s*/gm,''),context);
  return app.innerHTML.replaceAll('\r','');
}
const before=render(fs.readFileSync('tmp/market-periods-integration-before/src_main.js','utf8'),false);
const after=render(fs.readFileSync('src/main.js','utf8'),true);
const retained=html=>html.slice(html.indexOf('<section class="market-section mchd-section">'));
assert.equal(retained(after),retained(before));
assert.equal(before.slice(0,before.indexOf('<section class="market-section ranking-section">')),after.slice(0,after.indexOf('<section class="market-section ranking-section">')));
assert.equal(market.financials.visible,false);
console.log('Overview unchanged; MCHD, signals, team conclusions, demographics and methodology render identically to before transfer. Finance remains hidden.');
