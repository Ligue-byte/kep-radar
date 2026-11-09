import {readFile,writeFile,readdir} from 'node:fs/promises';
let main=await readFile('src/main.js','utf8');
main=main.replace("import { createMarketPeriods } from './market-periods.js';", "import { createMarketPeriods } from './market-periods.js';\nimport { createMarketSignals } from './market-signals.js';\nimport { marketSignalsData } from './data/market-signals.js';");
main=main.replace('const esc =', 'const marketSignalsController = createMarketSignals(marketSignalsData);\nconst esc =');
main=main.replace(/const hasText =[^]*?(?=function hasTeamConclusion)/, '');
main=main.replace(/function marketSignalRows\(signals\) \{[^]*?\n\}\n/, '');
main=main.replace(/  const visibleSignals =[^]*?(?=  const teamConclusions)/, '');
main=main.replace(/    <section class="market-section signals-section">[^\n]+\n/, '    <div id="market-signals-app" class="market-signals"></div>\n');
main=main.replace("  marketPeriodsController.mount(document.getElementById('period-app'));", "  marketPeriodsController.mount(document.getElementById('period-app'));\n  marketSignalsController.mount(document.getElementById('market-signals-app'));\n}\n\nfunction renderMarketSignalsArchive() {\n  layout('<div id=\"market-signals-app\" class=\"market-signals\"></div>', 'market');\n  marketSignalsController.mount(document.getElementById('market-signals-app'), { archive: true });");
main=main.replace("  else if (route === 'comparison') renderComparison();", "  else if (route === 'comparison') renderComparison();\n  else if (route === 'market-signals') renderMarketSignalsArchive();");
main=main.replace(/  const signalButton = event.target.closest\('\[data-signal-index\]'\);[^]*?(?=  const competitorEventButton)/, '');
await writeFile('src/main.js',main);
for(const file of (await readdir('scripts')).filter(name=>/^export.*standalone\.mjs$/.test(name))){
  const path='scripts/'+file;
  let source=await readFile(path,'utf8');
  source=source.replace('main, marketPeriods, periodsData,', 'main, marketPeriods, periodsData, marketSignals, signalsData,');
  source=source.replace("  readFile(join(dist, 'src', 'data', 'market-periods.js'), 'utf8'),", "  readFile(join(dist, 'src', 'data', 'market-periods.js'), 'utf8'),\n  readFile(join(dist, 'src', 'market-signals.js'), 'utf8'),\n  readFile(join(dist, 'src', 'data', 'market-signals.js'), 'utf8'),");
  source=source.replace('${inlineModule(periodsData)}', '${inlineModule(periodsData)}\n${inlineModule(marketSignals)}\n${inlineModule(signalsData)}');
  await writeFile(path,source);
}
let css=await readFile('tmp/market-signals-preview/style.css','utf8');
css=css.replace(/\.preview-header-note\{[^}]*\}/g,'').replaceAll('.signals-preview','.market-signals');
css=css.replace(/\.signals-title-row h1/g, '.signals-title-row :is(h1,h2)');
// Every added selector is scoped, including media rules, to preserve competitor UIs.
css=css.replace(/(^|[{}])([^{}]+)(?=\{)/g,(match,prefix,selectors)=>{
  if(selectors.trim().startsWith('@'))return match;
  return prefix+selectors.split(',').map(selector=>selector.trim().startsWith('.market-signals')?selector:' .market-signals '+selector.trim()).join(',');
});
let styles=await readFile('src/styles.css','utf8');
styles+='\n/* Market: editorial signals and publication archive. */\n'+css+'\n';
await writeFile('src/styles.css',styles);
