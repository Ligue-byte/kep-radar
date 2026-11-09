import {readFile,writeFile} from 'node:fs/promises';
const path='docs/COMPETITOR_PAGE_METHOD.md';
let text=await readFile(path,'utf8');
text=text.replace('`Скачать XLSX ↓` формирует два листа','`Скачать XLSX ↓` формирует три листа');
await writeFile(path,text);
