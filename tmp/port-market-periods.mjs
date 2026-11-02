import {readFile,writeFile,mkdir,copyFile,readdir} from 'node:fs/promises';
import {constants} from 'node:fs';
const backup='tmp/market-periods-integration-before';
await mkdir(backup,{recursive:true});
for(const path of ['src/main.js','src/styles.css',...(await readdir('scripts')).filter(p=>/^export.*standalone\.mjs$/.test(p)).map(p=>'scripts/'+p)]){
  await copyFile(path,backup+'/'+path.replaceAll('/','_'),constants.COPYFILE_EXCL).catch(e=>{if(e.code!=='EEXIST')throw e;});
}
let source=(await readFile('tmp/market-periods-simple-preview/app.js','utf8')).replaceAll('\r\n','\n');
source=source.replace('// Throwaway interactive preview. Facts come exclusively from the embedded research data.\n','');
source=source.replace("const periodData = JSON.parse(document.getElementById('period-data').textContent);",'const periodData = data;');
source=source.replace("const periodRoot = document.getElementById('period-app');",'let periodRoot = null;\nlet documentEventsBound = false;');
source=source.replace('const previewToday=new Date();','const previewToday=now;');
source=source.replace(/function selectedSnapshot\([\s\S]*?(?=function baseline\()/,''); // obsolete quarter-only helpers
source=source.replace(/const endMonths = .*\n/,'').replace(/const volumeLabel = .*\n/,'').replace(/const availableQuarters = .*\n/,'');
source=source.replace('function periodRender() {','function periodRender() {\n  if(!periodRoot)return;');
source=source.replace("periodRoot.addEventListener('toggle',event=>{",'function onRootToggle(event) {');
source=source.replace("},true);\nperiodRoot.addEventListener('click',event=>{",'}\nfunction onRootClick(event) {');
source=source.replace("});\nperiodRoot.addEventListener('change',event=>{",'}\nfunction onRootChange(event) {');
source=source.replace("});\n\ndocument.addEventListener('click',event=>{",'}\n\nfunction onDocumentClick(event) {\n  if(!periodRoot?.isConnected)return;');
source=source.replace("});\ndocument.addEventListener('keydown',event=>{",'}\nfunction onDocumentKeydown(event) {\n  if(!periodRoot?.isConnected)return;');
source=source.replace(/\}\);\nperiodRender\(\);\s*$/,'}');
source=source.replace('downloadXlsx(spec)','download(spec)');
const api=`
function setSelection(year,months) {
  const unique=[...new Set(months)].sort((a,b)=>a-b);
  if(unique.length&&(!availableYears.includes(year)||unique.some(m=>!availableMonths(year).includes(m))))throw new Error('Selected period is unavailable');
  periodState.year=unique.length?year:null;
  periodState.months=unique;
  periodRender();
}
function setSlice(slice) {
  if(!['all','commercial','state'].includes(slice))throw new Error('Unknown market slice');
  periodState.slice=slice;periodRender();
}
function mount(root) {
  if(!root)return;
  periodRoot=root;
  periodPickerOpen=false;
  root.addEventListener('toggle',onRootToggle,true);
  root.addEventListener('click',onRootClick);
  root.addEventListener('change',onRootChange);
  if(!documentEventsBound){
    document.addEventListener('click',onDocumentClick);
    document.addEventListener('keydown',onDocumentKeydown);
    documentEventsBound=true;
  }
  periodRender();
}
return {mount,setSelection,setSlice,getState:()=>({...periodState,months:[...periodState.months]}),getView:viewData,getRows:()=>tableRows(viewData()),getCoverage:()=>rankingCoverage(viewData()),getExportSpec:periodExportSpec};
`;
await writeFile('src/market-periods.js',`// Approved Market period selector, ranking calculations, and export model.\nexport function createMarketPeriods(data,{now=new Date(),download=()=>{}}={}) {\n${source}\n${api}\n}\n`);
let styles=await readFile('tmp/market-periods-simple-preview/style.css','utf8');
const picker=styles.slice(styles.indexOf('.simple-period-line'),styles.indexOf('.preview-context'));
const table=styles.slice(styles.indexOf('.period-preview .ranking-head'),styles.indexOf('.export-hint'));
const mobile=`@media(max-width:760px){.market-periods .ranking-actions{width:100%;justify-content:space-between;margin-top:6px;}.period-table{min-width:920px;}}\n@media(max-width:440px){.market-periods .ranking-tabs{width:100%;}.market-periods .ranking-tabs button{flex:1;padding:8px 10px;font-size:12px;}}\n`;
await writeFile('src/styles.css',(await readFile(backup+'/src_styles.css','utf8'))+'\n/* Market: approved period selector and ranking. */\n'+(picker+table+mobile).replaceAll('.period-preview','.market-periods'));
let main=(await readFile(backup+'/src_main.js','utf8')).replaceAll('\r\n','\n');
main=main.replace("import { market } from './data/market.js';","import { market } from './data/market.js';\nimport { marketPeriodsData } from './data/market-periods.js';\nimport { createMarketPeriods } from './market-periods.js';");
main=main.replace("const app = document.querySelector('#app');","const app = document.querySelector('#app');\nconst marketPeriodsController = createMarketPeriods(marketPeriodsData, { download: downloadXlsx });");
main=main.replace(/  const comparisonPeriod = 'Сравнение: Янв–июнь 2025 → Янв–июнь 2026';\r?\n/,'');
main=main.replace(/  const ranking = `[^\n]+\r?\n/,`  const ranking = '<div id="period-app" class="market-periods"></div>';\n`);
main=main.replace(/`, 'market'\);\n\}\n\nfunction renderPositioning/,"`, 'market');\n  marketPeriodsController.mount(document.getElementById('period-app'));\n}\n\nfunction renderPositioning");
if(!main.includes('marketPeriodsController.mount'))throw new Error('Market mount insertion failed');
await writeFile('src/main.js',main);
for(const file of (await readdir('scripts')).filter(p=>/^export.*standalone\.mjs$/.test(p))){
  const path='scripts/'+file;
  let text=(await readFile(backup+'/'+path.replaceAll('/','_'),'utf8')).replaceAll('\r\n','\n');
  text=text.replace('const [main, market,','const [main, marketPeriods, periodsData, market,');
  text=text.replace("readFile(join(dist, 'src', 'main.js'), 'utf8'),","readFile(join(dist, 'src', 'main.js'), 'utf8'),\n  readFile(join(dist, 'src', 'market-periods.js'), 'utf8'),\n  readFile(join(dist, 'src', 'data', 'market-periods.js'), 'utf8'),");
  text=text.replace('${inlineModule(market)}','${inlineModule(marketPeriods)}\\n${inlineModule(periodsData)}\\n${inlineModule(market)}');
  await writeFile(path,text);
}
console.log('Production controller, styles, mount and standalone dependencies prepared.');
