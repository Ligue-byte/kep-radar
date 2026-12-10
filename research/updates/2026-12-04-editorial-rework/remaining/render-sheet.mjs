import fs from 'node:fs/promises';
import {FileBlob,SpreadsheetFile} from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';
const dir='research/updates/2026-12-04-editorial-rework/remaining';
const wb=await SpreadsheetFile.importXlsx(await FileBlob.load(`${dir}/qa-export.xlsx`));
for(const [name,range]of [['tariff','B77:D77'],['event','B97:D97'],['comparison','B110:D110']]){
 const inspect=await wb.inspect({kind:'region',sheetId:'Было — станет',range,maxChars:2000,tableMaxCellChars:200});
 await fs.writeFile(`${dir}/qa-${name}-inspection.json`,JSON.stringify(inspect,null,2));
 const image=await wb.render({sheetName:'Было — станет',range,scale:1,format:'png'});await fs.writeFile(`${dir}/qa-${name}.png`,new Uint8Array(await image.arrayBuffer()));
}
console.log('Rendered tariff, event and comparison ranges from the native export');
