import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {checkAnalysisLabels} from './check-analysis-labels.mjs';
const root='reviews/mchd';
const [base,css,app,data]=await Promise.all([
  readFile('Рынок УЦ — просмотр.html','utf8'),
  readFile(root+'/preview.css','utf8'),
  readFile(root+'/preview.js','utf8'),
  readFile('research/market/mchd/verified-snapshots-2026-11-05.json','utf8')
]);
JSON.parse(data);
const addition=`<style>${css}</style><script id="mchd-preview-data" type="application/json">${data.replaceAll('<','\\u003c')}</script><script>${app.replace(/<\/script/gi,'<\\/script')}</script>`;
const result=base.replace('<title>Радар рынка УЦ</title>','<title>Market · макет МЧД</title>').replace('</body>',addition+'\n</body>');
if(result===base)throw new Error('Market preview template was not replaced');
await mkdir(root,{recursive:true});
await writeFile(root+'/index.html',result);
await writeFile('Превью — МЧД Market.html',result);
await mkdir('dist/reviews/mchd',{recursive:true});
await copyFile(root+'/index.html','dist/reviews/mchd/index.html');
await checkAnalysisLabels([root+'/index.html','Превью — МЧД Market.html']);
console.log('MCHD mockup built: /reviews/mchd/index.html#market. Production MCHD unchanged.');
