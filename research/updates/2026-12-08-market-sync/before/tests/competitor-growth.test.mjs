import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const path=process.argv[2]||'src/main.js';
const text=await readFile(path,'utf8');
const start=text.indexOf('function renderGrowthRows(');
const fn=text.indexOf('function renderCompetitorMarketPositionV2(');
const end=text.indexOf('\nfunction ',fn+20);
const context=vm.createContext({esc:String,textWithInfo:(v)=>v,section:(a,b,c)=>c,renderRadarAnalysis:()=>''});
vm.runInContext((start>=0?text.slice(start,fn):'')+text.slice(fn,end),context);
for(const f of [{name:'positive',v:[10,20],w:[50,100],l:[0,0]},{name:'mixed',v:[-10,30],w:[25,75],l:[0,25]},{name:'negative',v:[-20,-10],w:[100,50],l:[0,50]},{name:'zero',v:[0,0],w:[0,0],l:[0,0]},{name:'empty',v:[],w:[],l:[]}]){
const html=context.renderCompetitorMarketPositionV2({marketComparison:{kpis:[],scale:[],period:'test',growth:f.v.map((value,i)=>({value,display:String(value),label:String(i),id:String(i)}))}});
const styles=[...html.matchAll(/<i[^>]*style="([^"]+)"/g)].map(m=>m[1]);assert.equal(styles.length,f.v.length);
styles.forEach((style,i)=>{const w=Number(/width:([^%;]+)%/.exec(style)?.[1]);const l=Number(/left:([^%;]+)%/.exec(style)?.[1]||0);assert.ok(Number.isFinite(w)&&w>=0&&w<=100,f.name+' must render a finite nonnegative bar: '+style);assert.ok(Math.abs(w-f.w[i])<1e-8,f.name+' width');assert.ok(Math.abs(l-f.l[i])<1e-8,f.name+' bar must begin on correct side of zero');assert.ok(l+w<=100.0000001);});console.log(f.name+': passed');}

const missingHtml=context.renderCompetitorMarketPositionV2({marketComparison:{kpis:[],scale:[],period:'test',growth:[{value:null,display:'Нет данных',label:'Основание',id:'osnovanie'},{value:20.6,display:'+20,6%',label:'Контур',id:'kontur'}]}});
assert.equal((missingHtml.match(/<i[^>]*style=/g)||[]).length,1,'Missing growth must remain unavailable, not become a zero bar');
assert.match(missingHtml,/Нет данных/);
assert.doesNotMatch(missingHtml,/NaN|undefined/);
console.log('missing growth: passed');
