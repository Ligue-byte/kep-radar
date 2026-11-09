import {readFile,writeFile} from 'node:fs/promises';
let css=await readFile('src/styles.css','utf8');
css=css.replace('.market-signals{padding-top:50px}','').replace('.market-signals{padding-top:30px}','');
await writeFile('src/styles.css',css);
let build=await readFile('tmp/market-signals-preview/build.mjs','utf8');
build=build.replace("readFile('tmp/market-signals-preview/app-v2.js','utf8')","readFile('src/market-signals.js','utf8')").replace("readFile('research/market/signals/preview-v2-2026-11-03.json','utf8')","readFile('research/market/signals/registry-2026-11-05.json','utf8')");
build=build.replace('const html=',`const previewApp=app.replace('export function','function').replaceAll("'#market-signals'","'#archive'").replaceAll("'#market'","'#overview'")+\`\nconst controller=createMarketSignals(JSON.parse(document.getElementById('signals-data').textContent));\nconst previewRoot=document.getElementById('signals-app');previewRoot.className='market-signals';\nfunction renderPreview(){controller.mount(previewRoot,{archive:location.hash==='#archive'});}\nwindow.addEventListener('hashchange',()=>{renderPreview();window.scrollTo(0,0);});renderPreview();\`;\nconst html=`);
build=build.replace('<script>${app}</script>','<script>${previewApp}</script>');
await writeFile('tmp/market-signals-preview/build.mjs',build);
const path='docs/MARKET_PAGE_METHOD.md';let method=await readFile(path,'utf8');
const begin=method.indexOf('**Статус контракта, уточнение');const end=method.indexOf('### 5.8.',begin);
method=method.slice(0,begin)+`**Действующий контракт, 5 ноября 2026.** Доработанный макет перенесён на Market по прямому заданию пользователя. Три приоритетные карточки видны сразу, остальные раскрываются кнопкой; текущая подборка ограничена шестью событиями. Общий каталог «Все события» содержит текущие и прежние события без дублей. Это не полная хроника всех публикаций за июль–октябрь.

**Карточки.** Белая карточка с рамкой, padding 22 px, заголовок 20 px, описание 14 px. Заголовок должен назвать участника и конкретное изменение. Общие надзаголовки «Перечень обновлён», «Изменения опубликованы», «Практика внедрения» и теги не выводятся. Над заголовком допускается только полезная подтверждённая дата или статус со сроком: «Действует с…», «Принято · с…», дата мероприятия. Отсутствующая дата не заменяется публикацией источника. «Подробнее» открывает одну панель, на narrow сразу после карточки. Аналитика — только .analysis-note без служебного label.

**Каталог и поиск.** Нет вводного абзаца и счётчиков. Текущий год выбран по умолчанию; год учитывает показы в подборках и значимые даты. «Месяц события» — вступление изменения в силу для регуляторики либо дата изменения/мероприятия для конкурентов. Дата публикации источника хранится отдельно. Без подтверждённой даты событие доступно при «Все месяцы». Тип события — фильтр, не тег. Широкий поиск: заголовок → краткое описание → подробности → источник; совпадения подсвечиваются, для скрытого совпадения показывается поясняющий фрагмент. Все фильтры применяются совместно.

**Данные и история.** Опубликованный реестр research/market/signals/registry-2026-11-05.json формирует src/data/market-signals.js. Предыдущий реестр сохранён. Один ID на событие, повторный показ не создаёт копию. Сохранены оригинальные три карточки, версии основной подборки 3 ноября и текущая версия 5 ноября; снимки доступны в истории. Срез статистики КЭП не управляет событиями. Экономический срез остаётся скрытым через market.financials.visible=false, renderer и данные сохранены.

Подробный контракт: [contracts/MARKET_SIGNALS_PREVIEW_V2.md](contracts/MARKET_SIGNALS_PREVIEW_V2.md).

`+method.slice(end);await writeFile(path,method);
const contractPath='docs/contracts/MARKET_SIGNALS_PREVIEW_V2.md';let contract=await readFile(contractPath,'utf8');
contract=contract.replace('**макет для проверки пользователем**','**перенесено на Market по заданию пользователя**').replace('На основную страницу Market не перенесён.','Перенесён 5 ноября 2026.').replace('Этот документ фиксирует предлагаемое поведение, а не заменяет согласованный контракт автоматически.','Действующие правила также закреплены в §5.7 основной методологии.');
contract=contract.replace('- Верхняя строка: содержательный статус обычным регистром и небольшой нейтральный тег «Регуляторика» / «Конкуренты». Тег обозначает тип, а не важность.','- Верхняя строка — только подтверждённая дата или статус со сроком. Общие надзаголовки «Перечень обновлён», «Изменения опубликованы», «Практика внедрения» и визуальные теги удалены. Тип остаётся в фильтре.');
contract=contract.replace('`research/market/signals/preview-v2-2026-11-03.json`','`research/market/signals/registry-2026-11-05.json`');
const transfer=contract.indexOf('После проверки макета пользователем:');const check=contract.indexOf('## Проверка макета',transfer);
contract=contract.slice(0,transfer)+'Перенесено по прямому заданию пользователя. Сборка и семь standalone-входов проверены; предыдущие реестры сохранены.\n\n'+contract.slice(check);
await writeFile(contractPath,contract);
let index=await readFile('docs/BLOCK_CONTRACTS.md','utf8');index=index.replace('Предлагаемые изменения; статус «макет для проверки», ещё не перенесены на Market','Действующий блок: перенесён на Market 5 ноября 2026').replace('На 3 ноября 2026: для сигналов §5.7 Market разделяет базовые правила, состояние основной страницы и макет v2.','На 5 ноября 2026: правила перенесённых сигналов закреплены в §5.7 Market и контракте блока.');await writeFile('docs/BLOCK_CONTRACTS.md',index);
