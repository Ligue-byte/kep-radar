import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {competitors} from '../../../src/data/competitors.js';
import {moveEgaisToBaseRole} from '../../../scripts/lib/kep-role-placement.mjs';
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
assert.ok(['9 200 ₽','9 280 ₽'].includes(expert.price));
expert.price='9 280 ₽';
expert.priceCheckedAt=checkedAt;
expert.priceSource=source(row(33).links[0],'Тарифы Основания ↗');
moveEgaisToBaseRole(osn);
osn.productsV2.analysis=lines(37).at(-1);
osn.salesV2.partnerModel.note=lines(36).at(-1);
const accreditation=eventFromRow(35,{id:'osnovanie-accreditation-2026-11',eventDate:'2026-11-26',publishedAt:'2026-12-02'},[source(row(35).links[1],'Основание — аккредитация','Основание'),source(row(35).links[2],'Реестр аккредитации Минцифры')]);
const accreditationIndex=osn.events.findIndex(e=>e.id===accreditation.id);
if(accreditationIndex<0)osn.events.unshift(accreditation);else osn.events[accreditationIndex]=accreditation;

const oldSaby=data.tenzor.events.findIndex(e=>e.title==='Saby автоматизирует подготовку электронной подписи к работе'||e.id==='tenzor-goskey-edo-2026-11');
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
const taxcomPresence={date:'27–29 окт 2026',eventDate:'2026-10-27',status:'СПИКЕР',title:presence[2],description:presence[3],source:source(row(40).links.at(-1),'Такском — Translogistica Ural ↗')};
const taxcomPresenceIndex=data.taxcom.presenceV2.events.findIndex(e=>e.title===taxcomPresence.title);
if(taxcomPresenceIndex<0)data.taxcom.presenceV2.events.unshift(taxcomPresence);else data.taxcom.presenceV2.events[taxcomPresenceIndex]=taxcomPresence;

const astral=data.astral;
const perpetual=astral.productsV2.addons.find(o=>o.title.includes('бессрочная'));
assert.ok(['4 700 ₽','4 500 ₽'].includes(perpetual.price));
perpetual.price='4 500 ₽';
perpetual.priceCheckedAt='2026-12-08';
perpetual.region='Екатеринбург';
perpetual.regionStatus='confirmed';
perpetual.priceInfo={text:'Цена показана при выборе Екатеринбурга. Версия страницы без выбранного региона показывает 4 700 ₽; единая цена по России не подтверждена.',source:source(row(44).links[0],'Страница КриптоПро ↗')};
astral.productsV2.promotions=[promo(45)];
Object.assign(astral.productsV2.promotions[0],{value:'1 000 ₽ · 5 МЧД в подарок',description:'Для новых и действующих клиентов «Астрал Отчет 5.0» с оплаченной лицензией отчётности.',note:'Бессрочно · подключение через регионального представителя.',valueInfo:{text:'Срок использования пяти МЧД и включение лицензии отчётности в цену не раскрыты.',source:source(row(45).links[1],'Условия акции Астрала ↗')},sourceCheckedAt:'2026-12-08'});
delete astral.productsV2.promotionsEmptyNote;
astral.productsV2.promotionsCheck={checkedAt,sources:row(45).links.map(href=>({href}))};
const mobile=astral.functionalityV2.user.mobileSignature;
mobile.status='conditional';
mobile.solutionName='Доки';
mobile.description=lines(41).at(-1).replace(/^Доки — /,'');
mobile.comparisonNote=mobile.description;
mobile.sources=row(41).links.slice(1).map(href=>source(href,'Документация Доки ↗'));
mobile.checkedAt='2026-12-08';
mobile.solutionInfo='Доки — сервис ГК «Астрал» для электронного документооборота с контрагентами и работы с перевозочными документами.';
const astralNewEvents=JSON.parse(await fs.readFile('research/updates/2026-12-08-taxcom-astral-followup/astral-event-proposals.json','utf8'));
astral.events=astral.events.filter(e=>!astralNewEvents.some(p=>p.excluded&&p.event.id===e.id));
for(const proposal of astralNewEvents.filter(p=>!p.excluded)){const index=astral.events.findIndex(e=>e.id===proposal.event.id);if(index<0)astral.events.unshift(proposal.event);else astral.events[index]=proposal.event;}
astral.asOf='2026-12-08';

for(const slug of ['osnovanie','tenzor','taxcom','astral']){
  assert.deepEqual(data[slug].reputation,competitors[slug].reputation);
  assert.deepEqual(data[slug].presenceV2?.reputation,competitors[slug].presenceV2?.reputation);
  assert.deepEqual(data[slug].presenceV2?.publicExperts,competitors[slug].presenceV2?.publicExperts);
}
assert.deepEqual(data.osnovanie.productsV2.baseOffers.map(o=>o.price),competitors.osnovanie.productsV2.baseOffers.map(o=>o.price));
await fs.writeFile(`${dir}/candidate-competitors.json`,JSON.stringify(data,null,2)+'\n');
console.log('11 current review proposals composed; production competitor data and reputation unchanged.');
