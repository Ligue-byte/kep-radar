import fs from 'node:fs/promises';import path from 'node:path';import {pathToFileURL} from 'node:url';import vm from 'node:vm';
const root=process.cwd(),dir=path.join(root,'research/updates/2026-12-07-market-feedback'),out=path.join(dir,'view');
const data=JSON.parse(await fs.readFile(path.join(dir,'approved-candidate-data.json'),'utf8'));
const inline=s=>s.replace(/^import[^;]+;\s*/gm,'').replace(/\bexport\s+/g,'');
const order=['market-periods.js','data/market-periods.js','market-signals.js','data/market-signals.js','market-mchd.js','data/market-mchd.js','data/market.js','data/competitors.js','data/kontur.js','data/comparison.js','xlsx.js','competitor-events.js','main.js'];
const modules=await Promise.all(order.map(async name=>name==='data/market.js'?'const market = '+JSON.stringify(data.market)+';':name==='data/market-signals.js'?'const marketSignalsData = '+JSON.stringify(data.signals)+';':inline(await fs.readFile(path.join(root,'src',name),'utf8'))));
let script="if (!new URL(location.href).searchParams.has('period')) history.replaceState(null, '', '#market');\n"+modules.join('\n');
for(const name of ['osnovanie-normalized.png','tenzor-normalized.png','taxcom.png','astral.png','kontur.png'])script=script.replaceAll('./src/assets/competitors/'+name,'data:image/png;base64,'+(await fs.readFile(path.join(root,'src/assets/competitors',name))).toString('base64'));
script=script.replace('<div class="analysis-note"><b>${se(event.meaning)}</b></div>', '${event.meaning ? `<div class="analysis-note"><b>${se(event.meaning)}</b></div>` : ""}');
script=script.replace('Отдельный аналитический сегмент ИИТ / Госключ; в этой вкладке учитывается вместе с государственными УЦ.', 'ИнфоТеКС Интернет Траст. Отдельный аналитический сегмент ИИТ / Госключ; в этой вкладке учитывается вместе с государственными УЦ.');
script=script.replace("else if(row.id==='iit'&&periodState.slice==='state'){tip=periodData.entities.iit.stateInfo;label='Почему ИИТ в этом срезе';}", "else if(row.id==='iit'){tip='ИнфоТеКС Интернет Траст.'+(periodState.slice==='state'?' '+periodData.entities.iit.stateInfo:'');label='Полное название ИИТ';}");
new vm.Script(script);
const styles=await fs.readFile(path.join(root,'src/styles.css'),'utf8');
let html=`<!doctype html><html lang="ru"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><meta name="description" content="Локальная редакция Market для экспертного просмотра"><title>Radar Market — локальная вычитка 07.12.2026</title><style>${styles}</style></head><body><div id="app"></div><script>${script.replace(/<\/script/gi,'<\\/script')}</script></body></html>`;
// Reuse the production exporter in an isolated output directory. Its writes are
// confined here; root src/dist/publications and standalone files are untouched.
await fs.mkdir(path.join(out,'src'),{recursive:true});
await fs.cp(path.join(root,'publications'),path.join(out,'publications'),{recursive:true});
for(const f of ['publication-history.js','publication-history.css'])await fs.copyFile(path.join(root,'src',f),path.join(out,'src',f));
const {addStandalonePublications}=await import(pathToFileURL(path.join(root,'scripts/lib/standalone-publications.mjs')));
try{process.chdir(out);html=await addStandalonePublications(html);}finally{process.chdir(root);}
const file=path.join(out,'Market — вычитка 07.12.2026.html');await fs.writeFile(file,html);
const {checkAnalysisLabels}=await import(pathToFileURL(path.join(root,'scripts/check-analysis-labels.mjs')));await checkAnalysisLabels([file]);
await fs.writeFile(path.join(dir,'build-result.json'),JSON.stringify({file,bytes:Buffer.byteLength(html),renderer:'existing src/main.js and src/market-signals.js without changes',stylesheet:'existing src/styles.css without changes',publication:'none',copiedArchives:'local output only'},null,2));
console.log(JSON.stringify({file,bytes:Buffer.byteLength(html)}));
