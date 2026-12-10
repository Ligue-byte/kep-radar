import fs from 'node:fs/promises';
import path from 'node:path';
export const previewFiles={market:'Market.html',kontur:'Контур.html',osnovanie:'Основание.html',tenzor:'Saby.html',taxcom:'Такском.html',astral:'Калуга Астрал.html',comparison:'Сравнение УЦ.html'};
export async function previewOutput(key){
 if(!Object.hasOwn(previewFiles,key))throw new Error('Unknown preview page: '+key);
 const directory=path.resolve('preview');await fs.mkdir(directory,{recursive:true});
 return path.join(directory,previewFiles[key]);
}
