import fs from 'node:fs/promises';
import {FileBlob,SpreadsheetFile} from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-1169-0_26.1130.1169.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';
const w=await SpreadsheetFile.importXlsx(await FileBlob.load('C:/Users/ligue/AppData/Local/Temp/radar-repeat-comments.xlsx'));
const data=JSON.parse(await fs.readFile(new URL('./after.json',import.meta.url),'utf8'));const s=w.worksheets.getItem('Было — станет');
for(const r of data){if(!r.userComment)s.getRange('E'+r.row).clear({applyTo:'contents'});if(!r.userDecision)s.getRange('F'+r.row).clear({applyTo:'contents'});}
const png=await w.render({sheetName:'Было — станет',range:'A36:I38',scale:1,format:'png'});await fs.writeFile('C:/Users/ligue/AppData/Local/Temp/radar-repeat-comments-qa.png',new Uint8Array(await png.arrayBuffer()));console.log('Rendered updated text, user comments and reply column G');
