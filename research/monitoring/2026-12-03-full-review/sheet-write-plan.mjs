import fs from 'node:fs/promises';
const root=new URL('./',import.meta.url),read=async p=>JSON.parse(await fs.readFile(new URL(p,root),'utf8'));
const data=await read('review-resume.json'),id=1945117190;
const snapshot=(await read('approval-before-write.json')).structuredContent;
const grid=snapshot.sheets[0].data[0],sourceRows=grid.rowData,exemplar=sourceRows[18].values;
const fields=['userEnteredValue','note','textFormatRuns','userEnteredFormat','dataValidation'];
const rows=data.rows.map(r=>({values:r.values.map((c,i)=>{
 const original=r.originalRow?sourceRows[r.originalRow-49].values[i]||{}:exemplar[i]||{};
 const out={userEnteredFormat:original.userEnteredFormat||{},...(i===5?{dataValidation:exemplar[5].dataValidation}:{}),...c};
 if(!r.originalRow)delete out.hyperlink;
 return Object.fromEntries(fields.filter(k=>out[k]!=null).map(k=>[k,out[k]]));
})}));
const requests=[{updateCells:{range:{sheetId:id,startRowIndex:48,endRowIndex:48+rows.length,startColumnIndex:0,endColumnIndex:17},rows,fields:fields.join(',')}},
{updateCells:{start:{sheetId:id,rowIndex:1,columnIndex:0},rows:[{values:[{userEnteredValue:{formulaValue:'=HYPERLINK("https://docs.google.com/spreadsheets/d/1oa-QubX3hyzqpLXZiq3uiNLHn35OBPaO5c-piu8AQlo/edit#gid=1945117190&fvid=814538864";"ВЫЧИТКА 03.12.2026 · НОЯБРЬСКИЙ ОБЗОР · КЭП: янв–окт · события и цены по 3 декабря")'}}]}],fields:'userEnteredValue'}},
{updateCells:{start:{sheetId:id,rowIndex:3,columnIndex:0},rows:[{values:[{userEnteredValue:{stringValue:'Все семь страниц проверены с указанными пробелами источников. E/F, примечания, ID и прежние решения сохранены. Новые факты и переработанные версии требуют решения по текущему тексту; прежнее F не согласует новую версию. В I/L/M — применение и версия. Публикация отмечается после проверки площадки.'}}]}],fields:'userEnteredValue'}},
{setBasicFilter:{filter:{range:{sheetId:id,startRowIndex:4,endRowIndex:48+rows.length,startColumnIndex:0,endColumnIndex:17},criteria:{'13':{condition:{type:'TEXT_EQ',values:[{userEnteredValue:'03.12.2026'}]}}}}}},
{updateFilterView:{filter:{filterViewId:814538864,title:'Актуальные обновления',range:{sheetId:id,startRowIndex:4,endRowIndex:48+rows.length,startColumnIndex:0,endColumnIndex:17},criteria:{'13':{condition:{type:'TEXT_EQ',values:[{userEnteredValue:'03.12.2026'}]}}}},fields:'title,range,criteria'}},
{updateDimensionProperties:{range:{sheetId:id,dimension:'COLUMNS',startIndex:12,endIndex:17},properties:{hiddenByUser:true},fields:'hiddenByUser'}},
{repeatCell:{range:{sheetId:id,startRowIndex:68,endRowIndex:48+rows.length,startColumnIndex:0,endColumnIndex:12},cell:{userEnteredFormat:{wrapStrategy:'WRAP',verticalAlignment:'TOP'}},fields:'userEnteredFormat.wrapStrategy,userEnteredFormat.verticalAlignment'}},
{updateDimensionProperties:{range:{sheetId:id,dimension:'ROWS',startIndex:48,endIndex:48+rows.length},properties:{pixelSize:250},fields:'pixelSize'}}];
await fs.writeFile(new URL('sheet-requests-resume.json',root),JSON.stringify({requests},null,2));
console.log(JSON.stringify({requests:requests.length,rows:rows.length,preservedUserFields:data.rows.filter(r=>r.originalRow).map(r=>[r.id,r.values[4]?.formattedValue||'',r.values[5]?.formattedValue||''])}));
