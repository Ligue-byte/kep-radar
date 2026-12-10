import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const dir='research/updates/2026-12-04-editorial-rework';
const before=JSON.parse(await fs.readFile(`${dir}/sheet-before.json`,'utf8')).structuredContent;
const originals=before.sheets[0].data[0].rowData;
const rows=(await Promise.all(['market','kontur','competitors'].map(async name=>JSON.parse(await fs.readFile(`${dir}/${name}-draft.json`,'utf8')).rows))).flat().sort((a,b)=>a.number-b.number);
assert.equal(rows.length,45);assert.equal(new Set(rows.map(r=>r.id)).size,45);
const titles=[
 'Market → Как меняется рынок → подписи выбранных периодов',
 'Market → Сигналы → Т-Банк → строка периода над заголовком',
 'Market → Выводы → карточка 1 → тезис, факт, значение',
 'Market → Выводы → карточка 2; Сигналы → Т-Банк → описание, значение, раскрытие',
 'Market → Выводы → карточка 3 → тезис, факт, значение',
 'Market → Выводы → карточка 4 → тезис, факт, значение',
 'Market → Демография → Юридические лица → количество, дата, динамика',
 'Market → Демография → ИП и КФХ → количество, дата, динамика',
 'Market → Демография → общие период и пояснение',
 'Перенести: Market → Сигналы → обязательные ЭПД → из текущей подборки в «Все события»',
 'Снять новую редакцию: Market → Сигналы → требования СФР к сертификатам',
 'Перенести: Market → Сигналы → предложения АРБ по кадровому ЭДО → «Все события»',
 'Перенести: Market → Сигналы → КЭП нотариусам → «Все события»',
 'Market → Сигналы → Госключ в Диадоке → карточка',
 'Заменить ссылки: Market → Источники и методика → КЭП и МЧД',
 'Кандидат: Market → Сигналы → платная проверка паспорта → карточка и раскрытие',
 'Добавить: Market → Сигналы → проект реквизитов МЧД №172859 → карточка и раскрытие',
 'Добавить: Market → Сигналы → платная выдача части КЭП Казначейства → карточка и раскрытие',
 'Market → Сигналы → состав и порядок текущей подборки / каталог «Все события»',
 'Market → Демография → НПД → количество, дата, динамика; общие период и пояснение',
 'Заменить: Контур → Продукты и цены → Акции → «Универсальная КЭП + сервисы в подарок» → вся карточка',
 'Заменить только tooltip: Контур → Продукты и цены → Акции → «КЭП + МЧД» → info у цены «от 4 624 ₽»',
 'Добавить 5 вариантов: Контур → Продукты и цены → Базовые КЭП → Руководитель / ИП → раскрытие «Посмотреть тарифы»; заменить meta',
 'Добавить 5 вариантов: Контур → Продукты и цены → Базовые КЭП → Сотрудник → раскрытие «Посмотреть тарифы»; заменить meta',
 'Добавить 2 варианта: Контур → Продукты и цены → Базовые КЭП → Физлицо → раскрытие «Посмотреть тарифы»; заменить meta',
 'Контур → Продукты и цены → Другие продукты → Контур.Доверенность → описание; Сравнение УЦ → МЧД → Контур → tooltip срока',
 'Не добавлять: Контур → События → интеграция Диадока с 1С:Фреш',
 'Не добавлять: Контур → События → автороуминг Диадока',
 'Заменить цену: Основание → Продукты и цены → Базовые КЭП → Сотрудник → раскрытие тарифов → Эксперт',
 'Добавить одну карточку: Основание → Продукты и цены → Другие продукты и решения → КЭП для ЕГАИС; info у цены',
 'Добавить: Основание → События и важные изменения → аккредитация → карточка и раскрытие',
 'Заменить пояснение: Основание → Продажи и каналы → Как продают → Партнерская модель',
 'Не добавлять канал: Основание → Продажи и каналы → Как продают → КриптоАРМ',
 'Заменить последнюю фразу: Основание → Продукты и цены → оранжевая аналитическая плашка после продуктовой фактуры',
 'Не добавлять: Основание → Присутствие и доверие → Профессиональное присутствие → Код ИБ',
 'Обновить существующую карточку: Тензор / Saby → События → анонс подготовки ЭП к работе → Госключ',
 'Не добавлять: Тензор / Saby → События → пилот e-CMR с Беларусью',
 'Не добавлять: Тензор / Saby → Присутствие и доверие → Профессиональное присутствие → форум',
 'Заменить: Такском → Продукты и цены → Акции → завершившаяся акция «Четвёртая ЭП» → акция Альфа-Банка; info у предложения',
 'Не добавлять: Такском → События → публикация о мобильном NFC-подписании',
 'Не менять: Такском → Присутствие и доверие → Ключевые представители → Александр Жуков → должность',
 'Добавить: Такском → Присутствие и доверие → Профессиональное присутствие → Translogistica Ural 2026',
 'Заменить видимые статусы и описания: Калуга Астрал → Функциональность → Для пользователя → Мобильная ЭП; Сравнение УЦ → Функциональность → Астрал → «Подписание через NFC» и «Мобильная КЭП без токена»',
 'Заменить только цену: Калуга Астрал → Продукты и цены → раскрытая таблица «СКЗИ и носители» → КриптоПро CSP 5.0, бессрочная лицензия',
 'Добавить: Калуга Астрал → Продукты и цены → Акции → Астрал Отчет 5.0 + Астрал Доверенность → карточка и tooltip; убрать состояние «акции не найдены»'
];
const id=1945117190, requests=[];
function value(text){return {userEnteredValue:{stringValue:String(text??'')}};}
function write(row,col,values,fields='userEnteredValue'){requests.push({updateCells:{start:{sheetId:id,rowIndex:row-1,columnIndex:col-1},rows:[{values}],fields}});}
function sourceCell(row){let text='',runs=[];for(const s of row.sources){if(text)text+='\n\n';const label=s.label||s.title||s.url;const start=text.length;text+=label;runs.push({startIndex:start,format:{link:{uri:s.url}}},{startIndex:text.length,format:{}});const checked=String(s.checkedAt||'03.12.2026').replace(/^(\d{4})-(\d{2})-(\d{2}).*$/,'$3.$2.$1');text+=`\n${s.locator||'См. первичный документ'} · проверено ${checked}`;}
 if(row.number===30){text+='\n\n';const start=text.length;text+='Локальный макет карточки в блоке (этот компьютер)';runs.push({startIndex:start,format:{link:{uri:'http://127.0.0.1:4478/#OSN-EGAIS-4850'}}},{startIndex:text.length,format:{}});}
 return {...value(text),textFormatRuns:runs.filter(run=>run.startIndex<text.length)};}
