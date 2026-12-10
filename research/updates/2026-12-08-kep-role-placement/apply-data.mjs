import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {kontur} from '../../../src/data/kontur.js';
import {competitors} from '../../../src/data/competitors.js';
import {moveEsmartToBaseRoles,moveEgaisToBaseRole} from '../../../scripts/lib/kep-role-placement.mjs';
const dir='research/updates/2026-12-08-kep-role-placement';
const candidate=JSON.parse(await fs.readFile('research/updates/2026-12-08-competitors-preview/candidate-competitors.json','utf8'));
const offer=candidate.osnovanie.productsV2.otherOffers.find(o=>o.sourceTariffId===1059);
const primary=JSON.parse(await fs.readFile(`${dir}/osnovanie-tariffs-2026-12-08.json`,'utf8')).tariffs;
const egais=primary.find(t=>t.id===1059),employee=primary.find(t=>t.id===953);
assert.equal(egais.categoryMask,employee.categoryMask);assert.equal(egais.marketingCategoryMask,employee.marketingCategoryMask);assert.equal(egais.productKind,employee.productKind);assert.equal(egais.price,4850);
const own=moveEsmartToBaseRoles(structuredClone(kontur));
const osn=moveEgaisToBaseRole(structuredClone(competitors.osnovanie),offer);
assert.deepEqual(own.productsV2.baseOffers.map(o=>o.price),kontur.productsV2.baseOffers.map(o=>o.price));
assert.deepEqual(osn.productsV2.baseOffers.map(o=>o.price),competitors.osnovanie.productsV2.baseOffers.map(o=>o.price));

async function replaceProducts(file,profile,startAt=0){
  let text=await fs.readFile(file,'utf8');
  const key=text.indexOf('productsV2:',startAt);assert.ok(key>=0);
  const start=text.indexOf('{',key);let level=0,quote=null,escaped=false,end=-1;
  for(let i=start;i<text.length;i++){
    const c=text[i];
    if(quote){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c===quote)quote=null;continue;}
    if(c==='"'||c==="'"||c==='`')quote=c;
    else if(c==='{')level++;
    else if(c==='}'&&--level===0){end=i+1;break;}
  }
  assert.ok(end>start);
  await fs.writeFile(file,text.slice(0,start)+JSON.stringify(profile.productsV2,null,2)+text.slice(end));
}
await replaceProducts('src/data/kontur.js',own);
await replaceProducts('src/data/competitors.js',osn);
await fs.writeFile(`${dir}/role-evidence.json`,JSON.stringify({checkedAt:'2026-12-08',osnovanie:{source:'https://api.uc-osnovanie.ru/api/tariffs',tariffId:1059,categoryMask:egais.categoryMask,marketingCategoryMask:egais.marketingCategoryMask,productKind:egais.productKind,matchingEmployeeTariffId:953,role:'Сотрудник',excludedTariff:1060,reason:'Сертификат физлица в рабочем сценарии ЕГАИС; та же группа каталога, что Стажер/Эксперт. Запись ЮЛ/ИП 1060 не смешивается с1059.'},esmart:{source:'https://ca.kontur.ru/certificate/esmart',medicalRoleSource:'https://ca.kontur.ru/articles/50562-medikam_nuzhna_elektronnaya_podpis_i_mchd',roles:{Сотруднику:'Сотрудник',Медработнику:'Сотрудник','Для личных целей':'Физлицо'},prices:['6800/12 months','4000/12 months','5200/12 months']},movedOffer:offer},null,2)+'\n');
console.log('Verified role placement applied; base prices unchanged.');
