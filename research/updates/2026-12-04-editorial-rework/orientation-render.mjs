import fs from 'node:fs/promises';
import {FileBlob,SpreadsheetFile} from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';
const dir='research/updates/2026-12-04-editorial-rework';
const wb=await SpreadsheetFile.importXlsx(await FileBlob.load(`${dir}/orientation-export.xlsx`));
for(const [range,name] of [['C5:D5','headers'],['C52:D52','text']]){const image=await wb.render({sheetName:'Было — станет',range,scale:1,format:'png'});await fs.writeFile(`${dir}/orientation-${name}.png`,new Uint8Array(await image.arrayBuffer()));}
console.log('Rendered updated headings and both text blocks');
