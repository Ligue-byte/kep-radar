import fs from 'node:fs/promises';
import {FileBlob,SpreadsheetFile} from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';
const dir='research/updates/2026-12-04-editorial-rework/first12';
const wb=await SpreadsheetFile.importXlsx(await FileBlob.load(`${dir}/sheet-export.xlsx`));
const inspect=await wb.inspect({kind:'region',sheetId:'Было — станет',range:'B68:D68',maxChars:1500,tableMaxCellChars:120});await fs.writeFile(`${dir}/sheet-inspection.json`,JSON.stringify(inspect,null,2));
const image=await wb.render({sheetName:'Было — станет',range:'B68:D68',scale:1,format:'png'});await fs.writeFile(`${dir}/sheet-qa.png`,new Uint8Array(await image.arrayBuffer()));console.log('Rendered updated card states');
