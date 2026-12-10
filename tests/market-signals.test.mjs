import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createMarketSignals } from '../src/market-signals.js';
import { marketSignalsData as liveMarketSignalsData } from '../src/data/market-signals.js';
const marketSignalsData=JSON.parse(readFileSync('research/market/signals/registry-2026-12-02-approved.json'));

test('approved December synchronization preserves prior editions and archived texts',()=>{
 assert.deepEqual(liveMarketSignalsData.currentIds,['treasury-fee-2027-2029','rpn-mchd-representatives-2026','tbank-top10-november-2026','goskey-commercial-edo-2026-11','mchd-project-172859']);
 assert.deepEqual(liveMarketSignalsData.editions.slice(0,marketSignalsData.editions.length),marketSignalsData.editions);
 for(const prior of JSON.parse(readFileSync('research/market/signals/registry-2026-12-08-approved.json')).events){
  const actual=liveMarketSignalsData.events.find(x=>x.id===prior.id);
  assert(actual);
  if(!liveMarketSignalsData.currentIds.includes(prior.id))for(const field of ['title','description','meaning','details','sources'])assert.deepEqual(actual[field],prior[field]);
 }
 assert.equal(liveMarketSignalsData.events.find(x=>x.id==='tbank-top10-october-2026').status,'Янв–окт 2026');
 const root={innerHTML:'',addEventListener:()=>{}};
 createMarketSignals(liveMarketSignalsData).mount(root);
 assert.match(root.innerHTML,/<p class="signal-status">Янв–ноя 2026<\/p>/);
 assert.deepEqual(liveMarketSignalsData,JSON.parse(readFileSync('research/market/signals/registry-2026-12-10-approved.json')));
});

function mounted(archive = false) {
  const listeners = {};
  const root = { innerHTML: '', addEventListener: (name, fn) => { listeners[name] = fn; } };
  const controller = createMarketSignals(marketSignalsData, {now:new Date('2026-11-05T12:00:00+05:00')});
  controller.mount(root, { archive });
  const click = (id) => listeners.click({ target: { closest: (selector) => selector === '[data-open-event]' ? { dataset: { openEvent: id } } : null } });
  const filter = (key, value) => listeners.change({ target: { matches: () => true, dataset: { filter: key }, value } });
  const toggle = () => listeners.click({target:{closest:selector=>selector==='[data-expand-events]'?{}:null}});
  const search = value => listeners.input({target:{matches:()=>true,value,selectionStart:value.length}});
  return { controller, root, click, filter, toggle, search };
}

test('mandatory EPD is prioritised and editorial history stays internal for every event', () => {
  const {root,click}=mounted(true);
  for(const event of marketSignalsData.events){
    click(event.id);
    assert.doesNotMatch(root.innerHTML,/История события|Карточка в подборке|event-history|event-snapshot|Событие добавлено в подборку/);
  }
  assert.equal(marketSignalsData.currentIds[0],'epd-mandatory-2026');
  assert.ok(!marketSignalsData.currentIds.includes('treasury-subordinate-certificate'));
  const epd=marketSignalsData.events.find(e=>e.id==='epd-mandatory-2026');
  assert.equal(epd.effectiveAt,'2026-09-01');
  assert.doesNotMatch(epd.meaning,/фактор роста|достаётся|вклад.*не измерен/);
  assert.ok(marketSignalsData.events.find(e=>e.id==='treasury-subordinate-certificate').history.length);
});

test('current selection retains important older events, without showing the whole archive', () => {
  const { root, toggle } = mounted();
  assert.equal((root.innerHTML.match(/data-event=/g) || []).length, 3);
  toggle();
  assert.equal((root.innerHTML.match(/data-event=/g) || []).length, 6);
  assert.doesNotMatch(root.innerHTML,/data-event="taxcom-epd-cases"|data-event="treasury-subordinate-certificate"|data-event="fsb-355"/);
  assert.match(root.innerHTML, /href="#market-signals"/);
  assert.doesNotMatch(root.innerHTML, /На контроле|Все события · 6|Перечень обновлён|Изменения опубликованы|Практика внедрения|signal-type/);
  assert.doesNotMatch(root.innerHTML, /data-event="mchd-fields-1001"|Актуально на|<h1>/);
});

