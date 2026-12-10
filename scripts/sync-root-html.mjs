import {readFile,writeFile} from 'node:fs/promises';
import {previewFiles} from './lib/preview-output.mjs';
// Current root HTML requested by the user; fixed names, no dated copies.
for(const name of Object.values(previewFiles)){
 const html=await readFile(`preview/${name}`,'utf8');
 const rootHtml=html.replace('baseURL:new URL("../",location.href)','baseURL:new URL("./",location.href)');
 await writeFile(name,rootHtml);
}
console.log('Seven current HTML pages synchronized to the repository root.');
