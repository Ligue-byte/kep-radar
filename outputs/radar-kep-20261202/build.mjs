import fs from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {Workbook,SpreadsheetFile} from '@oai/artifact-tool';
import {marketPeriodsData} from '../../src/data/market-periods.js';
const root=resolve('../..'),out=process.cwd();
const input=JSON.parse(await fs.readFile(resolve(root,'research/market/kep-observations-2026-12-02.json'),'utf8'));
const raw=[...input.series].sort((a,b)=>a.periodEnd.localeCompare(b.periodEnd)||a.periodStart.localeCompare(b.periodStart)||a.id.localeCompare(b.id));
const derived=marketPeriodsData.derived;
const all=[...raw,...derived];
const ids=new Map(all.map((s,i)=>[s.id,i+8])),rawRows=new Map(raw.map((s,i)=>[s.id,i+8]));
const byId=new Map(all.map(s=>[s.id,s]));
const source=new Map(input.sources.map(s=>[s.id,s]));
const entities=['fns','iit','treasury','it-monitoring','atlas-kart','sbercorus','modum','skb-kontur','tenzor','analytical-center','sertum-pro','tbank'];
const entityCol=Object.fromEntries(entities.map((id,i)=>[id,String.fromCharCode(72+i)]));
const wb=Workbook.create(),names=['Итоги','Рейтинг УЦ','Расчёты','Исходные периоды','Исходные УЦ','Источники'],sh=Object.fromEntries(names.map(n=>[n,wb.worksheets.add(n)]));
const font='Helvetica Neue',ink='#233B50',muted='#5B6770',green='#008000',blue='#0000FF',gray='#F2F2F2',pale='#E9F0F4';
const c=(n)=>{let r='';for(;n;n=Math.floor((n-1)/26))r=String.fromCharCode(65+(n-1)%26)+r;return r;};
const put=(s,r,col,v)=>sh[s].getCell(r-1,col-1).values=[[v]];
const formula=(s,cell,f)=>{sh[s].getRange(cell).formulas=[[f]];};
const date=x=>(Date.parse(x.slice(0,10)+'T00:00:00Z')-Date.UTC(1899,11,30))/86400000;
const month=['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];
function period(s){const year=s.periodEnd.slice(0,4),m=Number(s.periodEnd.slice(5,7)),a=Number(s.periodStart.slice(5,7));return ((a===m?month[m-1]:month[a-1]+'–'+month[m-1])+' '+year).replace(/^./,x=>x.toUpperCase());}
const type=s=>({month:'Месяц',quarter:'Квартал',cumulative:'Накопительный',year:'Год'}[s.periodKind]??s.periodKind);
const compare=(expr1,expr2)=>'=IF(COUNT('+expr1+','+expr2+')<2,"n.a.",IFERROR('+expr1+'/'+expr2+'-1,"n.a."))';
const share=(a,b)=>'=IF(COUNT('+a+','+b+')<2,"n.a.",IFERROR('+a+'/'+b+',"n.a."))';
const nullable=(sheet,cell)=>'=IF(COUNT(\''+sheet+'\'!'+cell+')=0,"",\''+sheet+'\'!'+cell+')';
const sum=(cells)=>'=IF(COUNT('+cells+')<'+cells.split(',').length+',"",SUM('+cells+'))';
const links=[];
function init(n,title,last,rows){
 const s=sh[n];s.showGridLines=false;
 const r=s.getRange('B2:'+last+rows);r.format.font={name:font,size:10,color:ink};r.format.verticalAlignment='center';r.format.rowHeight=14;
 s.getRange('B2').values=[[title]];s.getRange('B2').format.font={size:14,bold:true};
 s.getRange('B2:'+last+'2').format.borders={bottom:{style:'thin',color:'#C9D7DF'}};
 s.getRange('B3').values=[[n]];s.getRange('B3').format.font={color:muted};
 s.getRange('A1:A'+rows).format.columnWidth=2.83203125;s.getRange('B2:'+last+rows).format.wrapText=false;
 s.getRange('B2:'+last+rows).format.columnWidth=16;s.getRange('B2:B'+rows).format.columnWidth=34;
 s.getRange('A2').values=[['x']];s.getRange('A2').format.font={name:font,size:10,color:'#BBC3C8'};
}
function header(n,row,labels){const s=sh[n],last=c(labels.length+1),r=s.getRange('B'+row+':'+last+row);r.values=[labels];r.format={fill:gray,font:{name:font,size:10,bold:true,color:ink},horizontalAlignment:'center',verticalAlignment:'center',wrapText:true,rowHeight:42};}
function table(n,range,name){const t=sh[n].tables.add(range,true,name);t.style='TableStyleLight1';t.showFilterButton=true;return t;}
function numeric(n,range,format='#,##0'){sh[n].getRange(range).setNumberFormat(format);sh[n].getRange(range).format.horizontalAlignment='right';}
function sourceLink(n,cell,url){if(url){links.push({sheet:n,cell,url});sh[n].getRange(cell).format.font={color:'#0563C1',underline:'single'};}}
const pName='Исходные периоды',uName='Исходные УЦ';
init(pName,'Опубликованные показатели рынка КЭП','O',raw.length+10);
sh[pName].getRange('B5').values=[['Количество выпущенных сертификатов КЭП, шт. Значения источников округлены.']];
header(pName,7,['Набор данных','Период','Начало','Конец','Тип периода','Весь рынок, шт.','Топ-10, напечатано','Округлено','Источник','Дата публикации','Примечание','','Ссылка']);
const unresolvedBySrc=id=>input.unresolved.filter(x=>x.sourceImage===id).map(x=>x.issue).join(' ');
const rawMatrix=raw.map(s=>{const src=source.get(s.sourceImage);return [s.id,period(s),date(s.periodStart),date(s.periodEnd),type(s),s.marketTotal??null,s.top10Reported??null,s.approximate?'Да':'Нет',s.sourceImage,src?.publishedAt?date(src.publishedAt):null,s.note??unresolvedBySrc(s.sourceImage),null,src?.messageUrl??src?.workbook??''];});
sh[pName].getRange('B8:N'+(raw.length+7)).values=rawMatrix;
sh[pName].getRange('C8:C'+(raw.length+7)).format.columnWidth=29;
sh[pName].getRange('D8:E'+(raw.length+7)).setNumberFormat('yyyy-mm-dd');sh[pName].getRange('K8:K'+(raw.length+7)).setNumberFormat('yyyy-mm-dd');
sh[pName].getRange('J8:J'+(raw.length+7)).format.columnWidth=22;
sh[pName].getRange('L8:L'+(raw.length+7)).format.columnWidth=75;sh[pName].getRange('N8:N'+(raw.length+7)).format.columnWidth=34;
numeric(pName,'G8:H'+(raw.length+7));sh[pName].getRange('G8:H'+(raw.length+7)).format.font={color:blue};sh[pName].getRange('G8:H'+(raw.length+7)).format.fill='#FFF8E6';
raw.forEach((s,i)=>{sourceLink(pName,'N'+(i+8),source.get(s.sourceImage)?.messageUrl);if(rawMatrix[i][10]){sh[pName].getRange('L'+(i+8)).format.wrapText=true;sh[pName].getRange('B'+(i+8)+':N'+(i+8)).format.rowHeight=Math.max(28,14*Math.ceil(rawMatrix[i][10].length/75));}});
table(pName,'B7:N'+(raw.length+7),'SourcePeriods');sh[pName].freezePanes.freezeRows(7);sh[pName].freezePanes.freezeColumns(3);
const ucRows=[],ucMap=new Map();
for(const s of raw){for(const p of s.players){const row=ucRows.length+8,key=s.id+'|'+p.entityId;assert.ok(!ucMap.has(key));ucMap.set(key,row);ucRows.push([s.id,period(s),date(s.periodStart),date(s.periodEnd),p.entityId,input.entities[p.entityId],p.sourceRank??null,p.value,p.rankBasis??'Ранг в таблице источника','шт.',null,source.get(s.sourceImage)?.messageUrl??'']);}}
init(uName,'Исходные строки удостоверяющих центров','M',ucRows.length+10);sh[uName].getRange('B5').values=[['СКБ Контур и Сертум-Про сохранены отдельными строками, как в источнике.']];
header(uName,7,['Набор данных','Период','Начало','Конец','Код УЦ','Название в источнике','Исходный ранг','Выпущено КЭП','Основание ранга','Единица','','Ссылка']);
sh[uName].getRange('B8:M'+(ucRows.length+7)).values=ucRows;
sh[uName].getRange('C8:C'+(ucRows.length+7)).format.columnWidth=29;sh[uName].getRange('G8:G'+(ucRows.length+7)).format.columnWidth=32;
sh[uName].getRange('D8:E'+(ucRows.length+7)).setNumberFormat('yyyy-mm-dd');sh[uName].getRange('J8:J'+(ucRows.length+7)).format.columnWidth=43;sh[uName].getRange('M8:M'+(ucRows.length+7)).format.columnWidth=34;
numeric(uName,'H8:I'+(ucRows.length+7));sh[uName].getRange('I8:I'+(ucRows.length+7)).format.font={color:blue};sh[uName].getRange('I8:I'+(ucRows.length+7)).format.fill='#FFF8E6';
ucRows.forEach((v,i)=>sourceLink(uName,'M'+(i+8),v.at(-1)));
table(uName,'B7:M'+(ucRows.length+7),'SourceUC');sh[uName].freezePanes.freezeRows(7);sh[uName].freezePanes.freezeColumns(3);
const calc='Расчёты',end=all.length+7,comparisonStart=end+6,compareHead=comparisonStart+1,compFirst=comparisonStart+2;
init(calc,'Расчёты сегментов и объединённого Контура','AG',compFirst+15);
sh[calc].getRange('B5').values=[['Все значения в штуках. ИИТ / Госключ выделен в отдельный сегмент.']];
const calcHeaders=['Период','Тип периода','Начало','Конец','Данные','Весь рынок',...entities.map(id=>input.entities[id]),'Государственные УЦ','Коммерческие УЦ','Контур вместе','Сумма доступных строк','Топ-10 напечатано','Разность с печатью','Доля строк в рынке','Доля коммерческих','Доля ИИТ','Доля государственных','Контур / коммерческие','Контур / рынок','Основание расчёта'];
header(calc,7,calcHeaders);
for(const s of all){
 const row=ids.get(s.id),rawRow=rawRows.get(s.id),isRaw=!!rawRow;
 const vals=[period(s),type(s),date(s.periodStart),date(s.periodEnd),isRaw?'Опубликовано':'Разность итогов'];
 sh[calc].getRange('B'+row+':F'+row).values=[vals];
 if(isRaw){
  formula(calc,'G'+row,nullable(pName,'G'+rawRow));
  for(const id of entities){const ur=ucMap.get(s.id+'|'+id),col=entityCol[id];if(ur)formula(calc,col+row,nullable(uName,'I'+ur));}
  formula(calc,'X'+row,nullable(pName,'H'+rawRow));
 }else{
  const [a,b]=s.inputSeries.map(id=>ids.get(id));assert.ok(a&&b);
  for(const col of ['G',...Object.values(entityCol)])formula(calc,col+row,'=IF(COUNT('+col+a+','+col+b+')<2,"",'+col+a+'-'+col+b+')');
 }
 formula(calc,'T'+row,sum('H'+row+',J'+row));
 formula(calc,'U'+row,'=IF(COUNT(G'+row+',T'+row+',I'+row+')<3,"",G'+row+'-T'+row+'-I'+row+')');
 formula(calc,'V'+row,sum('O'+row+',R'+row));
 formula(calc,'W'+row,'=IF(COUNT(H'+row+':S'+row+')=0,"",SUM(H'+row+':S'+row+'))');
 formula(calc,'Y'+row,'=IF(COUNT(W'+row+',X'+row+')<2,"",W'+row+'-X'+row+')');
 for(const [col,num,den] of [['Z','W','G'],['AA','U','G'],['AB','I','G'],['AC','T','G'],['AD','V','U'],['AE','V','G']])formula(calc,col+row,share(num+row,den+row));
 put(calc,row,32,isRaw?'Строки опубликованной таблицы':s.inputSeries.map(id=>period(byId.get(id))).join(' минус '));
}
numeric(calc,'G8:Y'+end);numeric(calc,'Z8:AE'+end,'0.0%');sh[calc].getRange('D8:E'+end).setNumberFormat('yyyy-mm-dd');
sh[calc].getRange('B8:C'+end).format.columnWidth=29;sh[calc].getRange('F8:F'+end).format.columnWidth=21;sh[calc].getRange('AF8:AF'+end).format.columnWidth=72;
for(const s of raw){const r=ids.get(s.id);sh[calc].getRange('G'+r+':S'+r).format.font={color:green};sh[calc].getRange('X'+r).format.font={color:green};}
table(calc,'B7:AF'+end,'CalculatedPeriods');sh[calc].freezePanes.freezeRows(7);sh[calc].freezePanes.freezeColumns(2);
const prev=ids.get('kep-2025-10-ytd'),cur=ids.get('kep-2026-10-ytd');
assert.ok(prev&&cur);
const compLabels=['Весь рынок','Государственные УЦ','ИИТ / Госключ','Коммерческие УЦ','Контур (СКБ Контур + Сертум-Про)'],compCols=['G','T','I','U','V'];
put(calc,comparisonStart,2,'Январь–октябрь 2026 к январю–октябрю 2025');
sh[calc].getRange('B'+comparisonStart+':I'+comparisonStart).format.fill=pale;
header(calc,compareHead,['Показатель','2025, шт.','2026, шт.','Изменение, шт.','Рост к 2025','Доля 2025','Доля 2026','Изменение доли, п.п.']);
for(let i=0;i<5;i++){const r=compFirst+i,col=compCols[i];put(calc,r,2,compLabels[i]);formula(calc,'C'+r,'='+col+prev);formula(calc,'D'+r,'='+col+cur);formula(calc,'E'+r,'=IF(COUNT(C'+r+':D'+r+')<2,"",D'+r+'-C'+r+')');formula(calc,'F'+r,compare('D'+r,'C'+r));formula(calc,'G'+r,share('C'+r,'G'+prev));formula(calc,'H'+r,share('D'+r,'G'+cur));formula(calc,'I'+r,'=IF(COUNT(G'+r+':H'+r+')<2,"n.a.",(H'+r+'-G'+r+')*100)');}
numeric(calc,'C'+compFirst+':E'+(compFirst+4));numeric(calc,'F'+compFirst+':H'+(compFirst+4),'0.0%');numeric(calc,'I'+compFirst+':I'+(compFirst+4),'0.0');
const special=compFirst+7;put(calc,special,2,'Доля Контура в коммерческом сегменте');formula(calc,'C'+special,'=AD'+prev);formula(calc,'D'+special,'=AD'+cur);formula(calc,'E'+special,'=(D'+special+'-C'+special+')*100');numeric(calc,'C'+special+':D'+special,'0.0%');numeric(calc,'E'+special,'0.0');
put(calc,special+1,2,'Вклад ИИТ в прирост рынка');formula(calc,'D'+(special+1),'=IFERROR(E'+(compFirst+2)+'/E'+compFirst+',"n.a.")');numeric(calc,'D'+(special+1),'0.0%');
init('Итоги','Рынок выпуска КЭП: исходные данные и расчёты','I',31);sh['Итоги'].getRange('B5').values=[['Январь–октябрь 2026 в сравнении с январём–октябрём 2025']];
header('Итоги',7,['Показатель','2025, шт.','2026, шт.','Изменение, шт.','Рост к 2025','Доля 2025','Доля 2026','Изменение доли, п.п.']);
for(let i=0;i<5;i++){put('Итоги',i+8,2,compLabels[i]);for(let col=3;col<=9;col++)formula('Итоги',c(col)+(i+8),"='Расчёты'!"+c(col)+(compFirst+i));}
sh['Итоги'].getRange('B8:B12').format.wrapText=true;sh['Итоги'].getRange('B8:B12').format.rowHeight=28;sh['Итоги'].getRange('C8:I12').format.font={color:green};numeric('Итоги','C8:E12');numeric('Итоги','F8:H12','0.0%');numeric('Итоги','I8:I12','0.0');
put('Итоги',15,2,'Контур в коммерческом сегменте');put('Итоги',16,2,'Доля 2025');put('Итоги',17,2,'Доля 2026');put('Итоги',18,2,'Изменение, п.п.');formula('Итоги','C16',"='Расчёты'!C"+special);formula('Итоги','C17',"='Расчёты'!D"+special);formula('Итоги','C18',"='Расчёты'!E"+special);numeric('Итоги','C16:C17','0.0%');numeric('Итоги','C18','0.0');
put('Итоги',15,5,'Вклад ИИТ в прирост рынка');formula('Итоги','F16',"='Расчёты'!D"+(special+1));numeric('Итоги','F16','0.0%');
header('Итоги',21,['Проверка топ-10','Сумма 10 строк','Напечатано','Разность','Доля в рынке']);
put('Итоги',22,2,'Январь–октябрь 2026');for(const [target,col] of [['C','W'],['D','X'],['E','Y'],['F','Z']])formula('Итоги',target+'22',"='Расчёты'!"+col+cur);numeric('Итоги','C22:E22');numeric('Итоги','F22','0.0%');
numeric('Итоги','G12:H12','0.00%');numeric('Итоги','I12','0.00');
const notes=[['Единица','Выпущенные сертификаты КЭП. Исходные округления сохранены.'],['Сегменты','Государственные УЦ — ФНС и Казначейство. ИИТ / Госключ — отдельный сегмент.'],['Контур','Сумма СКБ Контур и Сертум-Про за один период.'],['Пропуски','Пустое значение означает отсутствие данных. n.a. — показатель нельзя рассчитать.'],['Топ-10','Сумма строк используется в расчёте. Напечатанный итог сохранён для сверки.']];
notes.forEach(([a,b],i)=>{put('Итоги',25+i,2,a);put('Итоги',25+i,3,b);});
sh['Итоги'].getRange('B15:I15').format.font={bold:true,color:ink};sh['Итоги'].getRange('C25:C29').format.columnWidth=18;sh['Итоги'].getRange('C25:I29').format.wrapText=false;
const rank='Рейтинг УЦ';init(rank,'Сопоставление УЦ по выпуску КЭП','O',25);sh[rank].getRange('B5').values=[['Январь–октябрь 2025 и 2026. СКБ Контур и Сертум-Про объединены.']];
header(rank,7,['УЦ','2025, шт.','2026, шт.','Изменение, шт.','Рост','Доля коммерч. 2025','Доля коммерч. 2026','Изменение, п.п.','Доля рынка 2025','Доля рынка 2026','Место 2025','Место 2026','Наличие данных','Сегмент']);
const roster=['fns','iit','treasury','it-monitoring','kontur','sbercorus','modum','tenzor','analytical-center','atlas-kart','tbank'];
roster.forEach((id,i)=>{const r=i+8,col=id==='kontur'?'V':entityCol[id],name=id==='kontur'?'Контур (СКБ Контур + Сертум-Про)':id==='analytical-center'?'Основание (Аналитический центр)':input.entities[id];put(rank,r,2,name);for(const [tar,sr] of [['C',prev],['D',cur]])formula(rank,tar+r,nullable(calc,col+sr));formula(rank,'E'+r,'=IF(COUNT(C'+r+':D'+r+')<2,"",D'+r+'-C'+r+')');formula(rank,'F'+r,compare('D'+r,'C'+r));const commercial=!['fns','treasury','iit'].includes(id);if(commercial){formula(rank,'G'+r,share('C'+r,"'Расчёты'!U"+prev));formula(rank,'H'+r,share('D'+r,"'Расчёты'!U"+cur));formula(rank,'I'+r,'=IF(COUNT(G'+r+':H'+r+')<2,"n.a.",(H'+r+'-G'+r+')*100)');}for(const [tar,val,sr] of [['J','C',prev],['K','D',cur]])formula(rank,tar+r,share(val+r,"'Расчёты'!G"+sr));for(const [tar,val] of [['L','C'],['M','D']])formula(rank,tar+r,'=IF(COUNT('+val+r+')=0,"n.a.",RANK('+val+r+',$'+val+'$8:$'+val+'$18,0))');formula(rank,'N'+r,'=IF(COUNT(C'+r+':D'+r+')=2,"Оба периода",IF(COUNT(D'+r+')=0,"Нет данных 2026","Нет данных 2025"))');put(rank,r,15,id==='iit'?'ИИТ / Госключ':commercial?'Коммерческие':'Государственные');});
sh[rank].getRange('B8:B18').format.wrapText=true;sh[rank].getRange('B8:B18').format.rowHeight=28;numeric(rank,'C8:E18');numeric(rank,'F8:H18','0.0%');numeric(rank,'I8:I18','0.0');numeric(rank,'J8:K18','0.00%');numeric(rank,'L8:M18','0');sh[rank].getRange('N8:O18').format.columnWidth=25;table(rank,'B7:O18','UCRanking');sh[rank].freezePanes.freezeRows(7);sh[rank].freezePanes.freezeColumns(2);
put(rank,21,2,'Основание');put(rank,21,3,'Данные за октябрь по Основанию в источнике отсутствуют.');put(rank,23,2,'Место');put(rank,23,3,'Место пересчитано после объединения Контура среди опубликованных игроков.');
const srcName='Источники';const usedSources=input.sources.filter(x=>raw.some(s=>s.sourceImage===x.id));init(srcName,'Источники и определения показателей','H',usedSources.length+35);
const method=[['Весь рынок','Опубликованный итог выпуска квалифицированных сертификатов за указанный период.'],['Государственные УЦ','Выпуск ФНС России плюс Федеральное казначейство.'],['ИИТ / Госключ','Выпуск ИИТ выделяется отдельно от государственных и коммерческих УЦ.'],['Коммерческие УЦ','Весь рынок минус ФНС, Казначейство и ИИТ / Госключ.'],['Контур','Выпуск СКБ Контур плюс Сертум-Про за один период.'],['Годовая динамика','Текущий период / те же месяцы предыдущего года − 1.'],['Расчётные периоды','Разность двух сопоставимых накопительных итогов. Отсутствие строки УЦ сохраняется как пропуск.'],['Тип источника','Телеграм-канал «Об ЭП и УЦ», таблицы в сообщениях. Значения округлены автором источника.']];
method.forEach(([a,b],i)=>{put(srcName,i+5,2,a);put(srcName,i+5,3,b);});sh[srcName].getRange('C5:H12').format.wrapText=false;
header(srcName,15,['Источник','Дата публикации','Периоды в книге','Тип','Ссылка']);
usedSources.forEach((s,i)=>{const r=i+16;put(srcName,r,2,s.id);if(s.publishedAt)put(srcName,r,3,date(s.publishedAt));put(srcName,r,4,[...new Set(raw.filter(v=>v.sourceImage===s.id).map(period))].join('; '));put(srcName,r,5,s.messageUrl?'Таблица канала':'Изображение в Excel');put(srcName,r,6,s.messageUrl??s.workbook??'');sourceLink(srcName,'F'+r,s.messageUrl);});
sh[srcName].getRange('C16:C'+(usedSources.length+15)).setNumberFormat('yyyy-mm-dd');sh[srcName].getRange('D16:D'+(usedSources.length+15)).format.columnWidth=65;sh[srcName].getRange('F16:F'+(usedSources.length+15)).format.columnWidth=34;sh[srcName].getRange('B16:B'+(usedSources.length+15)).format.columnWidth=24;sh[srcName].getRange('C5:C12').format.columnWidth=22;
const noteStart=usedSources.length+19;put(srcName,noteStart,2,'Ограничения исходных таблиц');sh[srcName].getRange('B'+noteStart+':H'+noteStart).format.fill=pale;input.unresolved.forEach((v,i)=>{put(srcName,noteStart+i+1,2,v.sourceImage.includes('/')?'Ноябрь 2025':v.sourceImage);put(srcName,noteStart+i+1,4,v.issue);sh[srcName].getRange('D'+(noteStart+i+1)).format.wrapText=true;sh[srcName].getRange('B'+(noteStart+i+1)+':H'+(noteStart+i+1)).format.rowHeight=14*Math.ceil(v.issue.length/60);});
for(const n of names){const s=sh[n];s.getRange('A1:A'+(n===uName?ucRows.length+10:90)).format.columnWidth=2.83203125;}
wb.worksheets.setActiveWorksheet('Итоги');wb.recalculate();
const get=(n,cell)=>sh[n].getRange(cell).values[0][0];
assert.equal(get('Итоги','D8'),17700000);assert.equal(get('Итоги','D12'),897000);assert.equal(get('Итоги','D11'),6350000);assert.ok(Math.abs(get('Итоги','F8')-(17700000/14900000-1))<1e-10);
const currentRaw=rawRows.get('kep-2026-10-ytd'),marketCell=sh[pName].getRange('G'+currentRaw);
marketCell.values=[[17800000]];wb.recalculate();assert.equal(get('Итоги','D8'),17800000);assert.equal(get('Итоги','D11'),6450000);assert.equal(get('Итоги','C8'),14900000);
marketCell.values=[[0]];wb.recalculate();assert.equal(get('Итоги','D8'),0);assert.equal(get('Итоги','F8'),-1);assert.equal(get('Итоги','H8'),'n.a.');
marketCell.values=[[null]];wb.recalculate();assert.equal(get('Итоги','F8'),'n.a.');assert.equal(get('Итоги','C8'),14900000);
marketCell.values=[[17700000]];wb.recalculate();
const osRow=roster.indexOf('analytical-center')+8;assert.equal(get(rank,'D'+osRow),'');assert.equal(get(rank,'F'+osRow),'n.a.');
const errors=await wb.inspect({kind:'match',searchTerm:'#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A|#NUM!|#NULL!|#SPILL!|#CALC!',options:{useRegex:true,maxResults:30},maxChars:2000});await fs.writeFile(resolve(out,'formula-inspection.json'),errors.ndjson);
await fs.writeFile(resolve(out,'links.json'),JSON.stringify(links));
const filename='Рынок КЭП — исходные данные и расчёты.xlsx';await (await SpreadsheetFile.exportXlsx(wb)).save(resolve(out,filename));
for(const [n,range,tag] of [['Итоги','B2:I29','summary'],[rank,'B2:F18','ranking'],[calc,'B2:K15','calculations'],[pName,'B2:H15','source-periods'],[uName,'B2:I15','source-uc'],[srcName,'B2:H12','sources']]){const image=await wb.render({sheetName:n,range,scale:1.5,format:'png'});await fs.writeFile(resolve(out,tag+'.png'),new Uint8Array(await image.arrayBuffer()));}
await fs.writeFile(resolve(out,'verification.json'),JSON.stringify({inputPeriods:raw.length,rawUCRows:ucRows.length,derivedPeriods:derived.length,rawUcSum:ucRows.reduce((n,r)=>n+r[7],0),filename,comparisonStart,compFirst,special,currentRaw,rankOsRow:osRow,summary:get('Итоги','C8:I12'),tests:['Source change flows to calculations and output','Zero denominator is n.a.','Missing market remains unavailable','Independent 2025 baseline unchanged','Osnovanie 2026 remains missing']},null,2));
console.log(JSON.stringify({file:resolve(out,filename),periods:raw.length,rawUCRows:ucRows.length,derived:derived.length,summary:sh['Итоги'].getRange('B7:I12').values,errors:errors.ndjson}));
