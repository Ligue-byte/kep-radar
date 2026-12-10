import fs from 'node:fs/promises';
import {FileBlob,SpreadsheetFile} from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';
const dir='research/updates/2026-12-04-editorial-rework';
const wb=await SpreadsheetFile.importXlsx(await FileBlob.load(`${dir}/split-export.xlsx`));
const native=JSON.parse(await fs.readFile(`${dir}/split-final-verified.json`,'utf8')).structuredContent;
// Render-only normalization of exporter empty shared strings against native blanks.
for(const sheet of native.sheets){const target=wb.worksheets.getItem(sheet.properties.title);for(const [r,row]of sheet.data[0].rowData.entries())for(const [c,cell]of row.values.entries())if(!cell.userEnteredValue||cell.userEnteredValue.stringValue==='')target.getCell(r,c).clear({applyTo:'contents'});}
const inspections=[];
for(const [range,name] of [['B52:D53','tbank'],['B77:F78','tariffs'],['B109:D111','astral']]){inspections.push(await wb.inspect({kind:'region',sheetId:'Было — станет',range,maxChars:1500,tableMaxCellChars:80,tableMaxRows:3,tableMaxCols:4}));const image=await wb.render({sheetName:'Было — станет',range,scale:1,format:'png'});await fs.writeFile(`${dir}/split-${name}.png`,new Uint8Array(await image.arrayBuffer()));console.log('Rendered '+name);}
await fs.writeFile(`${dir}/split-render-inspection.json`,JSON.stringify(inspections,null,2));
