import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {kontur} from '../../../src/data/kontur.js';

const dir='research/updates/2026-12-08-kontur-preview';
const rows=JSON.parse(await fs.readFile(`${dir}/review-rows.json`,'utf8'));
const candidate=structuredClone(kontur);
const products=candidate.productsV2;
const row=item=>{const r=rows.find(r=>Number(r.item)===item);assert.ok(r,`Missing item ${item}`);return r;};
const tariff=item=>{
  const line=row(item).d.split('\n').filter(l=>l.includes(' | ')).at(-1);
  const [name,price,description]=line.split(' | ');
  assert.ok(name&&price&&description);
  return {name,price,includes:[description]};
};
const insertAfter=(offer,after,item)=>{
  const index=offer.tariffs.findIndex(t=>t.name===after);
  assert.ok(index>=0,after);
  offer.tariffs.splice(index+1,0,tariff(item));
};
const [director,employee,person]=products.baseOffers;
insertAfter(director,'Для базовых задач',20);
insertAfter(director,'Для торгов',19);
director.tariffs.push(tariff(21),tariff(22),tariff(23));
director.tariffs.find(t=>t.name==='Универсальная 2.0').includes=['Две КЭП ФНС; вторая — онлайн при замене или окончании первой.'];
insertAfter(employee,'Для базовых задач',26);
insertAfter(employee,'Для торгов',25);
insertAfter(employee,'Универсальная',24);
employee.tariffs.push(tariff(27),tariff(28));
person.tariffs.push(tariff(29),tariff(30));
for(const offer of products.baseOffers)offer.meta=offer.meta.replace(/\d+ вариант(?:а|ов)?$/,`${offer.tariffs.length} ${offer.tariffs.length===4?'варианта':'вариантов'}`);

products.otherOffers.find(o=>o.title==='Контур.Доверенность').description=row(31).d.split('\n').find(l=>l.startsWith('Создание и управление МЧД.'));
products.otherOffers.find(o=>o.title.includes('ESMART')).description=row(49).d.split('\n').find(l=>l.startsWith('Комплект КЭП'));
const promo=row(17).d.split('\n').filter(Boolean);
products.promotions[0]={label:'СПЕЦПРЕДЛОЖЕНИЕ',title:promo[2],value:promo[3],description:promo[4],note:promo[5],valueInfo:{text:promo.at(-1),source:{label:'Условия акции ↗',href:'https://kontur.ru/Files/userfiles/file/products/ca-site/usloviya-akcii-minus-10.pdf'}}};
products.promotions[1].valueInfo={text:row(18).d.split('\n').at(-1),source:{label:'КЭП для главбухов ↗',href:'https://ca.kontur.ru/podpis-dlya-glavbuha'},extraSources:[{text:'Тарифы Контур.Доверенности ↗',href:'https://kontur.ru/mchd/price'}]};
assert.equal(products.promotions[0].title,'Скидка на Диадок после покупки КЭП');
assert.equal(products.promotions[0].value,'−10 %');
assert.deepEqual(products.baseOffers.map(o=>o.tariffs.length),[9,9,4]);
assert.ok(products.otherOffers.every(o=>o.description));
assert.deepEqual(candidate.reputation,kontur.reputation);
await fs.writeFile(`${dir}/candidate-kontur.json`,JSON.stringify(candidate,null,2)+'\n');
console.log('Full-page preview data prepared from current Контур sheet; working source facts unchanged.');
