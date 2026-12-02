import {readFile,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
const path='research/market/signals/registry-2026-12-02-approved.json';
const reg=JSON.parse(await readFile(path,'utf8'));
reg.currentIds=reg.currentIds.filter(id=>id!=='tbank-top10-october-2026');
reg.currentIds.splice(1,0,'tbank-top10-october-2026');
reg.events.find(e=>e.id==='tbank-top10-october-2026').filterDates=['2026-10'];
const rp=reg.events.find(e=>e.id==='rpn-mchd-representatives-2026');
rp.filterDates=['2026-12-04'];
reg.editions[reg.editions.length-1]={id:'2026-12-02',publishedAt:'2026-12-02',entries:reg.events.filter(e=>reg.currentIds.includes(e.id)||e.id===rp.id).map(e=>({eventId:e.id,snapshot:structuredClone(e)}))};
await writeFile(path,JSON.stringify(reg,null,2)+'\n');
let b=await readFile('scripts/build-market-signals-data.mjs','utf8');
b=b.replace("await writeFile('src/data/market-signals.js'",`for (const edition of registry.editions) {
  assert.match(edition.publishedAt, /^\\d{4}-\\d{2}-\\d{2}$/, 'Edition needs its publication date');
  assert.ok(Array.isArray(edition.entries), 'Edition needs entries for archive year filtering');
  for (const entry of edition.entries) assert.ok(ids.has(entry.eventId), 'Unknown edition event');
}
await writeFile('src/data/market-signals.js'`);
await writeFile('scripts/build-market-signals-data.mjs',b);
execFileSync(process.execPath,['scripts/build-market-signals-data.mjs'],{stdio:'inherit'});
let t=await readFile('tests/market-periods.test.mjs','utf8');
t=t.replace('async function make()','async function make(latest = false)');
t=t.replace("return createMarketPeriods(marketPeriodsData,{now:new Date('2026-11-02T12:00:00Z')});","const c=createMarketPeriods(marketPeriodsData,{now:new Date('2026-12-02T12:00:00+05:00')}); if(!latest)c.setSelection(2026,[1,2,3,4,5,6,7,8,9]); return c;");
t=t.replace('nine-month scope','ten-month scope');
const start=t.indexOf("test('default period"),end=t.indexOf("test('published H1",start);
t=t.slice(0,start)+t.slice(start,end).replace('await make()','await make(true)').replaceAll('[1,2,3,4,5,6,7,8,9]','[1,2,3,4,5,6,7,8,9,10]').replaceAll('15920000','17700000').replaceAll('13200000','14900000').replaceAll('808000','897000').replaceAll('665000','744000').replaceAll('14630000','16276000')+t.slice(end);
t=t.replace('c.setSelection(2026,[10])','c.setSelection(2026,[11])');
t=t.replace("assert.deepEqual(c.getState().months,[1,2,3,4,5,6,7,8,9]);","assert.deepEqual(c.getState().months,[1,2,3,4,5,6,7,8,9,10]);");
await writeFile('tests/market-periods.test.mjs',t);
t=await readFile('tests/market-signals.test.mjs','utf8');
t=t.replace(').length, 5);',').length, 6);').replace('Показать ещё 2 события','Показать ещё 3 события');
t=t.replaceAll(').length, 9);',').length, 11);').replaceAll('events.length, 9','events.length, 11').replaceAll(').size, 9',').size, 11');
t=t.replace('registry-2026-11-06-approved-five.json','registry-2026-12-02-approved.json');
t=t.replace("['epd-mandatory-2026','arb-hr-edi-draft'","['epd-mandatory-2026','tbank-top10-october-2026','arb-hr-edi-draft'");
t+=`
test('approved new events remain discoverable by actual period and action date',()=>{
  const {root,filter,search}=mounted(true);
  filter('month','12');
  assert.match(root.innerHTML,/data-event="rpn-mchd-representatives-2026"/);
  assert.doesNotMatch(root.innerHTML,/data-event="tbank-top10-october-2026"/);
  filter('month','10');filter('type','competitor');search('Т-Банк');
  assert.match(root.innerHTML,/data-event="tbank-top10-october-2026"/);
  assert.ok(!marketSignalsData.currentIds.includes('rpn-mchd-representatives-2026'));
});
`;
await writeFile('tests/market-signals.test.mjs',t);
const additions={
'PRODUCT_BRIEF.md':'\n\n### Нейтральная подача Контура — уточнение 02.12.2026\n\nПринадлежность Контура к нашей компании определяет базу сопоставления. Публичный профиль описывает Контур нейтрально, с внешней точки зрения. Цели создания предложений, преимущества и последствия не приписываются компании без подтверждённых оснований.\n',
'docs/COMPETITOR_PAGE_METHOD.md':'\n\n### Неполный источник топ-10 — согласованное уточнение 02.12.2026\n\nПо согласованному пункту 8 Основание показано за январь–октябрь: сопоставимое значение 2025 года сохраняется, а отсутствующий выпуск 2026 года обозначается «Нет данных». Выход из опубликованной десятки не означает нулевой выпуск и не позволяет вычислить точное место за её пределами. В сравнительном графике отсутствующее значение не создаёт столбец. Пояснение: «Данные за октябрь по Основанию в источнике отсутствуют».\n\nДля собственной страницы Контура применяется нейтральная подача PRODUCT_BRIEF.md от 02.12.2026. Аналитика не приписывает неподтверждённые цели создания продукта.\n',
'docs/UPDATE_REVIEW_PROCESS.md':'\n\n## Явное действие на сайте — уточнение 02.12.2026\n\nЕсли предложение отправляется только в исследовательский журнал, в ответе G прямо указывается: «На сайте в этом выпуске не размещается. Запись хранится во внутреннем журнале источников». Исследовательский журнал — research/ рабочего репозитория, а не раздел Radar. Термины «исследование каналов» и «сохранить» без указания результата на сайте не используются. Для карточки, каталога и объединения пунктов указываются точный публичный раздел и связанный номер. Предложение перенести наблюдение в журнал не согласовывает будущую публикацию.\n'};
for (const [file,text] of Object.entries(additions)) await writeFile(file,(await readFile(file,'utf8'))+text);
console.log('Fixed edition schema; updated historical test scope and documented user clarifications.');