test('approved wording keeps draft scope, full association name and conditional SFR renewal',()=>{
  const {root,toggle}=mounted();
  assert.deepEqual([...root.innerHTML.matchAll(/data-event="([^"]+)"/g)].map(match=>match[1]),marketSignalsData.currentIds.slice(0,3));
  assert.match(root.innerHTML,/Показать ещё 3 события/);
  assert.match(root.innerHTML,/Ассоциация российских банков/);
  assert.match(root.innerHTML,/Это предложения к законопроекту/);
  assert.doesNotMatch(root.innerHTML,/фактор роста|достаётся|универсальной/);
  toggle();
  assert.match(root.innerHTML,/Если его нет, СФР отклоняет/);
  assert.match(root.innerHTML,/временно их замещающие/);
  const prior=JSON.parse(readFileSync('research/market/signals/registry-2026-11-06-corrections.json'));
  assert.deepEqual(marketSignalsData.editions.slice(0,prior.editions.length),prior.editions);
  for(const id of ['treasury-subordinate-certificate','fsb-355','taxcom-epd-cases','mchd-fields-1001']){
    assert.deepEqual(marketSignalsData.events.find(e=>e.id===id),prior.events.find(e=>e.id===id));
  }
});

test('catalog combines event month and type filters and handles an empty result', () => {
  const { root, filter } = mounted(true);
  assert.equal((root.innerHTML.match(/data-event=/g) || []).length, 11);
  filter('month', '09');
  filter('type', 'competitor');
  assert.equal((root.innerHTML.match(/data-event=/g) || []).length, 1);
  assert.match(root.innerHTML, /data-event="taxcom-epd-cases"/);
  filter('year', '2025');
  assert.match(root.innerHTML, /По выбранным условиям событий нет/);
  assert.doesNotMatch(root.innerHTML, /data-event=/);
});

test('one disclosure opens at a time; dates and source links stay attached to its event', () => {
  const { root, click, toggle } = mounted();
  toggle();
  click('mchd-unified-2027');
  assert.match(root.innerHTML, /Вступление в силу: 01.09.2027/);
  assert.doesNotMatch(root.innerHTML, /История события|Карточка в подборке|Обновление по итогам сверки|event-snapshot|event-history/);
  assert.match(root.innerHTML, /class="analysis-note"/);
  assert.match(root.innerHTML, /target="_blank" rel="noreferrer"/);
  click('arb-hr-edi-draft');
  assert.equal((root.innerHTML.match(/class="signal-panel"/g) || []).length, 1);
  assert.doesNotMatch(root.innerHTML, /Опубликовано 16.10.2026/);
  click('arb-hr-edi-draft');
  assert.doesNotMatch(root.innerHTML, /class="signal-panel"/);
});

test('returning to current selection clears open details and preserves all archived records', () => {
  const { controller, root, click, filter } = mounted(true);
  filter('month', '02');
  click('mchd-fields-1001');
  controller.mount(root, { archive: false });
  assert.equal((root.innerHTML.match(/data-event=/g) || []).length, 3);
  assert.doesNotMatch(root.innerHTML, /class="signal-panel"/);
  assert.equal(marketSignalsData.events.length, 11);
  assert.equal(marketSignalsData.legacyEdition.snapshots.length, 3);
  assert.equal(new Set(marketSignalsData.events.map(e => e.id)).size, 11);
  const registry = JSON.parse(readFileSync('research/market/signals/registry-2026-12-02-approved.json'));
  assert.deepEqual(marketSignalsData, registry);
});

test('approved selection preserves past editions and distinguishes draft letter date from effective law',()=>{
  assert.deepEqual(marketSignalsData.currentIds,['epd-mandatory-2026','tbank-top10-october-2026','arb-hr-edi-draft','mchd-unified-2027','sfr-key-usage','fns-trusted-notaries']);
  const prior=JSON.parse(readFileSync('research/market/signals/registry-2026-11-05.json'));
  assert.deepEqual(marketSignalsData.editions.slice(0,prior.editions.length),prior.editions);
  assert.equal(marketSignalsData.events.find(event=>event.id==='arb-hr-edi-draft').effectiveAt,null);
  const {root,filter,search}=mounted(true);
  filter('month','10');
  for(const id of ['fsb-355','arb-hr-edi-draft','treasury-subordinate-certificate','fns-trusted-notaries'])assert.match(root.innerHTML,new RegExp('data-event="'+id+'"'));
  search('2026-10-05');
  assert.equal((root.innerHTML.match(/data-event=/g)||[]).length,1);
  assert.match(root.innerHTML,/data-event="treasury-subordinate-certificate"/);
});

test('broad search ranks title before full text and source and explains hidden matches',()=>{
  const {root,search,filter}=mounted(true);
  assert.match(root.innerHTML, /value="2026" selected/);
  assert.doesNotMatch(root.innerHTML,/Найдено событий|История публикаций о рынке|Год публикации|Месяц публикации|Все события ·/);
  search('такском');
  assert.equal((root.innerHTML.match(/data-event=/g)||[]).length,4);
  assert.ok(root.innerHTML.indexOf('data-event="taxcom-epd-cases"')<root.innerHTML.indexOf('data-event="sfr-key-usage"'));
  assert.match(root.innerHTML,/<mark>Такском<\/mark>/);
  assert.match(root.innerHTML,/В подробностях:/);
  assert.match(root.innerHTML,/В источнике:/);
  search('2026-09-22');
  assert.equal((root.innerHTML.match(/data-event=/g)||[]).length,1);
  assert.match(root.innerHTML,/Дата события: <mark>2026-09-22<\/mark>/);
  search('');filter('month','09');filter('year','2027');
  assert.equal((root.innerHTML.match(/data-event=/g)||[]).length,1);
  assert.match(root.innerHTML,/data-event="mchd-unified-2027"/);
});

test('approved new events remain discoverable by actual period and action date',()=>{
  const {root,filter,search}=mounted(true);
  filter('month','12');
  assert.match(root.innerHTML,/data-event="rpn-mchd-representatives-2026"/);
  assert.doesNotMatch(root.innerHTML,/data-event="tbank-top10-october-2026"/);
  filter('month','10');filter('type','competitor');search('Т-Банк');
  assert.match(root.innerHTML,/data-event="tbank-top10-october-2026"/);
  assert.ok(!marketSignalsData.currentIds.includes('rpn-mchd-representatives-2026'));
});
