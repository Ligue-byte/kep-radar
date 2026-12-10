import fs from 'node:fs/promises';import path from 'node:path';import {createHash} from 'node:crypto';
const root=path.resolve('research/updates/2026-12-04-editorial-rework');
const entries=[];
async function walk(dir){for(const x of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,x.name);if(x.isDirectory())await walk(p);else await capture(p);}}
async function capture(p){const b=await fs.readFile(p);entries.push({path:p.replaceAll('\\','/'),sha256:createHash('sha256').update(b).digest('hex')});}
for(const dir of ['src','dist','publications','reviews','scripts'])await walk(dir);
for(const x of await fs.readdir('.'))if(x.endsWith('.html'))await capture(x);
await capture('datacompetitor_metrics_2026H1.xlsx');
await fs.writeFile(path.join(root,'protected-files-before.json'),JSON.stringify(entries,null,2));
await fs.copyFile('docs/UPDATE_REVIEW_PROCESS.md',path.join(root,'UPDATE_REVIEW_PROCESS-before.md'));
const {market}=await import('../../../src/data/market.js');const {competitors}=await import('../../../src/data/competitors.js');const {kontur}=await import('../../../src/data/kontur.js');const {marketSignalsData}=await import('../../../src/data/market-signals.js');
await fs.writeFile(path.join(root,'site-model-before.json'),JSON.stringify({market,kontur,competitors,marketSignalsData},null,2));
console.log(JSON.stringify({protectedFiles:entries.length,workbookSha:entries.find(x=>x.path.endsWith('.xlsx')).sha256}));
