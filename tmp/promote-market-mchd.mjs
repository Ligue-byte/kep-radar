import {readFile,writeFile,readdir} from 'node:fs/promises';
const read=async path=>(await readFile(path,'utf8')).replaceAll('\r\n','\n');
let module=await read('reviews/mchd/preview.js');
module=module.replace(/^\/\/ Review-only[^\n]*\n\/\/ Production[^\n]*\n\(\(\) => \{\n  const data = [^\n]*\n/,`export function createMarketMchd(data,{info,infoTip,inlineInfo,nodes=[],download:exportWorkbook=()=>{}}={}){\n  let root;\n  const roots=new WeakSet();\n`);
if(!module.startsWith('export function createMarketMchd'))throw new Error('Preview module header changed');
module=module.replace("    const root = document.querySelector('.mchd-section');\n    if (!root) return;\n    root.classList.add('mchd-preview');\n",'');
module=module.replace("market.mchd.transferred.find",'nodes.find');
module=module.replace('root.innerHTML = `<p class="eyebrow">МЧД</p><h2>Где сосредоточена активность инфраструктуры МЧД</h2>','root.innerHTML = `');
module=module.replace('downloadXlsx({','exportWorkbook({');
module=module.slice(0,module.indexOf("  document.addEventListener('change'"))+`
  function bindRoot(){
    root.addEventListener('change',event=>{
      if(!event.target.matches('[data-mchd-snapshot]'))return;
      selected=event.target.value;
      render();
      root.querySelector('[data-mchd-snapshot]')?.focus();
    });
    root.addEventListener('click',event=>{if(event.target.closest('[data-mchd-download]'))download();});
  }
  return {mount(target){
    root=target;
    root.classList.add('market-mchd');
    selected=snapshots.at(-1).asOf;
    if(!roots.has(root)){bindRoot();roots.add(root);}
    render();
  }};
}
`;
if(/document\.|history\.|scrollIntoView|mchd-preview/.test(module))throw new Error('Preview side effects remain');
await writeFile('src/market-mchd.js',module);

let main=await read('src/main.js');
main="import { createMarketMchd } from './market-mchd.js';\nimport { marketMchdData } from './data/market-mchd.js';\n"+main;
main=main.replace('function renderPriceInfo(',"const marketMchdController = createMarketMchd(marketMchdData, { info, infoTip, inlineInfo, nodes: market.mchd.transferred, download: downloadXlsx });\nfunction renderPriceInfo(");
const start=main.indexOf('  const mchdMax = market.mchd.transferred[0].value;');
const end=main.indexOf('\n  const teamConclusions',start);
if(start<0||end<0)throw new Error('Existing Market section was not found');
main=main.slice(0,start)+`  const mchd = '<div id="market-mchd-app" class="market-mchd"></div>';\n`+main.slice(end);
main=main.replace("  marketPeriodsController.mount(document.getElementById('period-app'));","  marketPeriodsController.mount(document.getElementById('period-app'));\n  marketMchdController.mount(document.getElementById('market-mchd-app'));");
await writeFile('src/main.js',main);

const css=(await read('reviews/mchd/preview.css')).replaceAll('.mchd-preview','.market-mchd');
await writeFile('src/styles.css',(await read('src/styles.css'))+'\n/* Market: approved MCHD periods and compact ranking. */\n'+css);

for(const name of (await readdir('scripts')).filter(name=>/^export-.*-standalone\.mjs$/.test(name)||name==='export-standalone.mjs')){
  const path='scripts/'+name;
  let text=await read(path);
  if(!text.includes('marketSignals, signalsData,'))throw new Error('Unexpected exporter '+name);
  text=text.replace('marketSignals, signalsData,','marketSignals, signalsData, marketMchdModule, mchdData,');
  text=text.replace("  readFile(join(dist, 'src', 'main.js'), 'utf8'),","  readFile(join(dist, 'src', 'main.js'), 'utf8'),");
  text=text.replace("  readFile(join(dist, 'src', 'data', 'market-signals.js'), 'utf8'),","  readFile(join(dist, 'src', 'data', 'market-signals.js'), 'utf8'),\n  readFile(join(dist, 'src', 'market-mchd.js'), 'utf8'),\n  readFile(join(dist, 'src', 'data', 'market-mchd.js'), 'utf8'),");
  text=text.replace('${inlineModule(signalsData)}','${inlineModule(signalsData)}\n${inlineModule(marketMchdModule)}\n${inlineModule(mchdData)}');
  await writeFile(path,text);
}

let check=await read('tmp/verify-market-signals-pages.mjs');
check=check.replace("'market-signals.js','data/market-signals.js'","'market-mchd.js','data/market-mchd.js','market-signals.js','data/market-signals.js'");
check=check.replace("const signals={innerHTML:'',addEventListener:()=>{}};","const signals={innerHTML:'',addEventListener:()=>{}};\nconst mchd={innerHTML:'',classList:{add(){}},addEventListener:()=>{}};");
check=check.replace("getElementById:id=>id==='market-signals-app'?signals:rank","getElementById:id=>id==='market-mchd-app'?mchd:id==='market-signals-app'?signals:rank");
check=check.replace("assert.equal((signals.innerHTML.match(/data-event=/g)||[]).length,3);","assert.equal((signals.innerHTML.match(/data-event=/g)||[]).length,3);\nassert.match(mchd.innerHTML,/Динамика май–июнь 2026/);\nassert.equal((mchd.innerHTML.match(/<tr class=/g)||[]).length,9);");
await writeFile('tmp/verify-market-signals-pages.mjs',check);
const packagePath='package.json',pkg=JSON.parse(await read(packagePath));
pkg.scripts.check+=' && node --check src/market-mchd.js && node --check src/data/market-mchd.js';
await writeFile(packagePath,JSON.stringify(pkg,null,2)+'\n');
console.log('Approved MCHD controller, styles, Market mount and standalone bundling integrated.');
