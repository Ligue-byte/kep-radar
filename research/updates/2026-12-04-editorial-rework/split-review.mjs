import fs from 'node:fs/promises';import assert from 'node:assert/strict';
const dir='research/updates/2026-12-04-editorial-rework',sid=1945117190;
const snapshot=JSON.parse(await fs.readFile(`${dir}/split-before.json`,'utf8')).structuredContent;
const original=snapshot.sheets[0].data[0].rowData;
const draft=JSON.parse(await fs.readFile(`${dir}/integrated-draft.json`,'utf8')).rows;
const model=JSON.parse(await fs.readFile(`${dir}/site-model-before.json`,'utf8'));
const groups=new Map(),changes=new Map(),audit=[];
const str=x=>({userEnteredValue:{stringValue:String(x??'')}});
const value=(row,col)=>original[row-1].values[col]?.formattedValue||'';
function links(items){let text='',runs=[];for(const x of items){if(text)text+='\n\n';runs.push({startIndex:text.length,format:{link:{uri:x.href}}});text+=x.label;runs.push({startIndex:text.length,format:{}});text+='\n'+(x.locator||'Источник опубликованной карточки; переносится только место, текст не меняется.');}return {...str(text),textFormatRuns:runs};}
const source=n=>draft.find(x=>x.number===n);
function edit(row,b,c,d,g,route){changes.set(row,{b,c,d,g,route});}
function child(row,suffix,b,c,d,g,route){const p=value(row,15);const obj={parentRow:row,id:`${p}-${suffix}`,b,c,d,g,route};if(!groups.has(row))groups.set(row,[]);groups.get(row).push(obj);return obj;}
// A conclusion and an event are two independent editorial decisions.
{
 const r=source(4);const a=r.beforeText.split('\n\nСигнал Т-Банка:\n');const p=r.afterText.indexOf('\n\nСигнал Т-Банка / Дата / статус:');
 assert.equal(a.length,2);assert.ok(p>0);
 edit(52,'Заменить: Market → Выводы → карточка 2 → тезис, факт, значение',a[0].replace(/^Карточка 2 выводов:\n/,''),r.afterText.slice(0,p),'Здесь согласуется только вывод о банковском канале. Карточка события вынесена в следующую отдельную строку. Формулировки сохранены.','#market');
 const first=a[1].indexOf('Значение:');const next=r.afterText.slice(p+2).replaceAll('Сигнал Т-Банка / ','');
 child(52,'TBANK-EVENT','Заменить: Market → Сигналы → «Т-Банк вошёл в топ-10 УЦ по выпуску КЭП» → значение и раскрытие',a[1].slice(first),next.slice(next.indexOf('Значение:')),'Отдельное решение по значению события и раскрытию. Название, описание и период карточки не меняются. Текст перенесён из прежней объединённой строки без авторской переработки.','#market');
}
// Independent source links belong to different data blocks.
{
 const r=source(15);const c=r.beforeText.split('\n\n');const d=r.afterText.split('\n\n');
 edit(63,'Заменить ссылки: Market → Источники и методика → статистика КЭП → текущий период и база сравнения',c[0],d.slice(0,2).join('\n\n'),'Два источника одной статистики КЭП — текущий период и его база сравнения. Источник МЧД вынесен отдельно.','#market');
 child(63,'MCHD-SOURCE','Заменить ссылку: Market → Источники и методика → узлы МЧД',c[1],d[2],'Источник относится к июньской таблице узлов МЧД; согласуется отдельно от ссылок на статистику КЭП.','#market').sourceCell=links([{label:'Таблица узлов ЦПРР · EDOB2B/1368',href:'https://t.me/EDOB2B/1368',locator:'Таблица объёмов узлов на 21.06.2026; дата среза не меняется.'}]);
}
// Approve selection/order independently from placement of individual old cards.
{
 const r=source(19);const d=r.afterText.split('\n\nРазмещение прежних карточек:')[0];
 edit(67,'Market → Сигналы → текущая подборка → состав и порядок пяти карточек',r.beforeText,d,'Здесь согласуется только состав и порядок подборки. Тексты новых событий и перенос каждой прежней карточки согласуются в отдельных строках. ЭПД уже имеет самостоятельный пункт; его действие не дублируется.','#market');
 for(const [id,title,from,to]of [
  ['sfr-key-usage','СФР изменил требования к сертификатам для сдачи отчётности','Текущая подборка Market','Market → «Все события»'],
  ['mchd-unified-2027','С сентября 2027 года изменятся правила применения форм МЧД','Текущая подборка Market','Market → «Все события»'],
  ['rpn-mchd-representatives-2026','Росприроднадзор вводит МЧД для представителей с 4 декабря','Market → «Все события»','Текущая подборка Market']
 ]){
  assert.ok(model.marketSignalsData.events.some(x=>x.id===id));
  child(67,`PLACE-${id.toUpperCase()}`,`Перенести: Market → Сигналы → «${title}» → место карточки`,`Карточка: ${title}\nМесто: ${from}`,`Карточка: ${title}\nМесто: ${to}\nТекст, ID, даты и источники сохраняются.`,`Отдельное решение о месте уже опубликованной карточки. ${r.selectionDecisions.find(x=>x.id===id).reason} Изменения текста не предлагаются.${id==='sfr-key-usage'?' Отклонённая новая редакция СФР не применяется.':''}`,'#market').sourceCell=links(model.marketSignalsData.events.find(x=>x.id===id).sources);
 }
}
// Each added tariff receives its own empty decision cell. Counts are derived.
for(const n of [23,24,25]){
 const r=source(n),row=n+48;const tariffs=r.siteLocations.filter(x=>x.after&&typeof x.after==='object'&&x.after.name);
 assert.equal(tariffs.length,n===25?2:5);
 for(const [i,t]of tariffs.entries()){
  const a=t.after;
  child(row,`TARIFF-${i+1}`,`Добавить тариф: Контур → Продукты и цены → ${t.card} → раскрытие «Посмотреть тарифы» → «${a.name}»`,'На странице отсутствует — добавляем отдельный вариант.',`Название: ${a.name}\nЦена: ${a.price}\nСостав и отличия:\n${a.includes.map(x=>'• '+x).join('\n')}`,'В сохранённом официальном каталоге вариант есть, в опубликованном раскрытии его нет; дата запуска не установлена. Здесь согласуется только этот тариф. Счётчик вариантов рассчитывается по реально согласованным добавлениям; решение не согласует соседние варианты.',t.route);
 }
 const names=tariffs.map(t=>t.after.name).join('; ');
 changes.set(row,{archived:true,b:`Разделено: Контур → ${tariffs[0].card} → ${tariffs.length} тарифов в отдельных строках`,g:`Прежнее общее предложение разделено: ${names}. Для каждого создана отдельная строка с пустым решением. Старые E/F и полный текст сохранены здесь в истории. Meta пересчитывается только по согласованным добавлениям; это не отдельный тариф и не основание применять весь прежний список.`});
}
// Separate profile copy from the comparison tooltip at another site location.
{
 const r=source(26);const a=r.beforeText.split('\nСрок в tooltip сравнения:');const b=r.afterText.split('\nСрок в tooltip сравнения:');
 assert.equal(a.length,2);assert.equal(b.length,2);
 edit(74,'Заменить описание: Контур → Продукты и цены → Другие продукты и решения → Контур.Доверенность',a[0],b[0],'Здесь согласуется только описание продукта. Три tooltip срока на сравнении выделены в отдельную строку.','#kontur?offer=mchd');
 child(74,'COMPARISON-TERM','Добавить срок в tooltip: Сравнение УЦ → МЧД → Контур → «1 МЧД», «Пакет 5 МЧД», «Безлимитный тариф»',`Срок в tooltip каждого из трёх предложений: ${a[1].trim()}`,`Срок в tooltip каждого из трёх предложений: ${b[1].trim()}`,'Одинаковое поле срока в трёх ячейках одного сравнительного блока. Цены не меняются. Срок хранится в данных продукта; одобрение описания профиля не заменяет отдельного решения по этим tooltip.','#comparison');
}
// Different functionality axes and routes can be accepted independently.
{
 const r=source(43);const status={unconfirmed:'Не подтверждено',conditional:'Есть с условиями',confirmed:'Есть'};
 for(const [i,x]of r.siteLocations.entries()){
  const before=`Статус: ${status[x.before.status]}\nОписание: ${x.before.description}`;
  const after=`Статус: ${status[x.after.status]}\nОписание: ${x.after.description}`;
  const b=`Заменить видимые статус и описание: ${x.page} → ${x.section} → ${x.card}${x.page==='Сравнение УЦ'?' → колонка «Калуга Астрал»':''}`;
  const g='Отдельная карточка/ось функциональности. Это видимое описание, не tooltip. Решение по этой строке не переносится на два других мобильных сценария.';
  if(i===0)edit(91,b,before,after,g,x.route);else child(91,i===1?'NFC-COMPARISON':'TOKENLESS-COMPARISON',b,before,after,g,x.route);
 }
}
const newCount=[...groups.values()].flat().length;assert.equal(newCount,20);
const requests=[];const dest=new Map();let offset=0;
for(let row=1;row<=93;row++){dest.set(row,row+offset);if(groups.has(row)){groups.get(row).forEach((x,i)=>x.row=row+offset+i+1);offset+=groups.get(row).length;}}
// Inserting from the bottom preserves every existing E/F, note and publication cell.
for(const [row,children]of [...groups].sort((a,b)=>b[0]-a[0]))requests.push({insertDimension:{range:{sheetId:sid,dimension:'ROWS',startIndex:row,endIndex:row+children.length},inheritFromBefore:true}});
const write=(row,col,values,fields='userEnteredValue,note,textFormatRuns')=>requests.push({updateCells:{start:{sheetId:sid,rowIndex:row-1,columnIndex:col-1},rows:[{values}],fields}});
const oldnote=(row,col)=>original[row-1].values[col]?.note||'';
for(const [oldRow,change]of changes){const row=dest.get(oldRow),old=original[oldRow-1].values;
 const history=`\n\nРазделение по прямому запросу пользователя 04.12.2026.\nПрежняя общая строка ${value(oldRow,15)}:\nC: ${value(oldRow,2)}\nD: ${value(oldRow,3)}\nE: ${value(oldRow,4)}\nF: ${value(oldRow,5)}\nG: ${value(oldRow,6)}`;
 const bc=[{...str(change.b),note:oldnote(oldRow,1)}];
 if(!change.archived)bc.push({...str(change.c),note:oldnote(oldRow,2)+history},{...str(change.d),note:oldnote(oldRow,3)+history});
 write(row,2,bc);
 write(row,7,[{...str(change.g),note:oldnote(oldRow,6)+history}]);
 write(row,9,[str(change.archived?'Разделено на самостоятельные тарифы · прежнее решение в истории':`${value(oldRow,8)} · после разделения относится только к этому месту`)],'userEnteredValue');
 write(row,13,[str(value(oldRow,12)+'\nРазделение 04.12: тексты не переработаны. Прежняя общая строка сохранена в снимке split-before.json и примечании. Новые строки согласуются отдельно.')],'userEnteredValue');
 if(change.archived)write(row,14,[str('03.12.2026')],'userEnteredValue');
 if(change.route)requests.push({repeatCell:{range:{sheetId:sid,startRowIndex:row-1,endRowIndex:row,startColumnIndex:1,endColumnIndex:2},cell:{userEnteredFormat:{textFormat:{link:{uri:'https://ligue-byte.github.io/kep-radar-site/'+change.route}}}},fields:'userEnteredFormat.textFormat.link'}});
}
for(const [parent,children]of groups){const parentNow=dest.get(parent),p=original[parent-1].values;
 for(const x of children){
  requests.push({copyPaste:{source:{sheetId:sid,startRowIndex:parentNow-1,endRowIndex:parentNow,startColumnIndex:0,endColumnIndex:17},destination:{sheetId:sid,startRowIndex:x.row-1,endRowIndex:x.row,startColumnIndex:0,endColumnIndex:17},pasteType:'PASTE_FORMAT'}});
  requests.push({copyPaste:{source:{sheetId:sid,startRowIndex:parentNow-1,endRowIndex:parentNow,startColumnIndex:5,endColumnIndex:6},destination:{sheetId:sid,startRowIndex:x.row-1,endRowIndex:x.row,startColumnIndex:5,endColumnIndex:6},pasteType:'PASTE_DATA_VALIDATION'}});
  const inherited=structuredClone(x.sourceCell||p[7]||{});delete inherited.formattedValue;delete inherited.hyperlink;delete inherited.userEnteredFormat;delete inherited.dataValidation;
  const notes=`Выделено из ${value(parent,15)} по прямому запросу пользователя. Прежние комментарии и решения находятся в исходной строке; их не копируем как новое согласование.\nПредыдущее общее E: ${value(parent,4)}\nПредыдущее общее F: ${value(parent,5)}`;
  const cells=[str(''),str(x.b),str(x.c),{...str(x.d),note:notes},str(''),str(''),str(x.g),inherited,str('v1 · отдельный пункт на вычитке · решения ещё нет'),str(''),str(''),str(''),str(`v1 · выделено без изменения текста 04.12.2026 из ${value(parent,15)}. Отдельное решение F; прежнее общее F не наследуется.`),str('04.12.2026'),str(value(parent,14)),str(x.id),str(String(x.row))];
  write(x.row,1,cells);
  requests.push({repeatCell:{range:{sheetId:sid,startRowIndex:x.row-1,endRowIndex:x.row,startColumnIndex:1,endColumnIndex:2},cell:{userEnteredFormat:{textFormat:{link:{uri:'https://ligue-byte.github.io/kep-radar-site/'+x.route}}}},fields:'userEnteredFormat.textFormat.link'}});
 }
}
// Number only the current package; historical rows keep their original numbers.
let current=0;for(let row=49;row<=93+newCount;row++){
 const oldRow=[...dest].find(([,v])=>v===row)?.[0];const isChild=[...groups.values()].flat().some(x=>x.row===row);
 const active=isChild||(oldRow&&value(oldRow,13)==='04.12.2026'&&!changes.get(oldRow)?.archived);
 if(active)write(row,1,[{userEnteredValue:{numberValue:++current}}],'userEnteredValue');
}
const range={sheetId:sid,startRowIndex:4,endRowIndex:93+newCount,startColumnIndex:0,endColumnIndex:16};
requests.push({updateTable:{table:{tableId:'1504206371',range},fields:'range'}});
for(const filterViewId of [814538864,2026120102,2026120104])requests.push({updateFilterView:{filter:{filterViewId,range},fields:'range'}});
write(2,1,[str(`РЕДАКЦИЯ 04.12.2026 · НОЯБРЬСКИЙ ОБЗОР · ${current} самостоятельных пунктов · КЭП: январь–октябрь`)],'userEnteredValue');
write(4,1,[str('В каждой текущей строке — одно самостоятельное решение. B — точное место; C — старый текст сайта; D — новый текст для вычитки; E/F — ваши замечания и решение. Выводы, события, разные тарифы и разные места сравнения согласуются отдельно. История сохранена; сайт не меняется.')],'userEnteredValue');
requests.push({autoResizeDimensions:{dimensions:{sheetId:sid,dimension:'ROWS',startIndex:48,endIndex:93+newCount}}});
for(let oldRow=6;oldRow<=93;oldRow++)audit.push({oldRow,newRow:dest.get(oldRow),id:value(oldRow,15),current:value(oldRow,13)==='04.12.2026',action:groups.has(oldRow)?'split':changes.has(oldRow)?'narrowed':'checked_preserved',children:groups.get(oldRow)?.map(x=>x.id)||[]});
const manifest={newCount,rows:93+newCount,current,parentRowMap:Object.fromEntries(dest),groups:[...groups].map(([row,children])=>({parentOldRow:row,parentRow:dest.get(row),children})),changes:[...changes].map(([oldRow,change])=>({oldRow,row:dest.get(oldRow),...change})),audit};
assert.equal(current,45);assert.equal(new Set([...groups.values()].flat().map(x=>x.id)).size,newCount);
await fs.writeFile(`${dir}/split-requests.json`,JSON.stringify(requests,null,2));await fs.writeFile(`${dir}/split-manifest.json`,JSON.stringify(manifest,null,2));
console.log(JSON.stringify({requests:requests.length,newCount,current,finalLastRow:manifest.rows,groups:manifest.groups.map(x=>({oldRow:x.parentOldRow,row:x.parentRow,newRows:x.children.map(c=>c.row)}))}));
