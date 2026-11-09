import fs from 'node:fs/promises';
import {FileBlob,SpreadsheetFile} from '@oai/artifact-tool';
const workbook=await SpreadsheetFile.importXlsx(await FileBlob.load('outputs/Рынок КЭП — новая выгрузка.xlsx'));
workbook.recalculate();
for(const sheetName of ['По месяцам','По кварталам']){
  const result=await workbook.inspect({kind:'table',range:`'${sheetName}'!A1:I4`,include:'values',tableMaxRows:4,tableMaxCols:9,maxChars:1800});
  console.log(result.ndjson);
  const preview=await workbook.render({sheetName,range:sheetName==='По месяцам'?'A1:I14':'A1:H12',scale:1,format:'png'});
  await fs.writeFile(`outputs/КЭП — ${sheetName}.png`,new Uint8Array(await preview.arrayBuffer()));
}
console.log('Both application-exported XLSX worksheets imported, inspected and rendered. Original XLSX unchanged.');
