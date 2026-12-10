import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {kontur} from '../../../src/data/kontur.js';
const dir='research/updates/2026-12-08-kontur-final-corrections';
const input=JSON.parse(await fs.readFile(`${dir}/categories-source.json`,'utf8'));
const categories=structuredClone(kontur.marketComparison.categories);
const year=categories.years.find(y=>y.year===input.year);
assert.deepEqual(input.months.slice(0,9),year.months.slice(0,9));
year.months=input.months;
year.monthlySourceMetadata=input.source;
year.quarters=[];
for(let q=1;q<=4;q++){
  const months=year.months.filter(m=>Math.ceil(m.month/3)===q);
  if(months.length!==3)break;
  year.quarters.push({quarter:q,individuals:months.reduce((s,m)=>s+m.individuals,0),fns:months.reduce((s,m)=>s+m.fns,0)});
}
categories.tooltip=categories.tooltip.replace(/ Месячный срез 2026 года[\s\S]*$/,'')+' Месячный срез 2026 года — январь–ноябрь. Для неполного квартала показаны доступные месяцы со сравнением с теми же месяцами предыдущего года.';
const originalEsmart=kontur.productsV2.otherOffers.find(o=>o.title.includes('ESMART'));
const esmart=originalEsmart?structuredClone(originalEsmart):null;
const differences=['Для отчётности, ЭПД и ЭДО с госорганами и контрагентами.','Для личных документов, Госуслуг, регистрации бизнеса и недвижимости.','Для подписания медицинских документов.'];
if(esmart) esmart.tariffs.forEach((t,i)=>{t.includes=[differences[i]];});
if(esmart) esmart.detailNote='Комплектация одинакова. Отличаются назначение и цена; технические различия в публичном описании не раскрыты.';
if(esmart) esmart.detailNoteSource={href:'https://ca.kontur.ru/certificate/esmart',checkedAt:'2026-12-08',sections:'Тарифы → три комплекта: назначение, состав и цена'};

let text=await fs.readFile('src/data/kontur.js','utf8');
function replaceObject(start,value){
  let level=0,quoted=false,escaped=false,end=-1;
  for(let i=start;i<text.length;i++){
    const c=text[i];
    if(quoted){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')quoted=false;continue;}
    if(c==='"')quoted=true;
    else if(c==='{')level++;
    else if(c==='}'&&--level===0){end=i+1;break;}
  }
  assert.ok(end>start);
  JSON.parse(text.slice(start,end));
  text=text.slice(0,start)+JSON.stringify(value,null,2)+text.slice(end);
}
const categoryKey=text.indexOf('"categories":');
replaceObject(text.indexOf('{',categoryKey),categories);
const esmartTitle=text.indexOf('"title": "КЭП с носителем ESMART"');
if(esmart&&esmartTitle>=0)replaceObject(text.lastIndexOf('{',esmartTitle),esmart);
await fs.writeFile('src/data/kontur.js',text);
await fs.writeFile(`${dir}/applied-data.json`,JSON.stringify({categories,esmart,categoryTotals:input.totals,total:input.total},null,2)+'\n');
console.log('Kontur category observations and ESMART differences updated; other facts preserved.');
