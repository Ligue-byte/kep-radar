import {readFile,writeFile} from 'node:fs/promises';
const prior='research/market/signals/registry-2026-11-05-channel-review.json';
const registry=JSON.parse(await readFile(prior,'utf8'));
const event={
  id:'epd-mandatory-2026',type:'regulation',publishedAt:'2026-05-04',effectiveAt:'2026-09-01',
  status:'Действует с 01.09.2026',
  title:'Часть перевозочных документов переведена в обязательный электронный формат',
  description:'Изменение затрагивает отправителей, перевозчиков, экспедиторов и получателей грузов. Для обмена документами им нужны средства электронной подписи, а представителям — подтверждение полномочий.',
  details:[
    'С 1 сентября 2026 года установлен обязательный электронный формат для ряда перевозочных и экспедиторских документов в рамках Федерального закона от 7 июня 2025 года № 140-ФЗ. Предусмотренные исключения для бумажного оформления сохраняются.',
    'Изменение касается, в частности, транспортных накладных, заказов и заявок, экспедиторских документов, железнодорожных транспортных и авиационных грузовых накладных.',
    'Участникам необходимо подключить обмен ЭПД, определить подписантов и проверить их электронные подписи и полномочия. Вид подписи зависит от роли участника и документа: в предусмотренных случаях физлица и представители могут применять УКЭП либо УНЭП в государственной инфраструктуре.',
    'При подписании КЭП физлица от имени организации сотруднику необходима МЧД. Переход охватывает не только перевозчиков, но и отправителей и получателей грузов.'
  ],
  meaning:'Обязательные ЭПД создают дополнительную потребность в средствах подписания, МЧД и подключении к ЭДО. Это возможный фактор роста рынка ЭП; его вклад в выпуск КЭП пока не измерен. Часть сценариев допускает УНЭП, поэтому спрос не целиком достаётся коммерческим УЦ.',
  sources:[{label:'Минтранс — правила обмена и подписания ЭПД',href:'https://mintrans.gov.ru/press-center/news/12649',publishedAt:'2026-05-04'},{label:'ФНС — обязательный транспортный ЭДО',href:'https://www.nalog.gov.ru/rn77/related_activities/el_doc/el_bus_entities/edotransp/'}],
  checkedAt:'2026-11-06',carryForward:true,verification:'primary_mintrans_and_fns_pages_opened',
  history:[{date:'2026-11-06',text:'Добавлено по итогам проверки полноты регуляторных сигналов.'}]
};
registry.events.push(event);
registry.currentIds=['epd-mandatory-2026',...registry.currentIds.filter(id=>id!=='treasury-subordinate-certificate')];
registry.reviewedAt='2026-11-06';
registry.selectionReason='Обязательный переход на ЭПД добавлен в приоритетную подборку; технический переход Казначейства сохранён в архиве.';
registry.editions.push({id:'2026-11-06-epd',publishedAt:'2026-11-06',entries:registry.currentIds.map(eventId=>({eventId,snapshot:structuredClone(registry.events.find(e=>e.id===eventId))}))});
await writeFile('research/market/signals/registry-2026-11-06-epd.json',JSON.stringify(registry,null,2)+'\n');
let script=await readFile('scripts/build-market-signals-data.mjs','utf8');
await writeFile('scripts/build-market-signals-data.mjs',script.replace(prior,'research/market/signals/registry-2026-11-06-epd.json'));
let ui=await readFile('src/market-signals.js','utf8');
ui=ui.replace(/function editionSnapshots\(event\)\{[\s\S]*?\n\}\n(?=function signalPanel)/,'');
ui=ui.replace(/<details class="event-history">[\s\S]*?\$\{editionSnapshots\(event\)\}<\/details>/,'');
ui=ui.replace(/\$\{source.updatedAt\?`<span>Обновлено[\s\S]*?:''\}/,'');
await writeFile('src/market-signals.js',ui);
for(const path of ['docs/MARKET_PAGE_METHOD.md','docs/contracts/MARKET_SIGNALS_PREVIEW_V2.md']){
  let text=await readFile(path,'utf8');
  text+='\n\nУточнение от 6 ноября 2026: история редакционных правок, даты добавления карточек, версии подборок и технические результаты сверок не выводятся в UI. Они сохраняются только во внутренних данных. В «Подробнее» остаются суть изменения, последствия, применимые сроки и ссылки на источники без журнала публикации/обновления. Добавлено событие об обязательном переходе части перевозочных документов на электронный формат с 01.09.2026 (Минтранс и ФНС). Оно заменяет в текущей подборке техническое обновление цепочки доверия Казначейства; последнее остаётся в архиве. Влияние ЭПД на рост выпуска КЭП обозначается гипотезой, а не измеренной причиной. Остальные редакционные изменения карточек требуют отдельного согласования.\n';
  await writeFile(path,text);
}
let tests=await readFile('tests/market-signals.test.mjs','utf8');
tests=tests.replace("assert.match(root.innerHTML, /История события/);","assert.doesNotMatch(root.innerHTML, /История события|Карточка в подборке|Обновление по итогам сверки|event-snapshot|event-history/);");
tests=tests.replace("assert.match(root.innerHTML, /Опубликовано 16.10.2026/);","assert.doesNotMatch(root.innerHTML, /Опубликовано 16.10.2026/);");
tests=tests.replaceAll('length, 8','length, 9').replaceAll('size, 8','size, 9');
tests=tests.replace("registry-2026-11-05-channel-review.json","registry-2026-11-06-epd.json");
tests=tests.replace("['fsb-355','arb-hr-edi-draft','treasury-subordinate-certificate','sfr-key-usage','mchd-unified-2027','fns-trusted-notaries']","['epd-mandatory-2026','fsb-355','arb-hr-edi-draft','sfr-key-usage','mchd-unified-2027','fns-trusted-notaries']");
tests=tests.replace('dates, history and source links','dates and source links');
await writeFile('tests/market-signals.test.mjs',tests);
for(const path of ['tmp/build-market-integration.mjs','tmp/verify-market-signals-pages.mjs']){
  let text=await readFile(path,'utf8');
  text=text.replace("(signals.innerHTML.match(/data-event=/g)||[]).length,8","(signals.innerHTML.match(/data-event=/g)||[]).length,9");
  await writeFile(path,text);
}
