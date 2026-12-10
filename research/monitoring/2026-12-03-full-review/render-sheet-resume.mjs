import fs from 'node:fs/promises';
import {FileBlob,SpreadsheetFile} from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';
const root=new URL('verification/',import.meta.url),file=new URL('approval-visual-check.xlsx',root).pathname.replace(/^\/([A-Z]:)/,'$1');
const workbook=await SpreadsheetFile.importXlsx(await FileBlob.load(file));
for(const [sheetName,range,name] of [['Было — станет','B77:F78','approval-osnovanie'],['Было — станет','B91:F92','approval-astral'],['Охват Radar','A1:F4','coverage']]){
 const image=await workbook.render({sheetName,range,scale:1,format:'png'});await fs.writeFile(new URL(name+'.png',root),new Uint8Array(await image.arrayBuffer()));console.log('Rendered '+name);
}
