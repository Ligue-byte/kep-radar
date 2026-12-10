import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const root='research/updates/2026-12-04-editorial-rework', dir=`${root}/remaining`;
const read=async f=>JSON.parse(await fs.readFile(`${root}/${f}`,'utf8'));
const snapshot=await read('remaining/before.json');
const rows=snapshot.structuredContent.sheets[0].data[0].rowData;
const baseline=await read('site-model-before.json');
const draft=(await read('integrated-draft.json')).rows;
const original=n=>draft.find(x=>x.number===n);
const text=c=>c?.userEnteredValue?.stringValue??c?.formattedValue??'';
const current=new Map(rows.map((r,i)=>({row:i+1,v:r.values})).filter(x=>text(x.v[13])==='04.12.2026'&&Number(text(x.v[0]))>=13).map(x=>[Number(text(x.v[0])),x]));
assert.equal(current.size,33);
const old=(n,c)=>text(current.get(n).v[c]);
const cfg=new Map();
function set(n,b,c,d,g,changed=false,links=[]){cfg.set(n,{n,row:current.get(n).row,id:old(n,15),b,c,d,g,changed,links});}
const products=page=>`${page} → «ПРОДУКТЫ И ЦЕНЫ» → «Что продает и как упаковывает»`;
const signalPath='Market → «СИГНАЛЫ РЫНКА» → «Что меняется в регуляторике и у конкурентов»';
const functionsPath=page=>`${page} → «ФУНКЦИОНАЛЬНОСТЬ» → «Что умеет продукт и корпоративный контур» → «ДЛЯ ПОЛЬЗОВАТЕЛЯ»`;
const comparisonPath='Сравнение УЦ → «ВОЗМОЖНОСТИ» → «Возможности и решения УЦ» → «Для пользователя»';
const sourceLabel=s=>String(s.shortLabel??s.label).replace(/\s*↗$/,'')+' ↗';
const embedded=x=>x ? `${x.before??x.text??''}${x.linkText??''}${x.source?.label&&!x.linkText?' '+x.source.label:''}${x.after??''}${(x.extraSources??[]).map(s=>' '+s.text+(s.after??'')).join('')}`.replace(/ {2,}/g,' '):'';
function linksForEmbedded(x){return x?[...(x.source?.href?[{text:x.linkText??x.source.label,url:x.source.href}]:[]),...(x.extraSources??[]).map(s=>({text:s.text,url:s.href}))]:[];}
function eventText(e){const src=e.sources??[];return `СВЁРНУТАЯ КАРТОЧКА — видно сразу\n\n${[e.date,...(e.tags??(e.status?[e.status]:[]))].filter(Boolean).join(' · ')}\n${e.title}\n${e.summary}\nПодробнее ↓\n${src[0]?sourceLabel(src[0]):''}\n\nПОСЛЕ НАЖАТИЯ «ПОДРОБНЕЕ»\n\n${e.title}\n\n${e.details}${e.caveat?'\n\nВажно учитывать. '+e.caveat:''}\n\n${e.whyItMatters}\n\nОсновной источник\n${src[0]?sourceLabel({...src[0],shortLabel:undefined}):''}${src.length>1?'\n\nДополнительные источники\n'+src.slice(1).map(s=>sourceLabel({...s,shortLabel:undefined})).join('\n'):''}`;}
function eventLinks(e){return (e.sources??[]).flatMap(s=>[{text:sourceLabel(s),url:s.href},{text:sourceLabel({...s,shortLabel:undefined}),url:s.href}]);}
function marketSignal(e){return `СВЁРНУТАЯ КАРТОЧКА\n\n${e.displayDate??e.status??''}\n${e.title}\n${e.description}\nПодробнее ↓\n${sourceLabel(e.sources[0])}\n\nПОСЛЕ НАЖАТИЯ «ПОДРОБНЕЕ»\n\n${e.title}\n${e.effectiveAt?'Вступление в силу: '+e.effectiveAt+'\n':''}${e.details.join('\n\n')}\n\n${e.meaning}\n\nИсточники\n${e.sources.map(sourceLabel).join('\n')}`;}
for(const [n,id,from,to,why] of [
 [13,'sfr-key-usage','Текущая подборка','Все события','Сентябрьское требование не становится новым событием ноября. Новая редакция разъяснения была отклонена; предлагается только убрать карточку из текущей подборки, сохранив её в общем списке.'],
 [14,'mchd-unified-2027','Текущая подборка','Все события','Это принятый закон № 315-ФЗ, а не новый проект № 172859. Закон сохраняется в общем списке; подтверждения нового изменения его условий нет.'],
 [15,'rpn-mchd-representatives-2026','Все события','Текущая подборка','Подтверждённое вступление требования 4 декабря меняет обязательный процесс для представителей организаций и ИП. Поэтому карточка включается в текущую подборку ноябрьского обзора.']]){
 const e=baseline.marketSignalsData.events.find(x=>x.id===id);assert.ok(e,id);
 const content=marketSignal(e);
 set(n,`${signalPath} → «${e.title}» → место в подборке`, `РАСПОЛОЖЕНИЕ: «${from}»\n\n${content}`,`РАСПОЛОЖЕНИЕ: «${to}»\n\n${content}`,`${why} Согласуется только место. Текст, ID, даты и ссылки не меняются; приведены целиком для понимания контекста.`,false,eventLinks(e));
}
set(16,'Market → «ДЕМОГРАФИЯ ПОТЕНЦИАЛЬНОГО СПРОСА» → «Как меняется потенциальная клиентская база» → «Открыть ↓» → НПД, период и пояснение',`ДО «ОТКРЫТЬ ↓» — данные скрыты.\n\nПОСЛЕ РАСКРЫТИЯ\n\n${old(16,2)}`,`ДО «ОТКРЫТЬ ↓» — данные скрыты.\n\nПОСЛЕ РАСКРЫТИЯ\n\n${old(16,3)}`,'Согласованный текст и значения сохранены. Обновляется октябрьский срез НПД и связанные период и пояснение; 17 961 088 / 14 900 605 − 1 ≈ 20,5 %. КЭП остаётся за январь–октябрь.');
function promoText(p){return `ВИДНО СРАЗУ — карточка целиком, без «Подробнее»\n\n${p.label??'СПЕЦПРЕДЛОЖЕНИЕ'}\n${p.title}\n${p.value}\n${p.description}${p.note?'\n'+p.note:''}${p.valueInfo?'\n\nТОЛЬКО В TOOLTIP INFO-ИКОНКИ ПОСЛЕ «'+p.value+'»\n\n'+embedded(p.valueInfo):'\n\nTooltip у значения отсутствует.'}`;}
const konturPromo=structuredClone(baseline.kontur.productsV2.promotions[0]);
for(const loc of original(21).siteLocations)konturPromo[loc.field.split('.').at(-1)]=loc.after;
set(17,`${products('Контур')} → «Акции и специальные предложения» → «Универсальная КЭП + сервисы Контура в подарок» → замена всей карточки`,promoText(baseline.kontur.productsV2.promotions[0]),promoText(konturPromo),'Содержательная редакция 2 уже была вынесена на вычитку; сейчас текст сохранён, уточнено отображение. В видимой карточке остаются аудитория, промокод, пакеты и срок; существенные исключения и расхождение PDF с лендингом — только в tooltip. «Примечание», «Условие» и «Tooltip» не становятся заголовками сайта. F относится к прежней одобренной редакции 1.',false,linksForEmbedded(konturPromo.valueInfo));
const kepMchd=baseline.kontur.productsV2.promotions[1],newKepTooltip=original(22).siteLocations[1].after;
set(18,`${products('Контур')} → «Акции и специальные предложения» → «КЭП + МЧД» → info-иконка непосредственно после «от 4 624 ₽»`,`ВИДНО СРАЗУ — без изменения\n\n${kepMchd.title}\n${kepMchd.value}\n${kepMchd.description}\n\nTOOLTIP У ЦЕНЫ\n\n${embedded(kepMchd.valueInfo)}`,`ВИДНО СРАЗУ — без изменения\n\n${kepMchd.title}\n${kepMchd.value}\n${kepMchd.description}\n\nTOOLTIP У ЦЕНЫ\n\n${embedded(newKepTooltip)}`,'Учтено ваше указание: основная цена берётся со страницы КЭП — от 4 624 ₽; в tooltip две официальные ссылки и расхождение с 5 566 ₽ за 12 месяцев. Цена, заголовок и описание не меняются. Предложенная ранее редакция 2 tooltip сохранена; F относится к прежней редакции 1 и не считается новым согласованием.',false,[...linksForEmbedded(kepMchd.valueInfo),...linksForEmbedded(newKepTooltip)]);
for(const [start,count,orig,roleIndex] of [[19,5,23,0],[24,5,24,1],[29,2,25,2]]){
 const role=baseline.kontur.productsV2.baseOffers[roleIndex];
 const proposed=original(orig).siteLocations.filter(x=>x.after&&typeof x.after==='object'&&x.after.name);
 assert.equal(proposed.length,count);
 const finalCount=role.tariffs.length+count;
 const finalMeta=role.meta.replace(/\d+ варианта?/,`${finalCount} ${finalCount>=5?'вариантов':'варианта'}`);
 for(let i=0;i<count;i++){
  const n=start+i,t=proposed[i].after;
  // The employee NFC period was corrected to 15 months in the split version.
  if(n===28)t.price='7 900 ₽ / 15 мес.';
  const collapsed=meta=>`СВЁРНУТАЯ КАРТОЧКА\n\n${role.role}\n${role.price}\n${meta}\nПодробнее ↓`;
  set(n,`${products('Контур')} → «Базовые КЭП» → «${role.role}» → «Подробнее ↓» → строка «${t.name}»`,`${collapsed(role.meta)}\n\nПОСЛЕ «ПОДРОБНЕЕ»\n\nСтрока «${t.name}» отсутствует. Остальные тарифы сохраняются.`,`${collapsed(finalMeta)}\n\nПОСЛЕ «ПОДРОБНЕЕ» — добавляем одну строку\n\n${role.detailLabel??'Тариф'} | Цена | Состав и отличия\n${t.name} | ${t.price} | ${t.includes.join(' · ')}`,`Одна строка — один новый тариф; сравнение базовой цены не меняется. Состав отображается сплошным текстом через « · », как в существующей таблице, без нового маркированного списка. Показанный счётчик ${finalCount} — итог всего пакета добавлений для роли «${role.role}»; при частичном согласовании вычисляется по фактически выбранным тарифам. Основная цена и срок свёрнутой карточки сохраняются.`);
 }
}
const mchd=baseline.kontur.productsV2.otherOffers.find(x=>x.comparisonId==='mchd');
function mchdCard(description){return `ВИДНО СРАЗУ\n\n${mchd.title}\n${mchd.price}\n${description}\n${mchd.meta}\nПодробнее ↓\n\nПОСЛЕ «ПОДРОБНЕЕ»\nТаблица «${mchd.detailLabel} | Цена | Состав и отличия» сохраняется без изменения строк и цен.`;}
set(31,`${products('Контур')} → «Другие продукты и решения» → «Контур.Доверенность» → видимое описание`,mchdCard(mchd.description),mchdCard(original(26).siteLocations[0].after),'Предложенная ранее редакция 2 сохранена дословно; F относится к прежней одобренной редакции 1. Уточняется срок расходования оплаченного пакета: до исчерпания, максимум 12 месяцев после покупки. Это видимый абзац карточки; цены и содержимое раскрываемой таблицы здесь не меняются.');
const finite='Пакет действует до исчерпания МЧД, но не более 12 месяцев после покупки.';
const terms=mchd.tariffs.filter(t=>['mchd-1','mchd-5','mchd-unlimited'].includes(t.comparisonId)).map(t=>({name:t.comparisonId==='mchd-5'?'Пакет 5 МЧД':t.comparisonId==='mchd-unlimited'?'Безлимитный тариф':'1 МЧД',price:t.price,old:t.priceInfo?.text??mchd.priceInfo.text,extra:t.comparisonId==='mchd-unlimited'?'Тариф действует 12 месяцев после покупки.':finite}));
const comparisonTerms=after=>terms.map(t=>`СТРОКА «${t.name}», КОЛОНКА «Контур»\nВидно сразу: ${t.price}\nTooltip info-иконки у цены: ${t.old}${after?' '+t.extra:''} Тарифы сервиса ↗`).join('\n\n');
set(32,'Сравнение УЦ → «ЦЕНЫ» → «Цены и состав предложения» → «МЧД» → колонка «Контур» → info у цен в строках «1 МЧД», «Пакет 5 МЧД», «Безлимитный тариф»',comparisonTerms(false),comparisonTerms(true),'Исправлено предложение: одного внутреннего поля срока недостаточно — существующий tooltip показывает priceInfo. Предлагается дописать срок в три действующие подсказки с сохранением онлайн-условий, региона и ссылки. Для конечных пакетов указан предел расходования; для безлимита — срок тарифа. Видимые цены не меняются.',true,[{text:'Тарифы сервиса ↗',url:'https://kontur.ru/mchd/price'}]);
const osn=baseline.competitors.osnovanie,emp=osn.productsV2.baseOffers.find(x=>x.role==='Сотрудник'),expert=emp.tariffs.find(t=>t.name==='Эксперт');
const expertText=price=>`СВЁРНУТАЯ КАРТОЧКА — без изменения\n\n${emp.role}\n${emp.price}\n${emp.meta}\nПодробнее ↓\n\nПОСЛЕ «ПОДРОБНЕЕ»\n\n${emp.detailLabel??'Тариф'} | Цена | Состав и отличия\n${expert.name} | ${price} | ${expert.includes.join(' · ')}`;
set(33,`${products('Основание')} → «Базовые КЭП» → «Сотрудник» → «Подробнее ↓» → «Эксперт» → столбец «Цена»`,expertText(expert.price),expertText('9 280 ₽'),'Согласованная замена 9 200 → 9 280 ₽ сохранена. Меняется только цена существующего тарифа «Эксперт» для сотрудника. Базовая цена карточки 3 200 ₽, состав и другие роли не меняются.');
const egais=original(30).siteLocations[0].after;
set(34,`${products('Основание')} → «Другие продукты и решения» → новая карточка «КЭП для ЕГАИС»; info у «4 850 ₽»`,'Карточка «КЭП для ЕГАИС» в этом подразделе отсутствует.',`ВИДНО СРАЗУ — одна карточка, без вариантов и без «Подробнее»\n\n${egais.title}\n${egais.price}\n${egais.description}\n\nTOOLTIP INFO-ИКОНКИ ПОСЛЕ «4 850 ₽»\n\n${egais.priceInfo.text} ${egais.priceInfo.source.label}`,'Убрана неоднозначность вариантов: одна карточка по записи API № 1059, с одной ценой и одним описанием. Противоречивая запись № 1060 не используется. Ранее подготовленный локальный макет остаётся в истории; новые HTML по текущему поручению не готовятся. Для проверки здесь приведена вся карточка и отдельный tooltip.',false,[{text:egais.priceInfo.source.label,url:egais.priceInfo.source.href}]);
const accreditation=structuredClone(original(31).siteLocations[0].after);
accreditation.summary='Основание подтвердило государственную аккредитацию: УЦ сохраняет право выпускать квалифицированные сертификаты.';
accreditation.details='Решение комиссии по государственной аккредитации принято 26 ноября 2026 года; в реестре Минцифры указан действующий статус УЦ.';
set(35,'Основание → «СОБЫТИЯ И ВАЖНЫЕ ИЗМЕНЕНИЯ» → «Что меняется у Основания» → новая карточка «Основание подтвердило аккредитацию»','Карточка об этом решении комиссии отсутствует.',eventText(accreditation),'Сокращена свёрнутая карточка: решение и его практический результат. Дата решения и реестр остаются в раскрытии, дата проверки источника — в H, а не в тексте сайта. Аналитический абзац в раскрытии без подписи «Почему важно». Срок аккредитации не придуман.',true,eventLinks(accreditation));
const partner=osn.salesV2.partnerModel;
const partnerNote='Агенты — 20 % с оплаченных услуг; интеграторы автоперевыпуска — 50 % с лицензии, подключение после проверки службы безопасности.';
const partnerText=note=>`ВИДНО СРАЗУ — без раскрытия и без tooltip\n\n${partner.label}\n${partner.value}\n${note}`;
set(36,'Основание → «ПРОДАЖИ И КАНАЛЫ» → «Как устроены покупка и дистрибуция» → «КАК ПРОДАЮТ» → «Партнерская модель» → абзац под значением',partnerText(partner.note),partnerText(partnerNote),'Меняется только нижний абзац: к действующей комиссии агентов добавляются подтверждённая экономика интеграторов автоперевыпуска и ограничение подключения. Название и значение партнёрской модели сохраняются. Сокращено до одного предложения; новый подраздел и отдельная подсказка не создаются.',true);
set(37,`${products('Основание')} → оранжевая аналитическая плашка после продуктового блока → последнее предложение`,`ВИДНО СРАЗУ — плашка без заголовка\n\n${osn.productsV2.analysis}`,`ВИДНО СРАЗУ — плашка без заголовка\n\n${original(34).siteLocations[0].after}`,'Точная замена последнего предложения: «Полный актуальный публичный прайс базовых тарифов не раскрыт» → «Базовые тарифы и комплектация опубликованы в открытом каталоге». Причина — найден открытый официальный каталог. Первые два предложения сохранены; подпись «Текст плашки» на сайт не добавляется.');
const sabyBefore=baseline.competitors.tenzor.events.find(x=>x.title.includes('автоматизирует'));
const sabyAfter=structuredClone(original(36).siteLocations[0].after);
sabyAfter.sources[0].shortLabel='Saby Docs';
sabyAfter.caveat='Объявленное окно внедрения — 28 ноября–5 декабря; доступность всем клиентам не подтверждена.';
sabyAfter.whyItMatters='Клиент может подключиться к ЭДО с государственной КЭП, без покупки сертификата оператора. УЦ конкурируют также за сопровождение подписи и её совместимость с сервисами.';
set(38,'Тензор / Saby → «СОБЫТИЯ И ВАЖНЫЕ ИЗМЕНЕНИЯ» → «Что меняется у Тензора» → замена существующей карточки «Saby автоматизирует подготовку электронной подписи к работе»',eventText(sabyBefore),eventText(sabyAfter),'Вместо пересказа настроек показан новый клиентский сценарий и механизм влияния на УЦ: вход в ЭДО с государственной КЭП без продажи собственного сертификата. Не делается неподтверждённый вывод о сотрудничестве всех УЦ с государственными УЦ. Технические шаги и дата проверки убраны из карточки; статус анонса и ограничение доступности сохранены. Аналитический абзац без отдельного заголовка.',true,[...eventLinks(sabyBefore),...eventLinks(sabyAfter)]);
const taxcom=baseline.competitors.taxcom,taxPromo=original(39).siteLocations[0].after;
set(39,`${products('Такском')} → «Акции и специальные предложения» → вместо сообщения о завершившейся акции — карточка «Скидки при открытии счёта в Альфа-Банке»`,`ВИДНО СРАЗУ — сообщение вместо карточек\n\n${taxcom.productsV2.promotionsEmptyNote}`,promoText(taxPromo),'Компактная карточка: 20 % на КЭП либо 30 % на ЭДО/ЭПД, одно предложение на выбор; аудитория, срок и менеджер не потеряны. Перечень подходящих видов КЭП вынесен в tooltip. Фиксированного лимита знаков для акций методика не задаёт: использовано краткое описание, а не выдуманный лимит. «Условие» не добавляется как новый заголовок сайта. При появлении акции прежнее сообщение об отсутствии действующих карточек автоматически исчезает.',false,linksForEmbedded(taxPromo.valueInfo));
const presence=original(42).siteLocations[0].after[0];
set(40,'Такском → «ПРИСУТСТВИЕ И ДОВЕРИЕ» → «Публичные эксперты и клиентская репутация» → левая колонка «ПРОФЕССИОНАЛЬНОЕ ПРИСУТСТВИЕ» → новая карточка «Translogistica Ural 2026»','Карточка «Translogistica Ural 2026» отсутствует. Три уже показанных мероприятия сохраняются.',`ВИДНО СРАЗУ — карточка целиком, без «Подробнее»\n\n${presence.date} · ${presence.tags.join(' · ')}\n${presence.title}\n${presence.description}\n${presence.source.label} ↗`,'Приведено к контракту профессионального присутствия: дата проведения, одна подтверждённая роль, публичное название, одно предложение о действии и теме, официальный источник. Добавляется одно мероприятие первым по дате; три прежних сохраняются. ФИО, названия докладов и пересказ программы не добавляются. Соседняя клиентская репутация не затрагивается.',false,[{text:presence.source.label+' ↗',url:presence.source.href}]);
const astralChange=original(43).siteLocations, mobile=astralChange[0];
mobile.after.description='КЭП с токена применяется на смартфоне; для подписания от имени организации сертификатом физлица требуется МЧД в профиле.';
mobile.after.comparisonNote=mobile.after.description;
const astralSourceLabels=['Астрал ЭТ','Доки — приложение водителя','Доки — документация приложения','Доки — добавление сертификата','Доки — подписание с токеном','1С-ЭПД'];
for(const loc of astralChange)loc.after.sources.forEach((s,i)=>s.label=astralSourceLabels[i]);
astralChange[1].after.sources=astralChange[1].after.sources.filter((s,i)=>[3,4,5].includes(i));
astralChange[2].after.sources=astralChange[2].after.sources.filter((s,i)=>[0,1].includes(i));
const status=x=>({conditional:'Есть с условиями',unconfirmed:'Не подтверждено',available:'Есть'})[x.status];
const profileMobile=x=>`ВИДНО СРАЗУ — карточка, без «Подробнее» и без нового tooltip\n\nМобильная ЭП\n${status(x)}\n${x.solutionName?x.solutionName+' — ':''}${x.description}`;
set(41,`${functionsPath('Калуга Астрал')} → карточка «Мобильная ЭП» → видимые статус и абзац`,profileMobile(mobile.before),profileMobile(mobile.after),'Это видимый текст карточки «Мобильная ЭП», а не tooltip. В D теперь учтено фактически отображаемое имя решения «Доки» перед описанием. «Есть с условиями» относится к работе в конкретном приложении с токеном; собственная КЭП с ключом на смартфоне без токена не заявляется. Другие оси функциональности профиля не меняются.',true);
function capability(x){const s=x.sources??[];return `ВИДНО СРАЗУ В ЯЧЕЙКЕ\n\n${{available:'✓',conditional:'◐',unconfirmed:'—'}[x.status]} ${status(x)}${x.solutionName?'\n'+x.solutionName:''}\n${x.comparisonNote??x.description}\n\nTOOLTIP СТАТУСА — по нажатию, наведению или фокусу\n\n${x.description}\n${s.map(a=>sourceLabel({...a,shortLabel:undefined})).join(' · ')}\nОткрыть профиль УЦ`;}
for(const [n,loc]of [[42,astralChange[1]],[43,astralChange[2]]]){
 const name=n===42?'Подписание через NFC':'Мобильная КЭП без токена';
 set(n,`${comparisonPath} → строка «${name}» → колонка «Калуга Астрал» → видимая ячейка и tooltip статуса`,capability(loc.before),capability(loc.after),n===42?'Показаны оба состояния ячейки, включая имя решения «Доки / 1С-ЭПД». NFC подтверждено в конкретных приложениях; это не подтверждает собственную КЭП без токена. Содержание наследуется из профиля, а не создаётся как независимая версия сравнения.':'Статус «Не подтверждено» сохранён: отправка в Госключ или «Мою подпись» ФНС не подтверждает собственную КЭП Астрала с ключом на смартфоне. Уточняется только пояснение; показаны видимый абзац и tooltip.',n===42,[...loc.before.sources,...loc.after.sources].map(a=>({text:sourceLabel({...a,shortLabel:undefined}),url:a.href})).concat([{text:'Открыть профиль УЦ',url:'https://ligue-byte.github.io/kep-radar-site/#competitor/astral'}]));
}
const astral=baseline.competitors.astral,perpetual=astral.productsV2.addons.find(x=>x.title.includes('бессрочная'));
const addon=price=>`ДО «ПОДРОБНЕЕ» — цена позиции скрыта\n\n${astral.productsV2.addonsTitle}\n7 позиций\nПодробнее ↓\n\nПОСЛЕ «ПОДРОБНЕЕ»\n\nПозиция | Цена | Условие\n${perpetual.title} | ${price} | ${perpetual.condition}`;
set(44,`${products('Калуга Астрал')} → «${astral.productsV2.addonsTitle}» → «Подробнее ↓» → «${perpetual.title}» → столбец «Цена»`,addon(perpetual.price),addon('4 500 ₽'),'Это замена цены 4 700 → 4 500 ₽ в уже существующей строке раскрытой таблицы, не новый tooltip. Название позиции и условие не меняются. В сравнении УЦ бессрочная лицензия отсутствует; связанная правка сравнения снята. Прежнее замечание «не публиковать в таком виде» сохранено, новая версия не объявляется согласованной.');
const astralPromo=original(45).siteLocations[0].after;
set(45,`${products('Калуга Астрал')} → «Акции и специальные предложения» → новая карточка «Астрал Отчет 5.0 + Астрал Доверенность»; info у «5 МЧД за 1 000 ₽»`,`ВИДНО СРАЗУ — сообщение вместо карточек\n\n${astral.productsV2.promotionsEmptyNote}`,promoText(astralPromo),'Краткая карточка сохраняет существенное ограничение: 1 000 ₽ — за пять МЧД при оплаченной лицензии отчётности, её цена не входит в сумму. В tooltip только бессрочность акции и неизвестный срок использования пакета со ссылкой. Слово «Условие» не становится заголовком сайта. Прежнее сообщение об отсутствии акций исчезает автоматически при добавлении карточки.',false,linksForEmbedded(astralPromo.valueInfo));
assert.equal(cfg.size,33);
const requests=[];
function rich(value,links){const groups=new Map();for(const l of links){if(!l.text||!l.url)continue;const list=groups.get(l.text)??[];if(!list.includes(l.url))list.push(l.url);groups.set(l.text,list);}const hits=[];for(const [caption,urls]of groups){let start=0,index=0;while((start=value.indexOf(caption,start))>=0){hits.push({start,end:start+caption.length,url:urls[index++%urls.length]});start+=caption.length;}}
 const unique=[...new Map(hits.map(h=>[h.start,h])).values()].sort((a,b)=>a.start-b.start);const runs=[];let end=-1;for(const h of unique){if(h.start<end)continue;runs.push({startIndex:h.start,format:{link:{uri:h.url}}});if(h.end<value.length)runs.push({startIndex:h.end,format:{}});end=h.end;}return {userEnteredValue:{stringValue:value},textFormatRuns:runs};}
