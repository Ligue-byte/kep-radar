import {readFile,writeFile} from 'node:fs/promises';
const old=JSON.parse(await readFile('research/market/signals/registry-2026-11-03.json','utf8'));
const data=JSON.parse(await readFile('research/market/signals/preview-v2-2026-11-03.json','utf8'));
data.reviewedAt='2026-11-05';
data.currentIds=data.previewPriorityIds;
delete data.previewPriorityIds;delete data.previewVersion;
const titles={
  'fns-trusted-notaries':'ФНС добавила доверенное лицо для выдачи КЭП нотариусам',
  'fsb-355':'ФСБ сняла ограничения по срокам действия ряда требований к электронной подписи',
  'taxcom-epd-cases':'Такском представил кейсы внедрения электронных перевозочных документов'
};
for(const event of data.events){
  if(titles[event.id])event.title=titles[event.id];
  event.history=structuredClone(old.events.find(item=>item.id===event.id).history);
  event.history.push({date:'2026-11-05',text:'Уточнены формулировки карточки; сохранены предыдущие версии и источники.'});
}
data.editions=[data.editions[0],{id:'2026-11-03',publishedAt:'2026-11-03',entries:old.currentIds.map(eventId=>({eventId,snapshot:structuredClone(old.events.find(event=>event.id===eventId))}))},{id:'2026-11-05',publishedAt:'2026-11-05',entries:data.currentIds.map(eventId=>({eventId,snapshot:structuredClone(data.events.find(event=>event.id===eventId))}))}];
await writeFile('research/market/signals/registry-2026-11-05.json',JSON.stringify(data,null,2)+'\n');
let source=await readFile('tmp/market-signals-preview/app-v2.js','utf8');
source=source.replace("const signalRegistry=JSON.parse(document.getElementById('signals-data').textContent);\nconst signalRoot=document.getElementById('signals-app');",'');
source=source.replace('new Date().getFullYear()','now.getFullYear()');
source=source.replace('expanded:false','expanded:false,archive:false');
source=source.replace("const isArchive=()=>location.hash==='#archive';",'const isArchive=()=>signalState.archive;');
source=source.replaceAll("'#overview'","'#market'").replaceAll("'#archive'","'#market-signals'");
source=source.replaceAll('signals-preview','market-signals-section');
source=source.replaceAll('signal-preview-detail','market-signal-detail');
source=source.replace('<h1>${archive?',"<${archive?'h1':'h2'}>${archive?").replace('</h1><a class="signals-archive-link"',"</${archive?'h1':'h2'}><a class=\"signals-archive-link\"");
source=source.replace('<div class="signal-meta-line"><p class="signal-status">${se(event.status)}</p><span class="signal-type">${event.type===\'regulation\'?\'Регуляторика\':\'Конкуренты\'}</span></div>', '${cardTiming(event)?`<p class="signal-status">${se(cardTiming(event))}</p>`:\'\'}');
const timing=`
function cardTiming(event){
  if(event.effectiveAt)return event.status;
  const dates=(event.milestones||[]).map(item=>item.date);
  if(dates.length>1)return dates[0].slice(8,10)+'–'+dateText(dates.at(-1));
  if(dates.length)return dateText(dates[0]);
  const updated=event.sources.find(source=>source.updatedAt);
  return updated?dateText(updated.updatedAt):'';
}
`;
source=source.replace('function signalCard(event){',timing+'\nfunction signalCard(event){');
source=source.replace("signalRoot.addEventListener('click'", "function bindRoot(){\nsignalRoot.addEventListener('click'");
source=source.slice(0,source.indexOf("window.addEventListener('hashchange'"))+'}\n';
source='export function createMarketSignals(signalRegistry,{now=new Date()}={}){\nlet signalRoot;\nconst roots=new WeakSet();\n'+source+`\nreturn {mount(root,{archive=false}={}){signalRoot=root;signalState.archive=archive;signalState.open=null;if(!roots.has(root)){bindRoot();roots.add(root);}renderSignalsPreview();}};\n}\n`;
await writeFile('src/market-signals.js',source);
let css=await readFile('tmp/market-signals-preview/style-v2.css','utf8');
css=css.replace(/\.preview-header-note\{[^}]*\}/g,'').replaceAll('.signals-preview','.market-signals').replaceAll('.signals-title-row h1','.signals-title-row :is(h1,h2)');
const styles=await readFile('src/styles.css','utf8');
await writeFile('src/styles.css',styles.split('/* Market: editorial signals and publication archive. */')[0]+'/* Market: editorial signals and publication archive. */\n'+css+'\n');
let generator=await readFile('scripts/build-market-signals-data.mjs','utf8');
await writeFile('scripts/build-market-signals-data.mjs',generator.replaceAll('registry-2026-11-03.json','registry-2026-11-05.json'));
let build=await readFile('tmp/build-market-integration.mjs','utf8');
build=build.replace(".length,5,file+' current signals'", ".length,3,file+' current signals'").replace('/Месяц публикации/','/Месяц события/');
build=build.replace("assert.ok(app.innerHTML.includes('<main>'),file+' initial route');", "assert.ok(app.innerHTML.includes('<main>'),file+' initial route');");
build=build.replace("assert.match(rank.innerHTML,/Как рассчитаны Другие УЦ/);", "assert.match(rank.innerHTML,/Как рассчитаны Другие УЦ/);\n  assert.doesNotMatch(app.innerHTML,/Как меняется выручка игроков/);\n  assert.doesNotMatch(signals.innerHTML,/Перечень обновлён|Изменения опубликованы|Практика внедрения|Найдено событий|Все события · 6/);");
await writeFile('tmp/build-market-integration.mjs',build);
