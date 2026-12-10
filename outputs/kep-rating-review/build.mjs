import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {Workbook,SpreadsheetFile} from '@oai/artifact-tool';
import {marketPeriodsData as series} from '../../src/data/market-periods.js';
const root=process.cwd(),out=path.join(root,'outputs/kep-rating-review');
const latest=JSON.parse(await fs.readFile('research/market/rating-reviews/2026-12-10/new-rating.json','utf8'));
const obs=id=>series.observations.find(s=>s.id===id);
const periods=[obs('kep-2025-10-ytd'),obs('kep-2026-10-ytd'),obs('kep-2025-year'),obs('kep-2025-12'),latest];
const ids=['market','fns','iit','treasury','it-monitoring','atlas-kart','sbercorus','skb-kontur','sertum-pro','tenzor','modum','tbank','analytical-center'];
const labels={market:'Весь рынок',fns:'ФНС России',iit:'ИИТ / Госключ',treasury:'Казначейство','it-monitoring':'АйТи Мониторинг','atlas-kart':'АТЛАС-КАРТ',sbercorus:'СберКорус','skb-kontur':'СКБ Контур','sertum-pro':'Сертум-Про',tenzor:'Тензор',modum:'Модум',tbank:'Т-Банк','analytical-center':'Основание'};
const wb=Workbook.create();
const summary=wb.worksheets.add('Сверка с Radar'),calc=wb.worksheets.add('Расчёты'),input=wb.worksheets.add('Исходные рейтинги'),image=wb.worksheets.add('Оригинал ноября');
const sheets=[summary,calc,input,image];
function base(sh,title,last){
 sh.showGridLines=false;sh.getRange(`A1:${last}65`).format.font={name:'Helvetica Neue',size:10,color:'#172A3A'};
 sh.getRange(`A1:${last}65`).format.verticalAlignment='center';
 sh.getRange('A1:A65').format.columnWidth=2.83203125;
 sh.getRange('B2').values=[[title]];sh.getRange(`B2:${last}2`).format.font.size=14;
 sh.getRange(`B2:${last}2`).format.borders={bottom:{style:'thin',color:'#A6B8C4'}};
 sh.getRange('B3').values=[[sh.name]];sh.getRange(`B5:${last}65`).format.rowHeight=14;
 sh.getRange(`B5:${last}65`).format.columnWidth=17;
 sh.getRange('B5:B65').format.columnWidth=27;
 sh.getRange(`B6:${last}6`).format={fill:'#F2F2F2',font:{bold:true},horizontalAlignment:'center',wrapText:true,rowHeight:30};
}
base(summary,'Рейтинг КЭП: январь–ноябрь 2026','H');base(calc,'Расчёт показателей Radar','L');base(input,'Опубликованные значения рейтингов','I');base(image,'Рейтинг за январь–ноябрь 2026 года','I');
summary.getRange('B5').values=[['Количество сертификатов. Доли и рост — до десятых.']];summary.getRange('B5').format.font.italic=true;
summary.getRange('B6:H6').values=[['Участник / сегмент','Прежний срез: янв–окт 2026','На сайте: янв–ноя 2026','Ноябрь 2026','Доля всего рынка','Доля коммерческих УЦ','Рост г/г, янв–ноя']];
calc.getRange('B5').values=[['База янв–ноя 2025 рассчитана: итог 2025 минус декабрь.']];
calc.getRange('B6:L6').values=[['Участник / сегмент','Янв–окт 2025','Янв–окт 2026','Янв–ноя 2025, расчёт','Янв–ноя 2026','Ноябрь 2026, источник','Доля всего рынка','Доля коммерческих УЦ','Рост г/г, янв–окт','Рост г/г, янв–ноя','Изменение, янв–ноя']];
input.getRange('B5').values=[['Исходные строки УЦ раздельны. Пусто = нет опубликованного значения.']];
input.getRange('B6:I6').values=[['УЦ / итог','Янв–окт 2025','Янв–окт 2026','Весь 2025','Декабрь 2025','Янв–ноя 2026','Ноябрь 2026','Место в источнике 2026']];
const rawRows=new Map();
for(let i=0;i<ids.length;i++){
 const id=ids[i],r=7+i;rawRows.set(id,r);
 const vals=periods.map(p=>id==='market'?p.marketTotal:p.players.find(x=>x.entityId===id)?.value??null);
 const n=latest.players.find(x=>x.entityId===id);
 input.getRange(`B${r}:I${r}`).values=[[labels[id],...vals,id==='market'?latest.monthMarketTotal:n?.monthValue??null,n?.sourceRank??null]];
}
input.getRange('C7:H19').setNumberFormat('#,##0');input.getRange('I7:I19').setNumberFormat('0');
input.getRange('C7:I19').format.horizontalAlignment='right';input.getRange('C7:H19').format.font.color='#0000FF';
const groups=[['market','Весь рынок'],['state','Государственные УЦ'],['iit','ИИТ / Госключ'],['commercial','Коммерческие УЦ'],['kontur','Контур'],['it-monitoring','АйТи Мониторинг'],['tenzor','Тензор'],['sbercorus','СберКорус'],['modum','Модум'],['tbank','Т-Банк'],['analytical-center','Основание']];
const rowFor=new Map(groups.map(([id],i)=>[id,7+i]));
function ref(id,col){return `'Исходные рейтинги'!${col}${rawRows.get(id)}`;}
for(let i=0;i<groups.length;i++){
 const [id,label]=groups[i],r=i+7;calc.getRange(`B${r}`).values=[[label]];
 for(const [col,src]of [['C','C'],['D','D'],['F','G'],['G','H']]){
  if(id==='state')calc.getRange(`${col}${r}`).formulas=[[`=SUM(${ref('fns',src)},${ref('treasury',src)})`]];
  else if(id==='kontur')calc.getRange(`${col}${r}`).formulas=[[`=SUM(${ref('skb-kontur',src)},${ref('sertum-pro',src)})`]];
  else if(id==='commercial')calc.getRange(`${col}${r}`).formulas=[[`=${col}7-SUM(${col}8:${col}9)`]];
  else{
   const p=src==='C'?periods[0]:src==='D'?periods[1]:latest;
   const v=id==='market'?p.marketTotal:p.players.find(x=>x.entityId===id)?.[src==='H'?'monthValue':'value'];
   if(v==null)calc.getRange(`${col}${r}`).values=[['Нет данных']];else calc.getRange(`${col}${r}`).formulas=[[`=${ref(id,src)}`]];
  }
 }
 if(id==='state')calc.getRange(`E${r}`).formulas=[[`=SUM(${ref('fns','E')},${ref('treasury','E')})-SUM(${ref('fns','F')},${ref('treasury','F')})`]];
 else if(id==='kontur')calc.getRange(`E${r}`).formulas=[[`=SUM(${ref('skb-kontur','E')},${ref('sertum-pro','E')})-SUM(${ref('skb-kontur','F')},${ref('sertum-pro','F')})`]];
 else if(id==='commercial')calc.getRange(`E${r}`).formulas=[['=E7-SUM(E8:E9)']];
 else if(periods[2].players.find(p=>p.entityId===id)||id==='market')calc.getRange(`E${r}`).formulas=[[`=${ref(id,'E')}-${ref(id,'F')}`]];
 else calc.getRange(`E${r}`).values=[['Нет данных']];
 const missing=['modum','tbank'].includes(id),absent=id==='analytical-center';
 if(absent)calc.getRange(`H${r}:I${r}`).values=[['Нет данных','Нет данных']];
 else{
 calc.getRange(`H${r}`).formulas=[[`=IFERROR(F${r}/$F$7,"n.a.")`]];
 if(['state','iit','market'].includes(id))calc.getRange(`I${r}`).values=[['—']];else calc.getRange(`I${r}`).formulas=[[`=IFERROR(F${r}/$F$10,"n.a.")`]];
 }
 if(missing||absent)calc.getRange(`J${r}:L${r}`).values=[['Нет данных','Нет данных','Нет данных']];
 else{calc.getRange(`J${r}`).formulas=[[`=IFERROR(D${r}/C${r}-1,"n.a.")`]];calc.getRange(`K${r}`).formulas=[[`=IFERROR(F${r}/E${r}-1,"n.a.")`]];calc.getRange(`L${r}`).formulas=[[`=F${r}-E${r}`]];}
 summary.getRange(`B${r}`).values=[[label]];
 for(const [col,origin]of [['C','D'],['D','F'],['E','G'],['F','H'],['G','I'],['H','K']])summary.getRange(`${col}${r}`).formulas=[[`='Расчёты'!${origin}${r}`]];
}
calc.getRange('C7:G17').setNumberFormat('#,##0');calc.getRange('H7:K17').setNumberFormat('0.0%');calc.getRange('L7:L17').setNumberFormat('+#,##0;-#,##0;0');calc.getRange('C7:L17').format.horizontalAlignment='right';
summary.getRange('C7:E17').setNumberFormat('#,##0');summary.getRange('F7:H17').setNumberFormat('0.0%');summary.getRange('C7:H17').format.horizontalAlignment='right';
for(const sh of [summary,calc]){sh.getRange('B7:'+ (sh===summary?'H':'L')+'7').format.font.bold=true;sh.getRange('B11:'+(sh===summary?'H':'L')+'11').format.fill='#FFF1E7';sh.getRange('B11:'+(sh===summary?'H':'L')+'11').format.font.bold=true;}
summary.getRange('B20').values=[['Сверено с локальными HTML Radar: январь–ноябрь 2026. Не опубликовано.']];
summary.getRange('B22').values=[['Рост г/г за январь–ноябрь использует расчётную базу 2025 года.']];
summary.getRange('B23').values=[['Контур = СКБ Контур + Сертум-Про. ИИТ / Госключ выделен отдельно.']];
summary.getRange('B24').values=[['Месячный выпуск взят из публикации, а не разности округлённых итогов.']];
summary.getRange('B25').values=[['Отсутствие УЦ в топ-10 не означает нулевой выпуск.']];
summary.getRange('B27').values=[['Накопительный и месячный рейтинги могут иметь разный порядок участников.']];
summary.getRange('B28').values=[['Новый исходный рейтинг: 4 декабря 2026, период январь–ноябрь 2026.']];
const sourceLinks=periods.map(p=>p===latest?{label:'Январь–ноябрь и ноябрь 2026',url:latest.messageUrl,date:latest.publishedAt}:(()=>{const s=series.sources.find(s=>s.id===p.sourceImage);return{label:`${p.periodStart} — ${p.periodEnd}`,url:s.messageUrl,date:s.publishedAt};})());
input.getRange('B22').values=[['Источники по колонкам C–H']];input.getRange('B22:I22').format.font.bold=true;
for(let i=0;i<sourceLinks.length;i++){input.getRange(`B${24+i}:D${24+i}`).values=[[sourceLinks[i].label,sourceLinks[i].url,Date.parse(sourceLinks[i].date)/86400000+25569]];}
input.getRange('C24:C28').format.columnWidth=26;input.getRange('C24:C28').format.font={color:'#0563C1',underline:'single'};input.getRange('D24:D28').setNumberFormat('dd.mm.yyyy');
input.getRange('B31').values=[['Проверка округления источника']];input.getRange('B32:D32').values=[['Сумма строк, янв–ноя','Напечатано топ-10','Разница']];
input.getRange('B33').formulas=[['=SUM(G8:G11,G13:G18)']];input.getRange('C33').values=[[latest.top10Reported]];input.getRange('D33').formulas=[['=B33-C33']];
input.getRange('B35:D35').values=[['Сумма строк, ноябрь','Напечатано топ-10','Разница']];input.getRange('B36').formulas=[['=SUM(H8:H11,H13:H18)']];input.getRange('C36').values=[[latest.monthTop10Reported]];input.getRange('D36').formulas=[['=B36-C36']];input.getRange('B33:D36').setNumberFormat('#,##0');
input.getRange('B38').values=[['Разницы сохранены: значения публикации округлены.']];
image.getRange('B5').values=[['Источник: https://t.me/ep_uc/5948']];
const imageBytes=await fs.readFile(latest.sourceImage);image.images.add({dataUrl:'data:image/jpeg;base64,'+imageBytes.toString('base64'),anchor:{from:{row:6,col:1},extent:{widthPx:640,heightPx:640}}});
for(const sh of [summary,calc,input]){sh.freezePanes.freezeRows(6);sh.freezePanes.freezeColumns(2);}
summary.getRange('B6:H6').format.rowHeight=42;
calc.getRange('B6:L6').format.rowHeight=42;input.getRange('B6:I6').format.rowHeight=42;
for(const sh of [summary,calc,input])sh.getRange('B2').format.rowHeight=23;
// Render the numerical working regions once; source image is preserved separately.
wb.recalculate();
assert.equal(calc.getRange('F11').values[0][0],978000);assert.equal(calc.getRange('G11').values[0][0],81000);
const orig=input.getRange('G14').values[0][0];input.getRange('G14').values=[[orig+1000]];wb.recalculate();assert.equal(summary.getRange('D11').values[0][0],979000);assert.equal(summary.getRange('D13').values[0][0],516000);input.getRange('G14').values=[[orig]];wb.recalculate();
await fs.writeFile(path.join(out,'inspection.ndjson'),(await wb.inspect({kind:'table',range:'Сверка с Radar!B6:H17',include:'values,formulas',tableMaxRows:12,tableMaxCols:7})).ndjson);
for(const [sh,range]of [[summary,'B2:H28'],[calc,'B2:L17'],[input,'B2:I38'],[image,'B2:I48']]){const png=await wb.render({sheetName:sh.name,range,scale:1,format:'png'});await fs.writeFile(path.join(out,sh.name+'.png'),new Uint8Array(await png.arrayBuffer()));}
const xlsx=await SpreadsheetFile.exportXlsx(wb);await xlsx.save(path.join(root,'Рейтинг КЭП.xlsx'));
await fs.writeFile(path.join(out,'source-links.json'),JSON.stringify(sourceLinks,null,2));
console.log('Workbook exported; source change propagated to summary; original inputs restored.');
