import {readFile,writeFile} from 'node:fs/promises';
const previous='research/market/signals/registry-2026-11-06-epd.json';
const next='research/market/signals/registry-2026-11-06-corrections.json';
const registry=JSON.parse(await readFile(previous,'utf8'));
// Undo the unapproved removal without silently excluding any other card.
registry.currentIds.splice(registry.currentIds.indexOf('sfr-key-usage'),0,'treasury-subordinate-certificate');
const epd=registry.events.find(e=>e.id==='epd-mandatory-2026');
epd.meaning='Участникам перевозок необходимо организовать обмен электронными документами и проверить средства подписания и полномочия представителей. Допустимый вид электронной подписи определяется требованиями к конкретному документу и роли подписанта.';
registry.selectionReason='Карточка Казначейства возвращена: изменение состава не было согласовано. ЭПД сохранено; предположения о росте и распределении спроса удалены. Редакционные предложения по остальным карточкам находятся на рассмотрении.';
registry.editions.push({id:'2026-11-06-corrections',publishedAt:'2026-11-06',entries:registry.currentIds.map(eventId=>({eventId,snapshot:structuredClone(registry.events.find(e=>e.id===eventId))}))});
await writeFile(next,JSON.stringify(registry,null,2)+'\n');
let text=await readFile('scripts/build-market-signals-data.mjs','utf8');
await writeFile('scripts/build-market-signals-data.mjs',text.replace(previous,next));
text=await readFile('src/market-signals.js','utf8');
text=text.replace('(signalRegistry.previewPriorityIds||signalRegistry.currentIds).slice(0,6).map','(signalRegistry.previewPriorityIds||signalRegistry.currentIds).map');
await writeFile('src/market-signals.js',text);
text=await readFile('tests/market-signals.test.mjs','utf8');
text=text.replace('assert.ok(!marketSignalsData.currentIds.includes(\'treasury-subordinate-certificate\'));','assert.ok(marketSignalsData.currentIds.includes(\'treasury-subordinate-certificate\'));');
text=text.replace('assert.match(epd.meaning,/вклад.*не измерен/);','assert.doesNotMatch(epd.meaning,/фактор роста|достаётся|вклад.*не измерен/);');
text=text.replace("'fsb-355','arb-hr-edi-draft','sfr-key-usage'","'fsb-355','arb-hr-edi-draft','treasury-subordinate-certificate','sfr-key-usage'");
text=text.replace("registry-2026-11-06-epd.json","registry-2026-11-06-corrections.json");
text=text.replace('length, 6);','length, 7);');
await writeFile('tests/market-signals.test.mjs',text);
for(const path of ['docs/MARKET_PAGE_METHOD.md','docs/contracts/MARKET_SIGNALS_PREVIEW_V2.md']){
  text=await readFile(path,'utf8');
  text=text.replaceAll('текущая подборка ограничена шестью событиями','текущая подборка определяется согласованным составом событий');
  text=text.replaceAll('Максимум подборки — шесть; остальные доступны в каталоге.','Состав подборки определяется согласованным отбором; код не обрезает его молча.');
  text=text.replace('Опубликованный реестр '+previous,'Опубликованный реестр '+next);
  text+='\n\nКорректировка по замечанию пользователя от 6 ноября 2026: исключение Казначейства из текущей подборки было преждевременным и отменено. Сохраняются исходные шесть событий и добавленное ЭПД: три карточки видны сразу, четыре — при раскрытии. Вопрос пользователя о значимости не считается согласованием удаления или перестановки. Предположения о росте рынка и распределении спроса между УЦ удалены из видимого текста ЭПД. Новые формулировки других карточек сначала предлагаются в чате с первоисточниками. Предыдущие противоречащие рекомендации по составу и числу карточек не действуют.\n';
  await writeFile(path,text);
}
