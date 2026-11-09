import fs from 'node:fs/promises';
import {market} from '../src/data/market.js';
import {kontur} from '../src/data/kontur.js';
import {competitors} from '../src/data/competitors.js';
import {comparison} from '../src/data/comparison.js';
const dir='tmp/radar-review-2026-11-06';
await fs.mkdir(dir,{recursive:true});
const pages={market,kontur,...Object.fromEntries(Object.entries(competitors).filter(([,v])=>v.showInMenu!==false)),comparison};
for(const [name,data]of Object.entries(pages)){
 await fs.writeFile(`${dir}/${name}.json`,JSON.stringify(data,null,2));
 const urls=new Set(); function visit(v){if(typeof v==='string'){for(const u of v.matchAll(/https?:\/\/[^\s<>"')]+/g))urls.add(u[0]);} else if(Array.isArray(v))v.forEach(visit);else if(v&&typeof v==='object')Object.values(v).forEach(visit);}visit(data);
 console.log(name,JSON.stringify({events:data.events,marketComparison:data.marketComparison,urls:[...urls]}));
}
