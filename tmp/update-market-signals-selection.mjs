import {readFile,writeFile} from 'node:fs/promises';
const input='research/market/signals/registry-2026-11-05.json';
const data=JSON.parse(await readFile(input,'utf8'));
data.events.find(event=>event.id==='fns-trusted-notaries').milestones=[{date:'2026-10-30',label:'Обновление перечня доверенных лиц ФНС'}];
const fsb=data.events.find(event=>event.id==='fsb-355');
fsb.effectiveAt='2026-10-27';fsb.status='Действует с 27.10.2026';
fsb.sources.unshift({label:'Приказ ФСБ № 355 — текст и реквизиты',href:'https://www.kontur-extern.ru/info/normativ/document/1/508848-prikaz-fsb-rf-ot-25-09-2026-n-355',publishedAt:'2026-10-16'});
fsb.verification='legal_act_reproduction_opened_and_channel_corroboration';
fsb.sourceNote='Дата 27.10.2026 подтверждена карточкой и текстом акта в Контур.Экстерн и сообщением ep_uc/5764. Гарант указывает 26.10 на основании даты публикации 15.10; в реквизитах Экстерна указана официальная публикация 16.10 и правило десяти дней. Прямая ссылка официального портала при проверке не открылась.';
fsb.history.push({date:'2026-11-05',text:'Уточнена дата вступления в силу: 27 октября; добавлен опубликованный текст приказа с реквизитами.'});
data.events.push({
 id:'arb-hr-edi-draft',type:'regulation',publishedAt:'2026-10-31',effectiveAt:null,status:'Предложения к проекту',
 title:'АРБ предложила доработать правила использования электронных подписей в кадровом ЭДО',
 description:'Ассоциация просит уточнить проект: сохранить выбор электронных подписей и предусмотреть подписание согласия на кадровый ЭДО КЭП коммерческих УЦ.',
 details:[
 'В письме от 30 октября 2026 года № А26-01/5-457 Ассоциация российских банков изложила замечания к проекту изменений Трудового кодекса, связанному с кадровым ЭДО и использованием национального мессенджера.',
 'АРБ предлагает сохранить действующие возможности применения простой электронной подписи в кадровых документах и предусмотреть подписание согласия работника КЭП, выданной частными российскими удостоверяющими центрами.',
 'Письмо содержит предложения к законопроекту. Оно не устанавливает новые обязательные правила для работодателей.'
 ],
 meaning:'Для коммерческих УЦ важен доступ к сценариям кадрового ЭДО. При оценке рынка нужно отслеживать, какие виды подписей и каналы их получения останутся в принятой редакции.',
 milestones:[{date:'2026-10-30',label:'Письмо АРБ с предложениями'}],
 sources:[{label:'Письмо АРБ от 30.10.2026',href:'https://arb.ru/b2b/docs/pismo_arb_ministru_truda_i_sotsialnoy_zashchity_rossiyskoy_federatsii_kotyakovu_-10708455/'},{label:'Разбор «Об ЭП и УЦ»',href:'https://t.me/ep_uc/5791',publishedAt:'2026-10-31'},{label:'Проект изменений Трудового кодекса',href:'https://regulation.gov.ru/projects/171527/'}],
 checkedAt:'2026-11-05',verification:'primary_arb_letter_opened_during_channel_audit',
 history:[{date:'2026-10-30',text:'АРБ направила предложения по доработке законопроекта.'},{date:'2026-11-05',text:'Событие включено в подборку Market по итогам сверки с каналом.'}]
},{
 id:'treasury-subordinate-certificate',type:'regulation',publishedAt:'2026-10-05',effectiveAt:null,status:'Переход с 05.10.2026',
 title:'Казначейство перешло на новый подчинённый сертификат УЦ',
 description:'С 5 октября УЦ Казначейства выпускает сертификаты с использованием нового подчинённого сертификата. Пользователям важно проверить настройку доверия к обновлённой цепочке.',
 details:[
 'В рамках плановой смены УЦ Федерального казначейства получил новый подчинённый сертификат от Головного удостоверяющего центра. Его использование при создании сертификатов заявителей началось 5 октября 2026 года.',
 'Официальное сообщение Казначейства указывает на необходимость установки нового сертификата УЦ в хранилище «Промежуточные центры сертификации» на рабочем месте пользователя.',
 'Сообщение касается цепочки доверия и настройки рабочего места. Сам по себе переход не означает обязательного перевыпуска личной КЭП всех пользователей.'
 ],
 meaning:'Поддержке и интеграционным командам важно учитывать смену цепочки доверия при разборе ошибок проверки подписей и подключении к системам Казначейства.',
 milestones:[{date:'2026-10-05',label:'Начало выпуска с новым подчинённым сертификатом'}],
 sources:[{label:'Официальное сообщение Казначейства',href:'https://tatarstan.roskazna.gov.ru/press/383644',publishedAt:'2026-10-05'},{label:'Корневые сертификаты УЦ Казначейства',href:'https://roskazna.gov.ru/gis/udostoveryayushchij-centr/kornevye-sertifikaty'},{label:'Публикация «Об ЭП и УЦ»',href:'https://t.me/ep_uc/5720',publishedAt:'2026-10-17'}],
 checkedAt:'2026-11-05',verification:'official_treasury_notice_search_index_and_channel_export',
 history:[{date:'2026-10-05',text:'Начался выпуск с использованием нового подчинённого сертификата УЦ.'},{date:'2026-10-17',text:'Канал «Об ЭП и УЦ» сообщил о переходе.'},{date:'2026-11-05',text:'Событие добавлено в подборку Market.'}]
});
data.currentIds=['fsb-355','arb-hr-edi-draft','treasury-subordinate-certificate','sfr-key-usage','mchd-unified-2027','fns-trusted-notaries'];
data.events.find(event=>event.id==='taxcom-epd-cases').history.push({date:'2026-11-05',text:'Карточка перенесена из текущей подборки в общий каталог; публикация и прежние показы сохранены.'});
data.editions.push({id:'2026-11-05-channel-review',label:'05.11.2026 · Обновление по итогам сверки с каналом',publishedAt:'2026-11-05',entries:data.currentIds.map(eventId=>({eventId,snapshot:structuredClone(data.events.find(event=>event.id===eventId))}))});
data.selectionReason='Согласовано пользователем: три главных события ФСБ, АРБ и Казначейство; три переходящих по раскрытию. Такском остаётся в каталоге.';
const output='research/market/signals/registry-2026-11-05-channel-review.json';
await writeFile(output,JSON.stringify(data,null,2)+'\n');
let generator=await readFile('scripts/build-market-signals-data.mjs','utf8');await writeFile('scripts/build-market-signals-data.mjs',generator.replaceAll('registry-2026-11-05.json','registry-2026-11-05-channel-review.json'));
let preview=await readFile('tmp/market-signals-preview/build.mjs','utf8');await writeFile('tmp/market-signals-preview/build.mjs',preview.replaceAll('registry-2026-11-05.json','registry-2026-11-05-channel-review.json'));
for(const path of ['tmp/build-market-integration.mjs','tmp/verify-market-signals-pages.mjs']){let script=await readFile(path,'utf8');script=script.replace(/length,6/g,'length,8');await writeFile(path,script);}