function update(row,col,cell,fields){requests.push({updateCells:{start:{sheetId:1945117190,rowIndex:row-1,columnIndex:col},rows:[{values:[cell]}],fields}});}
for(const x of cfg.values()){
 assert.ok(x.b&&x.c&&x.d&&x.g);assert.ok(!/Посмотреть тарифы/.test(x.b+x.c+x.d));assert.ok(!/Почему важно:/.test(x.d));
 const route=x.n<=16?'#market':x.n<=31?'#kontur':x.n===32?'#comparison':x.n<=37?'#competitor/osnovanie':x.n===38?'#competitor/tenzor':x.n<=40?'#competitor/taxcom':x.n===42||x.n===43?'#comparison':'#competitor/astral';
 const url='https://ligue-byte.github.io/kep-radar-site/'+route;
 const previous=current.get(x.n).v;
 for(const [col,value]of [[1,x.b],[2,x.c],[3,x.d]]){
  const cell=rich(value,col===1?[]:x.links);
  cell.note=(previous[col]?.note??'')+`\n\nИстория до уточнения 04.12.2026: ${text(previous[col])}\nЗамечание пользователя: ${old(x.n,4)}\nРешение пользователя: ${old(x.n,5)}\nПостоянный ID: ${x.id}`;
  update(x.row,col,cell,'userEnteredValue,textFormatRuns,note');
 }
 // Whole-cell links are explicit: Sheets normalizes a run at zero into this field.
 update(x.row,1,{userEnteredFormat:{textFormat:{link:{uri:url}}}},'userEnteredFormat.textFormat.link');
 const priorG=previous[6];update(x.row,6,{userEnteredValue:{stringValue:x.g},note:(priorG?.note??'')+'\n\nПрежний ответ исполнителя, 04.12.2026:\n'+text(priorG)},'userEnteredValue,note');
 const oldVersion=old(x.n,8).match(/^v(\d+)/)?.[1]??'1';const version=Number(oldVersion)+(x.changed?1:0);
 const approved=old(x.n,5)==='Согласовано'&&[16,33].includes(x.n);
 const state=`v${version} · ${approved?'согласованная редакция сохранена':x.changed?'новая редакция на вычитке':'на вычитке; показаны точные состояния'} · HTML отложен по поручению · не применено`;
 update(x.row,8,{userEnteredValue:{stringValue:state},note:(previous[8]?.note??'')+'\n\nДо уточнения: '+old(x.n,8)},'userEnteredValue,note');
 const basis=old(x.n,12)+`\n04.12.2026: уточнены фактические подписи, место и состояния по src/main.js и действующим методикам. ${x.changed?'Содержательное уточнение: v'+version+'; прежнее F не согласует эту новую версию.':'Сам текст предложения сохранён, кроме исправления представления полей; E/F сохранены.'} HTML других страниц отложен прямым поручением пользователя. Источники и дата проверки в H не переименованы в новую проверку.`;
 update(x.row,12,{userEnteredValue:{stringValue:basis}},'userEnteredValue');
 requests.push({autoResizeDimensions:{dimensions:{sheetId:1945117190,dimension:'ROWS',startIndex:x.row-1,endIndex:x.row}}});
}
const outline=[...cfg.values()].map(({n,row,id,b,c,d,g,changed})=>({n,row,id,b,c,d,g,changed}));
await fs.writeFile(`${dir}/proposals.json`,JSON.stringify(outline,null,2));
await fs.writeFile(`${dir}/requests.json`,JSON.stringify(requests));
await fs.writeFile(`${dir}/typed-proposals.json`,JSON.stringify({accreditation,sabyAfter,partnerNote,astralChange,comparisonMchdTooltips:terms.map(t=>({...t,text:t.old+' '+t.extra})),konturPromo,taxPromo,astralPromo},null,2));
const validation={rows:cfg.size,numbers:[...cfg.keys()],requests:requests.length,changedVersions:[...cfg.values()].filter(x=>x.changed).map(x=>x.n),professionalDescriptionLength:presence.description.length,promotions:[konturPromo,taxPromo,astralPromo].map(x=>({title:x.title,description:x.description.length,note:x.note?.length??0,tooltip:embedded(x.valueInfo).length})),noHtml:true,noSiteChanges:true};
assert.ok(presence.description.length>=70&&presence.description.length<=150);
for(const req of requests){if(req.updateCells){assert.ok(![4,5,7,9,10,11,13,14,15,16].includes(req.updateCells.start.columnIndex));assert.ok(req.updateCells.start.rowIndex>=69);}}
await fs.writeFile(`${dir}/validation-prewrite.json`,JSON.stringify(validation,null,2));
console.log(JSON.stringify(validation));
