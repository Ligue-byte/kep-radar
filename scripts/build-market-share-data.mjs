import {writeFile} from 'node:fs/promises';
import {market} from '../src/data/market.js';
const {previous,current}=market.kepOverview;
const pct=n=>new Intl.NumberFormat('ru-RU',{minimumFractionDigits:1,maximumFractionDigits:1}).format(n)+'%';
for(const [i,base]of ['total','commercial'].entries()){
 const before=previous.kontur/previous[base]*100,after=current.kontur/current[base]*100;
 market.konturPosition.shares[i].values=`${pct(before)} → ${pct(after)}`;
 // Keep the approved change precision; it is displayed only in the tooltip.
 market.konturPosition.shares[i].delta=new Intl.NumberFormat('ru-RU',{minimumFractionDigits:i===0?2:1,maximumFractionDigits:i===0?2:1,signDisplay:'always'}).format(after-before)+' п.п.';
}
await writeFile('src/data/market.js',`export const market = ${JSON.stringify(market,null,2)};\n`);
console.log('Market share values: tenths; percentage-point changes calculated before rounding.');
