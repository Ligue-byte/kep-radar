import { readFile, writeFile } from 'node:fs/promises';
// Preview input is separate from the published registry.
const registry = JSON.parse(await readFile('research/market/signals/registry-2026-11-03.json', 'utf8'));
const originalSources=new Map(registry.events.map(event=>[event.id,event.sources[0].href]));
registry.previewVersion = 3;
registry.previewPriorityIds=['sfr-key-usage','fsb-355','mchd-unified-2027','fns-trusted-notaries','taxcom-epd-cases'];
const events = new Map(registry.events.map(event => [event.id, event]));
events.get('taxcom-epd-cases').milestones=[{date:'2026-09-22',label:'Начало конференции'},{date:'2026-09-23',label:'Окончание конференции'}];
events.get('mchd-fields-1001').description = 'Паспортные данные представителя переведены в дополнительные сведения. Уточнены правила указания подразделений организации и полномочий.';
const sfr = events.get('sfr-key-usage');
Object.assign(sfr, {
  title: 'Новые требования к сертификатам КЭП для отчётности в СФР',
  description: 'Сертификат должен содержать параметр «Согласование ключей». При его отсутствии отчётность не принимается; потребуется перевыпуск сертификата.',
  details: ['ФНС подтверждает: с 1 сентября 2026 года в сертификате КЭП для отчётности в СФР должен присутствовать параметр «Согласование ключей» (keyAgreement). При его отсутствии система фонда отклоняет документы.', 'Перевыпуск нужен при отсутствии этого параметра. Сертификаты руководителей организаций и ИП, выпущенные УЦ ФНС с 28 августа 2025 года, уже содержат необходимый атрибут.', 'По разъяснению Такском, отсутствие этого параметра не отменяет возможность использовать сертификат для остальных задач.'],
  verification: 'primary_fns_page_opened_2026_11_03', sourceNote: null
});
sfr.sources.unshift({label:'Разъяснение ФНС России',href:'https://www.nalog.gov.ru/rn76/news/activities_fts/16647104/',publishedAt:'2026-09-03'});
const mchd = events.get('mchd-unified-2027');
Object.assign(mchd, {
  title: 'Форма МЧД на Госуслугах станет универсальной', status: 'Принято · с 01.09.2027',
  description: 'С 1 сентября 2027 года форму можно будет применять при подписании документов КЭП представителя от имени организации или ИП. Специальные формы сохранятся.',
  details: ['Федеральный закон от 4 августа 2026 года № 315-ФЗ расширяет применение формы МЧД, размещённой на Госуслугах. Изменение вступает в силу 1 сентября 2027 года.', 'Форму можно будет использовать при подписании документов от имени организации или ИП квалифицированной электронной подписью представителя.', 'Специализированные формы не отменяются. Отдельные форматы могут сохраняться в государственных и муниципальных системах, у Банка России и Федеральной нотариальной палаты.']
});
mchd.sources.push({label:'Разъяснение Такском',href:'https://taxcom.ru/baza-znaniy/elektronnaya-podpis/novosti/mchd-na-gosuslugakh-stanet-universalnoy-s-sentyabrya-2027-goda/',publishedAt:'2026-08-10'});
events.get('mchd-fields-1001').history.at(-1).text+=' Конкретизировано описание изменений обязательных сведений.';
sfr.history.at(-1).text+=' Уточнено требование и добавлено официальное разъяснение ФНС.';
mchd.history.at(-1).text+=' Уточнён заголовок и сохранена оговорка о специальных формах.';
for (const event of registry.events) {
  const source = event.sources.find(item=>item.href===originalSources.get(event.id));
  if(event.id==='fns-trusted-notaries')source.updatedAt=event.publishedAt;
  else source.publishedAt=event.publishedAt;
}
const legacyIds=['mchd-fields-1001','sfr-key-usage','mchd-unified-2027'];
registry.editions=[
  {id:registry.legacyEdition.id,publishedAt:registry.legacyEdition.reviewedAt,entries:registry.legacyEdition.snapshots.map((snapshot,i)=>({eventId:legacyIds[i],snapshot}))},
  {id:registry.edition,publishedAt:registry.reviewedAt,entries:registry.currentIds.map(eventId=>({eventId,snapshot:structuredClone(events.get(eventId))}))}
];
await writeFile('research/market/signals/preview-v2-2026-11-03.json',JSON.stringify(registry,null,2)+'\n');
console.log('Prepared preview v2; production registry unchanged.');
