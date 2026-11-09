import {readFile,writeFile,rename,readdir} from 'node:fs/promises';
import {join,resolve} from 'node:path';
const root=process.cwd();
const stage=resolve(root,'tmp/market-periods-build-WUeJYA');
const runtime=['market-mchd.js','data/market-mchd.js','styles.css','market-periods.js','data/market-periods.js','market-signals.js','data/market-signals.js','main.js'];
for(const file of runtime){
  const content=await readFile(join(stage,'dist/src',file));
  const target=join(root,'dist/src',file);
  const existing=await readFile(target).catch(()=>null);
  if(existing?.equals(content))continue;
  const temporary=target+'.mchd-transfer.tmp';
  await writeFile(temporary,content);
  await rename(temporary,target);
}
const artifacts=(await readdir(stage)).filter(file=>file.endsWith('просмотр.html'));
for(const file of artifacts){
  const target=join(root,file),temporary=target+'.mchd-transfer.tmp';
  await writeFile(temporary,await readFile(join(stage,file)));
  await rename(temporary,target);
}
await writeFile('tmp/market-periods-integration-build.json',JSON.stringify({stage,artifacts,standaloneSmokeChecks:artifacts.length,mchdTransferred:true},null,2));

const methodPath='docs/MARKET_PAGE_METHOD.md';
let method=await readFile(methodPath,'utf8');
const start=method.indexOf('### 5.6. МЧД'),end=method.indexOf('### 5.7.',start);
if(start<0||end<0)throw new Error('MCHD methodology section not found');
const contract=`### 5.6. МЧД

**Статус.** Согласованный макет перенесён на Market 5 ноября 2026 по прямому заданию пользователя.  Контроллер: \`src/market-mchd.js\`; данные: \`src/data/market-mchd.js\`; монтаж — \`market-mchd-app\` в \`src/main.js\`. Прежний макет сохранён в \`reviews/mchd\` для истории.

**Назначение и период.** Показывать инфраструктурную активность отдельно от выпуска КЭП. Под H2 — нейтральный маркер \`Последние опубликованные данные — июнь 2026\`, который формируется по последней опубликованной таблице, а не по периоду КЭП или дате поста. Без серого контейнера, технического вступления и точной даты проверки. Контрол \`Период\` использует размеры и центрированный SVG-chevron КЭП. Доступны май (04.05.2026) и июнь (21.06.2026); июнь выбран по умолчанию при открытии страницы. Сравнение автоматическое: \`Сравнение: Май 2026 → Июнь 2026\`. Для мая предыдущей сопоставимой базы нет, динамика — прочерк. Даты 2025 остаются исследовательскими до проверки состава и сопоставимости.

**Расчёты.** СКБ Контур и Сертум-Про объединяются один раз. В июне: передано 1 506 856 МЧД, запрошено 2 144 830. Динамика — разность значений между датами таблиц и процент от предыдущего значения; это не выпуск за календарный месяц/квартал и не сумма с начала года. Доля переданных — от представленного объёма: топ-10 узлов плюс отдельно указанный портал ФНС (в июне 4 922 097, включая 1 180 365 через портал), без утверждения о полном охвате рынка. Отсутствующее значение не заменяется нулём.

**Визуал и поведение.** Summary-карточки Контура, кнопка \`Скачать XLSX ↓\`, затем рейтинг с исходными полосами: Контур orange, остальные steel-blue. Строки как у КЭП: padding 5 px 10 px, шрифт 14 px, line-height 1.25. Проценты и количество — два столбца под общей шапкой \`Динамика май–июнь 2026\`; заголовок зависит от выбранной пары. После рейтинга — \`.analysis-note\` без служебного label и сноска о базе доли и неуникальности доверенностей/клиентов. На узком экране карточки идут в одну колонку, таблица прокручивается внутри блока. Обработчики локальны; повторный вход на Market не дублирует их.

**Источники.** Ссылки на таблицы, даты данных и публикаций — в tooltip \`Источники\` у сноски. Для запрошенных МЧД отдельный tooltip summary-карточки сохраняет исключение источника: у СКБ Контур не учтены МЧД, загруженные через собственный узел. ФТС — 49 845 в обеих таблицах: причина неизменности не опубликована, это отмечено tooltip без вывода об отсутствии операций.

**Хранение и обновление.** Проверенные наблюдения и изображения — \`research/market/mchd/verified-snapshots-2026-11-05.json\` и \`source-pages\`. \`node scripts/build-market-mchd-data.mjs\` формирует рабочие данные только из разрешённых сопоставимых дат, проверяя наличие обоих узлов Контура и корректность значений. При новых публикациях сохраняются исходные наблюдения, после проверки расширяется список опубликованных дат. Без новых данных маркер и значения не сдвигаются искусственно. Дата проверки хранится отдельно от дат таблиц. Общая дата обновления сайта остаётся отдельным предложением и этим переносом не добавлена.

**XLSX.** Узел → значение выбранного периода → доля → значение предыдущего периода → абсолютное изменение → процент → источник. Сравнение находится после доли; отсутствующая база выгружается пустой. Даты таблиц указаны в названиях колонок.

`;
method=method.slice(0,start)+contract+method.slice(end);
await writeFile(methodPath,method);
const indexPath='docs/BLOCK_CONTRACTS.md';
let index=await readFile(indexPath,'utf8');
index=index.replace(/\| МЧД, макет \|[^\n]+/, '| МЧД | §5.6 [методологии Market](MARKET_PAGE_METHOD.md), [исторический макет](../reviews/mchd/index.html#market) | Действующий блок: перенесён на Market 5 ноября 2026 |');
index=index.replace('На 5 ноября 2026: правила перенесённых сигналов закреплены в §5.7 Market и контракте блока. Остальные секции не пересматриваются этим документом.','На 5 ноября 2026: правила перенесённых МЧД и сигналов закреплены в §5.6–5.7 Market; прочие секции этим переносом не изменяются.');
await writeFile(indexPath,index);
console.log('Synchronized checked runtime and '+artifacts.length+' standalone pages, preserving dist/reviews; Market MCHD contract updated.');
