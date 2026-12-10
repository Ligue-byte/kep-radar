import fs from 'node:fs/promises';
import {Workbook,SpreadsheetFile} from '@oai/artifact-tool';
const audit=JSON.parse(await fs.readFile('../../research/monitoring/2026-12-02-market-audit/review.json','utf8'));
const wb=Workbook.create(),review=wb.worksheets.add('Было — станет'),coverage=wb.worksheets.add('Охват Radar'),sources=wb.worksheets.add('Источники');
const ink='#163D54',line='#D3DCE1',gray='#F2F4F5',blue='#0563C1',yellow='#FFF5D2',font='Arial';
const links=[],sourceRows=[],ids=new Map();
for(const r of audit.rows){for(const url of r.sources.split('\n').filter(s=>/^https?:/.test(s))){
 if(!ids.has(url)){ids.set(url,sourceRows.length+1);sourceRows.push({url,items:[],periods:[]});}
 const src=sourceRows[ids.get(url)-1];src.items.push(r.number);src.periods.push(r.period);
}}
function init(s,title,last,end){
 s.showGridLines=false;s.getRange('A1:'+last+end).format={font:{name:font,size:11,color:ink},verticalAlignment:'top',wrapText:true};
 s.getRange('B2:'+last+'2').merge();s.getRange('B2').values=[[title]];s.getRange('B2').format.font={size:14,bold:true};
 s.getRange('B2:'+last+'2').format.borders={bottom:{style:'thin',color:line}};
 s.getRange('A2:'+last+'2').format.rowHeight=30;s.getRange('A3:'+last+'4').format.rowHeight=28;
 s.freezePanes.freezeRows(6);
}
function header(s,labels){const last=String.fromCharCode(64+labels.length);s.getRange('A6:'+last+'6').values=[labels];s.getRange('A6:'+last+'6').format={fill:gray,font:{name:font,size:11,bold:true,color:ink},wrapText:true,verticalAlignment:'center',rowHeight:40};}
function textLines(x,n){return String(x??'').split('\n').reduce((z,l)=>z+Math.max(1,Math.ceil(l.length/n)),0);}
const n=audit.rows.length,end=n+6;
init(review,'Радар · вычитка Market · 2 декабря 2026','I',end);
review.getRange('B3:I3').merge();review.getRange('B3').values=[['Начните с №1–15. C — сейчас; D — замена; E — ваши правки; F — решение.']];
review.getRange('B4:I4').merge();review.getRange('B4').values=[['Статистика: янв–окт 2026. События проверены к 2 декабря. №16–18 ожидают проверки первоисточника.']];
header(review,['№','Страница / элемент','Старый текст / сейчас','На что меняем / новый текст','Ваши правки','Ваше решение','Ответ / основание','Источники','Статус']);
const reviewVals=audit.rows.map(r=>[r.number,'Market → '+r.block,r.before,r.after,null,null,r.reply,'Источники №'+r.sources.split('\n').filter(s=>ids.has(s)).map(s=>ids.get(s)).join(', '),r.publicationStatus]);
review.getRange('A7:I'+end).values=reviewVals;
[6,42,60,76,40,28,50,24,34].forEach((w,i)=>review.getRange(String.fromCharCode(65+i)+'1:'+String.fromCharCode(65+i)+end).format.columnWidth=w);
review.getRange('E7:F'+end).format.fill=yellow;
review.getRange('F7:F'+end).dataValidation={rule:{type:'list',values:['Согласовано','Согласовано с правками','Нужна доработка','Не публиковать']}};
audit.rows.forEach((r,i)=>{
const row=i+7,height=Math.max(112,15.5*Math.max(textLines(r.before,64),textLines(r.after,80),textLines(r.reply,52),textLines('Market → '+r.block,44))+18);
review.getRange('A'+row+':I'+row).format.rowHeight=height;
review.getRange('B'+row).format.font={color:blue,underline:'single'};links.push({sheet:review.name,cell:'B'+row,url:r.href});
const first=r.sources.split('\n').find(s=>ids.has(s));if(first){review.getRange('H'+row).format.font={color:blue,underline:'single'};links.push({sheet:review.name,cell:'H'+row,location:"'Источники'!C"+(ids.get(first)+6)});}
if(r.publicationStatus!=='На вычитке')review.getRange('I'+row).format.fill='#FFE6DC';
});
review.tables.add('A6:I'+end,true,'ReviewDecember').style='TableStyleLight1';review.freezePanes.freezeColumns(2);
const ce=audit.coverage.length+6;init(coverage,'Охват проверки · все блоки Market','F',ce);
coverage.getRange('B3:F3').merge();coverage.getRange('B3').values=[['Проверки без правок и пробелы источников сохранены отдельно.']];
coverage.getRange('B4:F4').merge();coverage.getRange('B4').values=[['Публичная лента Telegram проверена повторно 02.12.2026; интерактивный бот не открывался.']];
header(coverage,['Страница / блок','Результат проверки','Период данных','Что проверено / действие','Источники','Проверено']);
coverage.getRange('A7:F'+ce).values=audit.coverage.map(r=>[r.block,r.status,r.period,r.result,r.source,r.checkedAt]);
[42,34,32,90,54,18].forEach((w,i)=>coverage.getRange(String.fromCharCode(65+i)+'1:'+String.fromCharCode(65+i)+ce).format.columnWidth=w);
audit.coverage.forEach((r,i)=>coverage.getRange('A'+(i+7)+':F'+(i+7)).format.rowHeight=Math.max(90,16*Math.max(textLines(r.result,90),textLines(r.source,55),textLines(r.block,42))+18));
coverage.tables.add('A6:F'+ce,true,'AuditCoverage').style='TableStyleLight1';coverage.freezePanes.freezeColumns(1);
const se=sourceRows.length+6;init(sources,'Источники предложений · прямые ссылки','E',se);
sources.getRange('B3:E3').merge();sources.getRange('B3').values=[['Номер источника совпадает со ссылкой в колонке H вычитки.']];
sources.getRange('B4:E4').merge();sources.getRange('B4').values=[['Кандидаты №16–18 отмечены статусом проверки в основном листе.']];
header(sources,['№ источника','Пункты вычитки','Прямая ссылка','Период / событие','Тип источника']);
sources.getRange('A7:E'+se).values=sourceRows.map((r,i)=>[i+1,r.items.join(', '),r.url,[...new Set(r.periods)].join('\n'),r.url.includes('t.me')?'Публичный канал / опубликованная переписка':r.url.includes('kontur.ru')?'Официальное сообщение поставщика':'Официальный источник']);
[18,25,100,65,43].forEach((w,i)=>sources.getRange(String.fromCharCode(65+i)+'1:'+String.fromCharCode(65+i)+se).format.columnWidth=w);
sourceRows.forEach((r,i)=>{const row=i+7;sources.getRange('A'+row+':E'+row).format.rowHeight=Math.max(50,16*Math.max(textLines(r.url,100),textLines([...new Set(r.periods)].join('\n'),65))+18);sources.getRange('C'+row).format.font={color:blue,underline:'single'};links.push({sheet:sources.name,cell:'C'+row,url:r.url});});
sources.tables.add('A6:E'+se,true,'ReviewSources').style='TableStyleLight1';
wb.worksheets.setActiveWorksheet('Было — станет');
const file='Радар — вычитка Market 02.12.2026.xlsx';
await (await SpreadsheetFile.exportXlsx(wb)).save(file);await fs.writeFile('links.json',JSON.stringify(links));
for(const [sheetName,range,tag] of [['Было — станет','B2:F9','review-start'],['Было — станет','C9:D10','review-conclusions'],['Было — станет','C16:D17','review-events'],['Охват Radar','A11:D13','review-mchd'],['Источники','A6:D11','review-sources']]){
 const im=await wb.render({sheetName,range,scale:1,format:'png'});await fs.writeFile(tag+'.png',new Uint8Array(await im.arrayBuffer()));
}
await fs.writeFile('build-verification.json',JSON.stringify({filename:file,rows:n,coverage:audit.coverage.length,sources:sourceRows.length,links:links.length,reviewIds:audit.rows.map(r=>r.id)}));
console.log(JSON.stringify({filename:file,rows:n,coverage:audit.coverage.length,sources:sourceRows.length,links:links.length}));

