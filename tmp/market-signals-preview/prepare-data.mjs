import {writeFile,readFile} from 'node:fs/promises';
import {market} from '../../src/data/market.js';
const legacy=market.signals.filter(s=>!s.placeholder);
const event=(id,type,publishedAt,status,title,description,details,meaning,sources,extra={})=>({id,type,publishedAt,status,title,description,details,meaning,sources,checkedAt:'2026-11-03',...extra});
const registry={schemaVersion:1,edition:'2026-11',reviewedAt:'2026-11-03',
  currentIds:['fns-trusted-notaries','fsb-355','mchd-unified-2027','sfr-key-usage','taxcom-epd-cases'],
  legacyEdition:{id:'2026-08',reviewedAt:'2026-08-24',snapshots:legacy},
  events:[
    event('mchd-fields-1001','regulation','2026-01-21','Действует с 01.02.2026','Обновлены требования к реквизитам МЧД',
      'Уточнены сведения о представителе, подразделениях организации и полномочиях в машиночитаемой доверенности.',
      ['Приказ Минцифры № 1001 изменил требования к форме доверенности. Паспортные реквизиты представителя переведены в дополнительные сведения.','Уточнения касаются также сведений о подразделениях организации и описания полномочий представителя.'],
      'При разборе исторических изменений форм МЧД важно учитывать, какие требования действовали в выбранном периоде.',
      [{label:'Приказ Минцифры № 1001',href:legacy[0].source.href},{label:'Разъяснение Такском',href:legacy[0].additionalSource.href}],
      {effectiveAt:'2026-02-01',history:[{date:'2026-08-24',text:'В подборке Market: изменения реквизитов МЧД.'},{date:'2026-11-03',text:'Сохранено в истории событий.'}],verification:'migrated_from_existing_market'}),
    event('sfr-key-usage','regulation','2026-08-05','Действует с 01.09.2026','Требования СФР к сертификатам КЭП уже действуют',
      'Для отчётности в СФР сохраняется требование к параметрам сертификата. Оно важно при выпуске и перевыпуске КЭП для работы с фондом.',
      ['Такском разъясняет требование к параметру «Согласование ключей» в сертификатах для взаимодействия с СФР с 1 сентября 2026 года.','Техническое требование СФР не означает прекращение действия того же сертификата для всех остальных задач.'],
      'При оценке спроса на перевыпуск КЭП стоит отдельно учитывать изменения требований конкретных информационных систем.',
      [{label:'Разъяснение Такском',href:legacy[1].source.href},{label:'Публикация «Об ЭП и УЦ»',href:'https://t.me/ep_uc/5478'}],
      {effectiveAt:'2026-09-01',carryForward:true,history:[{date:'2026-08-24',text:'В подборке: требование вступит в силу 1 сентября.'},{date:'2026-11-03',text:'Статус обновлён; событие оставлено в подборке.'}],verification:'provider_publication_index_and_local_channel',sourceNote:'Разъяснение поставщика; прямой документ СФР в реестре пока не закреплён.'}),
    event('mchd-unified-2027','regulation','2026-08-04','Вступит в силу 01.09.2027','Единая форма МЧД на Госуслугах — с сентября 2027',
      'Закон № 315-ФЗ предусматривает единую форму МЧД на портале Госуслуг. Вступление в силу запланировано на 1 сентября 2027 года.',
      ['Официальный региональный портал госзакупок сообщает о принятии закона № 315-ФЗ и единой форме машиночитаемой доверенности на Госуслугах.','Дата вступления закона в силу — 1 сентября 2027 года. Изменение ещё предстоит, хотя закон опубликован в августе 2026 года.'],
      'Подготовку к будущей форме МЧД можно учитывать в планах развития продукта заранее.',
      [{label:'Федеральный закон № 315-ФЗ',href:legacy[2].source.href},{label:'Официальное сообщение о законе',href:'https://gz.admtyumen.ru/cms/articles.do?newsId=872'}],
      {effectiveAt:'2027-09-01',carryForward:true,history:[{date:'2026-08-24',text:'Добавлено в Market как будущее изменение.'},{date:'2026-11-03',text:'Сохранено в текущей подборке: срок ещё впереди.'}],verification:'official_regional_publication_and_existing_act_link'}),
    event('taxcom-epd-cases','competitor','2026-09-24','Практика внедрения','Такском продвигает комплексное внедрение ЭПД',
      'На отраслевой конференции компания представила кейсы непрерывного обмена ЭПД: роли участников, роуминг и способы подписания.',
      ['Публикация Такском от 24 сентября посвящена выступлению на «ТрансЛогистике Санкт-Петербург» 22–23 сентября.','В докладе рассматривались роли и доступы, способы подписания, интеграция с учётными системами и работа при нештатных ситуациях. Это сигнал о продвижении внедрения, а не сообщение о запуске новой функции.'],
      'В коммуникации конкурента электронная подпись выступает частью комплексного сценария перевозки, а не отдельной покупкой сертификата.',
      [{label:'Публикация Такском',href:'https://taxcom.ru/baza-znaniy/perevozochnye-dokumenty/novosti/takskom-podelilsya-keysami-perekhoda-na-epd-na-translogistike-sanktpeterburg/'}],
      {company:'Такском',effectiveAt:null,verification:'primary_vendor_page_opened',history:[{date:'2026-09-24',text:'Опубликован материал об отраслевом выступлении.'},{date:'2026-11-03',text:'Включено в первый реестр сигналов Market.'}]}),
    event('fsb-355','regulation','2026-10-16','Изменения опубликованы','ФСБ обновила ряд требований в сфере электронной подписи',
      'Приказ № 355 снимает ограничения по срокам действия ряда требований и актуализирует ссылки на нормативные акты.',
      ['Приказ ФСБ от 25 сентября 2026 года № 355 изменяет акты, связанные с использованием электронной подписи.','В частности, исключены пункты об ограничении срока действия требований к форме квалифицированного сертификата и средствам электронной подписи.'],
      'При планировании работ не стоит считать прежние предельные даты автоматическим прекращением действия обновлённых требований.',
      [{label:'Приказ ФСБ № 355',href:'https://publication.pravo.gov.ru/document/0001202610160004'},{label:'Разбор «Об ЭП и УЦ»',href:'https://t.me/ep_uc/5764'}],
      {effectiveAt:null,verification:'act_text_in_search_index_and_local_channel',history:[{date:'2026-10-16',text:'Опубликован приказ № 355.'},{date:'2026-11-03',text:'Добавлено в текущую подборку.'}],sourceNote:'Официальный URL закреплён; текст акта сверялся по правовой публикации в поисковом индексе и локальному экспорту канала. Разные даты вступления в силу не перенесены в карточку.'}),
    event('fns-trusted-notaries','regulation','2026-10-30','Перечень обновлён','В перечне ФНС — восемь доверенных лиц',
      'В официальный перечень включён фонд «Центр инноваций и информационных технологий» для нотариусов и замещающих их лиц.',
      ['На странице ФНС с обновлением от 30 октября указаны восемь доверенных лиц. Полномочия фонда «Центр инноваций и информационных технологий» ограничены нотариусами и лицами, временно их замещающими.','В перечне для фонда указан срок полномочий до 30 октября 2029 года. Ограничение аудитории сохраняется в карточке.'],
      'Новый канал выдачи КЭП относится к определённой профессиональной аудитории; его нельзя считать расширением выдачи на весь коммерческий спрос.',
      [{label:'Официальный перечень ФНС',href:'https://www.nalog.gov.ru/rn77/related_activities/ucfns/dlucfns/'}],
      {effectiveAt:null,verification:'primary_fns_page_opened',history:[{date:'2026-10-30',text:'Обновлён официальный перечень ФНС.'},{date:'2026-11-03',text:'Событие включено в подборку Market.'}]})
  ]};
await writeFile('research/market/signals/registry-2026-11-03.json',JSON.stringify(registry,null,2));
const audit={reviewedAt:'2026-11-03',scope:'First signals archive and isolated preview; existing Market event data is not overwritten.',included:registry.events.map(e=>({id:e.id,publishedAt:e.publishedAt,effectiveAt:e.effectiveAt,verification:e.verification,sourceNote:e.sourceNote??null,sources:e.sources})),excluded:[{candidate:'Taxcom / Aktiv NFC announcement, 19 October',reason:'The indexed announcement returns a real 404 on the primary site. Not used as a verified new event.'},{candidate:'Treasury paid certificates / bill 619-9',reason:'Only first-reading reporting was found; direct legislative record was not accessible. Not presented as enacted regulation.'}],legacySnapshots:legacy.length};
await writeFile('research/market/signals/source-audit-2026-11-03.json',JSON.stringify(audit,null,2));
console.log(`Prepared ${registry.events.length} archive events and ${registry.currentIds.length} current cards; original three-card edition preserved.`);
