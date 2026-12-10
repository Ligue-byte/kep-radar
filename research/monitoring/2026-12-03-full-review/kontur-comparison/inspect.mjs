import fs from 'node:fs';
import {kontur} from '../../../../src/data/kontur.js';
import {competitors} from '../../../../src/data/competitors.js';
import {comparison} from '../../../../src/data/comparison.js';
const out=new URL('./',import.meta.url);
fs.writeFileSync(new URL('model-snapshot.json',out),JSON.stringify({kontur,competitors,comparison},null,2));
console.log(JSON.stringify({konturKeys:Object.keys(kontur),matrix:comparison.groups.map(g=>({title:g.title,analysis:g.analysis,rows:g.rows.map(r=>({key:r.key,cells:Object.fromEntries(Object.entries(r.cells).map(([k,c])=>[k,{price:c.price,display:c.priceDisplay,term:c.term,region:c.region,source:c.source,checkedAt:c.checkedAt,info:c.priceInfo,included:c.included}]))}))}))},null,2));
