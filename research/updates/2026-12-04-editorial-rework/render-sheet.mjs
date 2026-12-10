import fs from 'node:fs/promises';
import {FileBlob,SpreadsheetFile} from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';
const dir='research/updates/2026-12-04-editorial-rework';
const workbook=await SpreadsheetFile.importXlsx(await FileBlob.load(`${dir}/verification-export.xlsx`));
const native=JSON.parse(await fs.readFile(`${dir}/sheet-final.json`,'utf8')).structuredContent;
// Only the read-only render copy: normalize exported empty shared-string cells
// from authoritative native blanks; nothing is imported back into Google Sheets.
let normalizedBlanks=0;
for(const sheet of native.sheets){const target=workbook.worksheets.getItem(sheet.properties.title);for(const [r,row]of sheet.data[0].rowData.entries())for(const [c,cell]of row.values.entries())if(!cell.userEnteredValue||cell.userEnteredValue.stringValue===''){target.getCell(r,c).clear({applyTo:'contents'});normalizedBlanks++;}}
const inspect=[];
for(const [sheetId,range]of [['Было — станет','B78:D78'],['Было — станет','F69:I69'],['Охват Radar','A60:D61']])inspect.push(await workbook.inspect({kind:'region',sheetId,range,maxChars:2000,tableMaxRows:3,tableMaxCols:4,tableMaxCellChars:130}));
await fs.writeFile(`${dir}/render-inspection.json`,JSON.stringify({normalizedBlanks,inspect},null,2));
for(const [sheetName,range,name]of [['Было — станет','B51:D52','market'],['Было — станет','B69:D69','promotion'],['Было — станет','E69:I69','version'],['Было — станет','B78:D78','egais'],['Было — станет','B91:D92','astral'],['Охват Radar','A60:D61','coverage']]){
 const image=await workbook.render({sheetName,range,scale:1,format:'png'});await fs.writeFile(`${dir}/qa-${name}.png`,new Uint8Array(await image.arrayBuffer()));console.log(`Rendered ${name}`);
}
