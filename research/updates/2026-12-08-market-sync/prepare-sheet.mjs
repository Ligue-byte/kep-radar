import fs from 'node:fs/promises';import assert from 'node:assert/strict';
import {marketSignalsData} from '../../../src/data/market-signals.js';
const dir='research/updates/2026-12-08-market-sync';
const before=JSON.parse(await fs.readFile(`${dir}/sheet-before-write.json`,'utf8')).structuredContent;
const rows=before.sheets[0].data[0].rowData,requests=[],changed=[];
const text=c=>c?.userEnteredValue?.stringValue??c?.formattedValue??'';
function set(row,col,value,sources){const prev=rows[row-1].values[col]??{};const cell={userEnteredValue:{stringValue:value},note:(prev.note??'')+'\n\nДо синхронизации основных исходников 08.12.2026:\n'+text(prev)};let fields='userEnteredValue,note';
 if(sources){const runs=[];for(const s of sources){let caption=s.label.replace(/\s*↗$/,'')+' ↗',from=0,index;while((index=value.indexOf(caption,from))>=0){runs.push({startIndex:index,format:{link:{uri:s.href}}});from=index+caption.length;if(from<value.length)runs.push({startIndex:from,format:{}});}}cell.textFormatRuns=runs.sort((a,b)=>a.startIndex-b.startIndex);fields+=',textFormatRuns';}
 requests.push({updateCells:{start:{sheetId:1945117190,rowIndex:row-1,columnIndex:col},rows:[{values:[cell]}],fields}});}
for(let i=5;i<rows.length;i++){const v=rows[i].values;if(!text(v[1]).includes('Market')||text(v[13])!=='04.12.2026')continue;const item=Number(text(v[0]));if(item===9)continue;
 const row=i+1;if(item===48){const value=text(v[3]).replace('Анонс сохраняем отдельно от подтверждённой доступности функции.','').replace(/ {2,}/g,' ');set(row,3,value,marketSignalsData.events.find(e=>e.id==='goskey-commercial-edo-2026-11').sources);}
 set(row,6,item===48?'Согласованная карточка перенесена в основной реестр и генератор. Служебное предложение «Анонс сохраняем…» удалено без изменения фактов. Оба HTML обновлены из рабочих данных.':'Согласованная правка перенесена в основные исходники и генераторы. Сборка и повторная генерация проверены; текущий Market и страница чтения используют одни рабочие данные.');
 set(row,8,'Синхронизировано с исходниками и генераторами · сборка проверена 08.12.2026 · не опубликовано');
 set(row,12,text(v[12])+'\n08.12.2026: прямое задание пользователя завершить синхронизацию, обновить оба HTML Market и таблицу, убрать служебную фразу, сохранить историю и проверить сборку, без публикации. Применён ID '+text(v[15])+'. Источники: research/market/editorial-2026-12-08-approved.json; research/demographics/history.json; research/market/signals/registry-2026-12-08-approved.json. Генерация воспроизводима; подтверждение: research/updates/2026-12-08-market-sync/. Решения и комментарии E/F сохранены.');
 requests.push({autoResizeDimensions:{dimensions:{sheetId:1945117190,dimension:'ROWS',startIndex:i,endIndex:i+1}}});changed.push({item,row,id:text(v[15])});
}
assert.equal(changed.length,18);for(const r of requests)if(r.updateCells)assert.ok([3,6,8,12].includes(r.updateCells.start.columnIndex));
await fs.writeFile(`${dir}/sheet-requests.json`,JSON.stringify(requests));await fs.writeFile(`${dir}/sheet-changes.json`,JSON.stringify(changed,null,2));console.log(JSON.stringify({changed:changed.length,requests:requests.length}));
