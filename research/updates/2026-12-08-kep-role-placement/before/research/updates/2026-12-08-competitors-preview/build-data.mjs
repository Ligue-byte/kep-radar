import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {competitors} from '../../../src/data/competitors.js';
const dir='research/updates/2026-12-08-competitors-preview';
const rows=JSON.parse(await fs.readFile(`${dir}/review-rows.json`,'utf8'));
const data=structuredClone(competitors);
const number=r=>Number(r.item.numberValue??r.item.stringValue);
const row=n=>{const r=rows.find(r=>number(r)===n);assert.ok(r,`Missing point ${n}`);return r;};
const lines=n=>row(n).after.split('\n').filter(Boolean);
const source=(href,label,shortLabel=label)=>({href,label,shortLabel});
const checkedAt='2026-12-03'; // Saved primary-source checks, not a new inspection date.

function eventFromRow(n,metadata,sources){
  const [visible,expanded]=row(n).after.split('ПОСЛЕ НАЖАТИЯ «ПОДРОБНЕЕ»');
  const head=visible.split('\n').filter(Boolean),body=expanded.split('\n').filter(Boolean);
  const sections=body.slice(1,body.indexOf('Основной источник'));
  const caveat=sections.find(s=>s.startsWith('Важно учитывать. '));
  const dateAndTags=head[1].split(' · ');
  return {...metadata,date:dateAndTags[0],tags:dateAndTags.slice(1),title:head[2],summary:head[3],details:sections[0],...(caveat?{caveat:caveat.replace('Важно учитывать. ','')}:{}),whyItMatters:sections.at(-1),sources,checkedAt};
}
const osn=data.osnovanie;
const expert=osn.productsV2.baseOffers.find(o=>o.role==='Сотрудник').tariffs.find(t=>t.name==='Эксперт');
assert.equal(expert.price,'9 200 ₽');
expert.price='9 280 ₽';
expert.priceCheckedAt=checkedAt;
expert.priceSource=source(row(33).links[0],'Тарифы Основания ↗');
const egais=lines(34);
osn.productsV2.otherOffers.push({title:egais[1],price:egais[2],description:egais[3],region:null,regionStatus:'unspecified',priceInfo:{text:'Регион цены не указан.',source:source(row(34).links[0],'Тарифы Основания ↗')},priceSource:source(row(34).links[0],'Тарифы Основания ↗'),priceCheckedAt:checkedAt,sourceTariffId:1059});
osn.productsV2.analysis=lines(37).at(-1);
osn.salesV2.partnerModel.note=lines(36).at(-1);
osn.events.unshift(eventFromRow(35,{id:'osnovanie-accreditation-2026-11',eventDate:'2026-11-26',publishedAt:'2026-12-02'},[source(row(35).links[1],'Основание — аккредитация','Основание'),source(row(35).links[2],'Реестр аккредитации Минцифры')]));

const oldSaby=data.tenzor.events.findIndex(e=>e.title==='Saby автоматизирует подготовку электронной подписи к работе');
assert.ok(oldSaby>=0);
const sabyOld=data.tenzor.events[oldSaby];
data.tenzor.events[oldSaby]=eventFromRow(38,{id:'tenzor-goskey-edo-2026-11',eventDate:sabyOld.eventDate,publishedAt:sabyOld.publishedAt},[source(row(38).links[0],'Saby Docs — журнал обновлений','Saby Docs'),...row(38).links.slice(1).map(href=>source(href,'Saby'))]);

function promo(n){
  const text=lines(n),start=text.indexOf('СПЕЦПРЕДЛОЖЕНИЕ');
  return {label:text[start],title:text[start+1],value:text[start+2],description:text[start+3],note:text[start+4],valueInfo:{text:text.at(-1),source:source(row(n).links[n===45?1:0],n===45?'Условия акции Астрала ↗':'Условия программы Такскома ↗')},sourceCheckedAt:checkedAt};
}
data.taxcom.productsV2.promotions=[promo(39)];
delete data.taxcom.productsV2.promotionsEmptyNote;
data.taxcom.productsV2.promotionsCheck={checkedAt,sources:row(39).links.map(href=>({href}))};
const presence=lines(40);
data.taxcom.presenceV2.events.unshift({date:'27–29 окт 2026',eventDate:'2026-10-27',status:'СПИКЕР',title:presence[2],description:presence[3],source:source(row(40).links.at(-1),'Такском — Translogistica Ural ↗')});

const astral=data.astral;
const perpetual=astral.productsV2.addons.find(o=>o.title.includes('бессрочная'));
assert.equal(perpetual.price,'4 700 ₽');
perpetual.price='4 500 ₽';
perpetual.priceCheckedAt=checkedAt;
astral.productsV2.promotions=[promo(45)];
delete astral.productsV2.promotionsEmptyNote;
astral.productsV2.promotionsCheck={checkedAt,sources:row(45).links.map(href=>({href}))};
const mobile=astral.functionalityV2.user.mobileSignature;
mobile.status='conditional';
mobile.solutionName='Доки';
mobile.description=lines(41).at(-1).replace(/^Доки — /,'');
mobile.comparisonNote=mobile.description;
mobile.sources=row(41).links.slice(1).map(href=>source(href,'Документация Доки ↗'));
mobile.checkedAt=checkedAt;

for(const slug of ['osnovanie','tenzor','taxcom','astral']){
  assert.deepEqual(data[slug].reputation,competitors[slug].reputation);
  assert.deepEqual(data[slug].presenceV2?.reputation,competitors[slug].presenceV2?.reputation);
  assert.deepEqual(data[slug].presenceV2?.publicExperts,competitors[slug].presenceV2?.publicExperts);
}
assert.deepEqual(data.osnovanie.productsV2.baseOffers.map(o=>o.price),competitors.osnovanie.productsV2.baseOffers.map(o=>o.price));
await fs.writeFile(`${dir}/candidate-competitors.json`,JSON.stringify(data,null,2)+'\n');
console.log('11 current review proposals composed; production competitor data and reputation unchanged.');