let active=0,history=0;const validation=[];
for(const r of rows){const rn=r.number+48,old=originals[rn-1].values;
 assert.equal(old[15].formattedValue,r.id,`ID row ${rn}`);
 const visible=['active','blocked'].includes(r.disposition);const number=visible?++active:++history;
 const oldVersion=old[12]?.formattedValue||'v1';const match=oldVersion.match(/^v?(\d+(?:\.\d+)?)/);const version=r.versionChanged?`v${parseInt(match?.[1]||'1',10)+1}`:(match?`v${match[1]}`:'v1');
 const decision=old[5]?.formattedValue||'';
 const approved=/^Согласовано$/.test(decision)&&!r.versionChanged;
 const status=r.disposition==='closed_published'?'Уже опубликовано · повторно не согласовывать':r.disposition==='withdrawn'?'Снято из текущего пакета · история сохранена':r.disposition==='blocked'?'Не готово к переносу · нет необходимой первички':approved?`${version} · согласовано, ожидает отдельной команды применения`:`${version} · на вычитке${r.versionChanged&&/^Согласовано/.test(decision)?' · F относится к прежней редакции':''}`;
 const c=r.beforeText||'На странице отсутствует — добавляем.';
 const d=r.disposition==='withdrawn'?'Изменение не предлагается. Прежняя редакция сохранена в примечании и журнале.':r.afterText;
 assert.ok(d,`Empty after ${r.id}`);
 const contracts=r.contractRefs.map(x=>`${x.path} → ${x.heading}`).join('\n');
 let g=r.commentReply;
 if(r.number===21)g+='\nПрежняя акция с КЭП за 7 900 ₽ и подарком больше не подтверждается источником.';
 const gNote=(old[6]?.note?old[6].note+'\n\n':'')+`Проверка 04.12.2026. Прежний №${r.number}; ID ${r.id}.\nОснование: ${r.reason}\nКонтракты:\n${contracts}`+(r.selectionDecisions?'\n\nПолный разбор отбора:\n'+r.selectionDecisions.map(x=>`${x.title}: ${x.action}. ${x.reason}`).join('\n'):'');
 const note=(old[3]?.note?old[3].note+'\n\n':'')+`История до доработки 04.12.2026. Прежний №${r.number}; ID ${r.id}; версия ${oldVersion}.\nПредложение D:\n${old[3]?.formattedValue||''}\n\nВаш комментарий E:\n${old[4]?.formattedValue||''}\nВаше решение F: ${decision||'не указано'}.\nРешение сохраняется для указанной редакции, не переносится на новый авторский текст. Полный снимок: research/updates/2026-12-04-editorial-rework/sheet-before.json`;
 write(rn,1,[{userEnteredValue:{numberValue:number}}]);
 const route=r.siteLocations[0]?.route||'#market';
 write(rn,2,[{...value(titles[r.number-1]),note:old[1]?.note||'',textFormatRuns:[{startIndex:0,format:{link:{uri:'https://ligue-byte.github.io/kep-radar-site/'+route}}}]},{...value(c),note:old[2]?.note||''},{...value(d),note}], 'userEnteredValue,textFormatRuns,note');
 write(rn,7,[{...value(g),note:gNote},{...sourceCell(r),note:old[7]?.note||''}],'userEnteredValue,textFormatRuns,note');
 write(rn,9,[value(status)]);
 write(rn,13,[value(`${version} · редакционная доработка 04.12.2026\nИсходный №${r.number}; прежняя версия ${oldVersion}\n${typeof r.approvalHandling==='string'?r.approvalHandling:(r.approvalHandling?.handling||r.approvalHandling?.note||'')}\n${contracts}\nПоля модели: ${r.siteLocations.map(x=>x.field).join('; ')}`),value(visible?'04.12.2026':'03.12.2026')]);
 for(const f of r.uiFields){const length=Array.from(f.text||'').length;validation.push({id:r.id,number:r.number,disposition:r.disposition,field:f.name,length,limit:f.limit??null,ok:typeof f.limit!=='number'||length<=f.limit,kind:f.kind});}
 r.sheetRow=rn;r.reviewNumber=number;r.currentVersion=version;r.status=status;
}
assert.ok(validation.filter(v=>['active','blocked'].includes(v.disposition)).every(v=>v.ok),'An active field exceeds its own contract limit');
const headers={2:`РЕДАКЦИЯ 04.12.2026 · НОЯБРЬСКИЙ ОБЗОР · ${active} пунктов · КЭП: январь–октябрь · факты по обходу 03.12`,3:`ИСТОРИЯ: уже опубликованные и снятые пункты сохранены в прежних строках. Представления: «Текущая вычитка», «История», «Все периоды».`,4:'B — действие и точное место; C — опубликовано; D — готовые поля; G — ответ и основание; H — первичка. E/F, прежние решения и публикации сохранены. Новая авторская версия требует нового решения. Репутация отложена по команде 04.12; сайт и публикации не меняются.'};
for(const [rn,text]of Object.entries(headers))write(Number(rn),1,[value(text)]);
for(const [col,label]of [[2,'Где и что меняем'],[3,'Было / опубликовано'],[4,'Станет / готовая редакция'],[7,'Почему / ответ на замечание'],[9,'Состояние редакции и применения']])write(5,col,[value(label)]);
requests.push({updateFilterView:{filter:{filterViewId:814538864,title:'Текущая вычитка — 04.12.2026',criteria:{13:{condition:{type:'TEXT_EQ',values:[{userEnteredValue:'04.12.2026'}]}}}},fields:'title,criteria'}});
requests.push({updateFilterView:{filter:{filterViewId:2026120104,title:'История — опубликовано и снято',criteria:{13:{hiddenValues:['04.12.2026']}}},fields:'title,criteria'}});
await fs.writeFile(`${dir}/integrated-draft.json`,JSON.stringify({preparedAt:'2026-12-04',active,history,rows},null,2));
await fs.writeFile(`${dir}/field-validation.json`,JSON.stringify(validation,null,2));
await fs.writeFile(`${dir}/sheet-requests.json`,JSON.stringify(requests,null,2));
console.log(JSON.stringify({active,history,requests:requests.length,fields:validation.length,failed:validation.filter(v=>!v.ok)}));
