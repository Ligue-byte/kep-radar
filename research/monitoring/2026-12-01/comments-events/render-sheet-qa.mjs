import fs from 'node:fs/promises';
import {FileBlob,SpreadsheetFile} from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-1169-0_26.1130.1169.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';
const workbook=await SpreadsheetFile.importXlsx(await FileBlob.load('C:/Users/ligue/AppData/Local/Temp/radar-review-qa-dec1.xlsx'));
const data=JSON.parse(await fs.readFile(new URL('./review-draft.json',import.meta.url),'utf8'));
// Native Sheets empty shared strings import as their index in this renderer. Normalize the read-only preview from verified native blanks.
for(const r of data.rows.filter(r=>!r.oldRow))workbook.worksheets.getItem('Было — станет').getRange('E'+(31+r.number)+':F'+(31+r.number)).clear({applyTo:'contents'});
for (const [sheetName,range,name] of [['Было — станет','A46:I48','radar-review-current-qa'],['Охват Radar','A1:F8','radar-review-coverage-qa']]) {
 const preview=await workbook.render({sheetName,range,scale:1,format:'png'});
 await fs.writeFile('C:/Users/ligue/AppData/Local/Temp/'+name+'.png',new Uint8Array(await preview.arrayBuffer()));
 console.log('Rendered',sheetName,range);
}
