import {readFile,writeFile} from 'node:fs/promises';
const path='tmp/market-signals-preview/app-v2.js';
let app=await readFile(path,'utf8');
app=app.replace("query:'',open:null", "query:'',open:null,expanded:false");
const helpers=`
function searchParts(event){
  const dates=significantDates(event).flatMap(date=>[date,dateText(date),months[Number(date.slice(5,7))-1]+' '+date.slice(0,4)]);
  return [event.title,event.description,[...event.details,event.company,event.status,...dates].filter(Boolean).join(' '),event.sources.map(source=>source.label).join(' ')];
}
function searchRank(event){
  const words=normal(signalState.query).split(' ').filter(Boolean);
  if(!words.length)return 0;
  const index=searchParts(event).findIndex(part=>words.every(word=>normal(part).includes(word)));
  return index<0?5:index+1;
}
function highlight(text){
  text=String(text??'');
  if(!isArchive()||!signalState.query.trim())return se(text);
  const lower=text.toLowerCase().replaceAll('ё','е'),ranges=[];
  for(const word of normal(signalState.query).split(' ').filter(Boolean)){
    let start=0,index;
    while((index=lower.indexOf(word,start))>=0){ranges.push([index,index+word.length]);start=index+word.length;}
  }
  ranges.sort((a,b)=>a[0]-b[0]);
  const merged=[];
  for(const range of ranges){const last=merged.at(-1);if(last&&range[0]<=last[1])last[1]=Math.max(last[1],range[1]);else merged.push([...range]);}
  let html='',cursor=0;
  for(const [start,end] of merged){html+=se(text.slice(cursor,start))+'<mark>'+se(text.slice(start,end))+'</mark>';cursor=end;}
  return html+se(text.slice(cursor));
}
function searchSnippet(event){
  if(!isArchive()||!signalState.query.trim()||searchRank(event)<3)return '';
  const sourceOnly=searchRank(event)===4;
  const lines=sourceOnly?event.sources.map(source=>source.label):[...event.details,event.company,event.status];
  const words=normal(signalState.query).split(' ').filter(Boolean);
  const line=lines.filter(Boolean).map(text=>({text,count:words.filter(word=>normal(text).includes(word)).length})).sort((a,b)=>b.count-a.count)[0];
  if(!line?.count)return '';
  const index=Math.max(0,normal(line.text).indexOf(words.find(word=>normal(line.text).includes(word))));
  const start=Math.max(0,index-45),end=Math.min(line.text.length,start+185);
  return '<p class="search-match">'+(sourceOnly?'В источнике: ':'В подробностях: ')+highlight((start?'…':'')+line.text.slice(start,end)+(end<line.text.length?'…':''))+'</p>';
}
`;
app=app.replace('function selectedEvents(){',helpers+'\nfunction selectedEvents(){');
app=app.replace("return signalRegistry.currentIds.map(id=>signalRegistry.events.find(event=>event.id===id));", "return (signalRegistry.previewPriorityIds||signalRegistry.currentIds).slice(0,6).map(id=>signalRegistry.events.find(event=>event.id===id));");
app=app.replace('.sort((a,b)=>b.publishedAt.localeCompare(a.publishedAt));', '.sort((a,b)=>searchRank(a)-searchRank(b)||b.publishedAt.localeCompare(a.publishedAt)||a.id.localeCompare(b.id));');
app=app.replace('<h3>${se(event.title)}</h3><p>${se(event.description)}</p><div class="signal-actions">','<h3>${highlight(event.title)}</h3><p>${highlight(event.description)}</p>${searchSnippet(event)}<div class="signal-actions">');
app=app.replace('<label>Срок события<select data-filter="month" aria-label="Срок события"><option value="all">Любой срок</option>', '<label><span class="month-filter-label">Месяц события <span class="month-help" tabindex="0" role="note" aria-label="Для регуляторики — месяц вступления в силу; для конкурентов — месяц изменения или мероприятия">i<span class="month-help-text">Для регуляторики — месяц вступления в силу. Для конкурентов — месяц изменения или мероприятия. Дата публикации не используется.</span></span></span><select data-filter="month" aria-label="Месяц события"><option value="all">Все месяцы</option>');
app=app.replace("const archive=isArchive(),events=selectedEvents();", "const archive=isArchive(),events=selectedEvents(),visible=archive||signalState.expanded?events:events.slice(0,3);");
app=app.replace("archive?'Архив событий'", "archive?'Все события'").replace("'Архив событий →'", "'Все события →'");
app=app.replace("${events.length?eventRows(events):", "${events.length?eventRows(visible):");
app=app.replace("событий нет.</p>'}</section>", "событий нет.</p>'}${!archive&&events.length>3?'<button class=\"events-expand\" type=\"button\" data-expand-events aria-expanded=\"'+signalState.expanded+'\">'+(signalState.expanded?'Свернуть ↑':'Показать ещё '+(events.length-3)+' '+(events.length-3===1?'событие':'события')+' ↓')+'</button>':''}</section>");
app=app.replace("  const button=event.target.closest('[data-open-event]');", "  if(event.target.closest('[data-expand-events]')){signalState.expanded=!signalState.expanded;signalState.open=null;renderSignalsPreview();focusControl('[data-expand-events]');return;}\n  const button=event.target.closest('[data-open-event]');");
await writeFile(path,app);
let prepare=await readFile('tmp/market-signals-preview/prepare-v2-data.mjs','utf8');
prepare=prepare.replace('registry.previewVersion = 2;', "registry.previewVersion = 3;\nregistry.previewPriorityIds=['sfr-key-usage','fsb-355','mchd-unified-2027','fns-trusted-notaries','taxcom-epd-cases'];");
await writeFile('tmp/market-signals-preview/prepare-v2-data.mjs',prepare);
