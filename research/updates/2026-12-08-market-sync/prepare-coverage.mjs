import fs from 'node:fs/promises';import {market} from '../../../src/data/market.js';import {marketSignalsData as signals} from '../../../src/data/market-signals.js';
const dir='research/updates/2026-12-08-market-sync';const before=JSON.parse(await fs.readFile(`${dir}/sheet-after.json`,'utf8')).structuredContent.sheets[1].data[0].rowData;
const urls=value=>{let result=[];function visit(v){if(v&&typeof v==='object'){if(v.href)result.push(v.href);for(const x of Object.values(v))visit(x);}}visit(value);return [...new Set(result)].join('\n');};
const updates=[
 [6,1,'Согласовано · синхронизировано 08.12 · без публикации'],
 [6,3,'Пять согласованных сигналов перенесены в основной реестр и генератор: Казначейство (с 01.04.2027), Росприроднадзор, Т-Банк, объединённый Диадок / Saby и проект Минцифры. ЭПД, СФР и общий закон о формах МЧД сохранены в каталоге и истории. Служебная фраза удалена из раскрытия Госключа. Проверка паспортной платы остаётся отложенной. Дата синхронизации не обозначает новый обход источников.'],
 [6,4,urls(signals.currentIds.map(id=>signals.events.find(e=>e.id===id).sources))],
 [7,1,'Четыре согласованных вывода · применены в основных данных'],
 [7,3,market.conclusions.map((c,i)=>`${i+1}. ${c.title}`).join('\n')+'\nРабочие данные, сборка и страница чтения синхронизированы; публикация не выполнена.'],
 [8,1,'Октябрьские НПД и вывод применены · генерация проверена'],
 [8,2,'ЮЛ и ИП/КФХ — 01.11.2026; НПД — 31.10.2026'],
 [8,3,'НПД: 17 961 088 на 31.10.2026; +20,5% к 31.10.2025. Октябрьские наблюдения и сопоставимая база сохранены в числовой истории с источником и SHA256. '+market.demographics.conclusion+' Повторная генерация сохраняет этот срез.'],
 [8,4,urls(market.demographics.indicators)],
 [9,1,'Согласованные прямые ссылки применены'],
 [9,3,'В основных данных применены согласованные прямые ссылки на КЭП за сопоставимые периоды и июньский срез узлов МЧД. Генераторы и оба HTML используют одни рабочие данные. Периоды показателей и даты проверок источников сохранены.'],
 [9,4,urls(market.methodology.sources)]
];
const requests=updates.map(([row,col,text])=>({updateCells:{start:{sheetId:2026120103,rowIndex:row-1,columnIndex:col},rows:[{values:[{userEnteredValue:{stringValue:text},note:(before[row-1].values[col]?.note??'')+'\n\nДо синхронизации 08.12.2026:\n'+(before[row-1].values[col]?.formattedValue??'')}]}],fields:'userEnteredValue,note'}}));
for(const row of[6,7,8,9])requests.push({autoResizeDimensions:{dimensions:{sheetId:2026120103,dimension:'ROWS',startIndex:row-1,endIndex:row}}});
await fs.writeFile(`${dir}/coverage-requests.json`,JSON.stringify(requests));console.log(JSON.stringify({requests:requests.length}));
