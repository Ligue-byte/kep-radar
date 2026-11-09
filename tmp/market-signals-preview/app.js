const signalRegistry=JSON.parse(document.getElementById('signals-data').textContent);
const signalRoot=document.getElementById('signals-app');
const signalState={year:'all',month:'all',type:'all',open:null};
const se=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
const months=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const dateText=value=>value?value.slice(8,10)+'.'+value.slice(5,7)+'.'+value.slice(0,4):'';
const sourceLink=s=>`<a href="${se(s.href)}" target="_blank" rel="noreferrer">${se(s.label)} ↗</a>`;
const isArchive=()=>location.hash==='#archive';
function selectedEvents(){
  if(!isArchive())return signalRegistry.currentIds.map(id=>signalRegistry.events.find(e=>e.id===id));
  return signalRegistry.events.filter(e=>(signalState.year==='all'||e.publishedAt.startsWith(signalState.year))&&(signalState.month==='all'||e.publishedAt.slice(5,7)===signalState.month)&&(signalState.type==='all'||e.type===signalState.type)).sort((a,b)=>b.publishedAt.localeCompare(a.publishedAt));
}
function signalPanel(e){
  return `<div class="signal-panel-content"><div><h3>${se(e.title)}</h3><p class="signal-detail-meta">Опубликовано ${dateText(e.publishedAt)}${e.effectiveAt?` · Вступление в силу ${dateText(e.effectiveAt)}`:''}</p>${e.details.map(t=>`<p>${se(t)}</p>`).join('')}<div class="analysis-note"><b>${se(e.meaning)}</b></div><details class="event-history"><summary>История события</summary><ol>${e.history.map(h=>`<li><time>${dateText(h.date)}</time><span>${se(h.text)}</span></li>`).join('')}</ol></details></div><aside class="signal-panel-sources"><p>Источники</p>${e.sources.map(sourceLink).join('')}</aside></div>`;
}
function signalCard(e){
  const open=signalState.open===e.id;
  return `<article class="signal-card" data-event="${se(e.id)}"><div class="signal-meta-line"><p class="signal-status">${e.type==='regulation'?'Регуляторика':'Конкуренты'} · ${dateText(e.publishedAt)}</p>${!isArchive()&&e.carryForward?'<span class="carry-tag">На контроле</span>':''}</div><p class="event-status">${se(e.status)}</p><h3>${se(e.title)}</h3><p>${se(e.description)}</p><div class="signal-actions"><button class="inline-disclosure" type="button" data-open-event="${se(e.id)}" aria-expanded="${open}">${open?'Скрыть ↑':'Подробнее ↓'}</button>${sourceLink(e.sources[0])}</div></article>`;
}
function eventRows(events){
  const rows=events.length===5?[events.slice(0,3),events.slice(3)]:events.length===4?[events.slice(0,2),events.slice(2)]:Array.from({length:Math.ceil(events.length/3)},(_,i)=>events.slice(i*3,i*3+3));
  return rows.map(row=>{const open=row.find(e=>e.id===signalState.open);return `<div class="signal-row signal-row-${row.length===3?'three':row.length===2?'two':'one'}">${row.map(signalCard).join('')}</div>${open?`<div class="signal-panel">${signalPanel(open)}</div>`:''}`;}).join('');
}
function archiveFilters(){
  const years=[...new Set(signalRegistry.events.map(e=>e.publishedAt.slice(0,4)))].sort().reverse();
  return `<div class="archive-filters"><label>Год публикации<select data-filter="year" aria-label="Год публикации"><option value="all">Все годы</option>${years.map(y=>`<option value="${y}"${signalState.year===y?' selected':''}>${y}</option>`).join('')}</select></label><label>Месяц публикации<select data-filter="month" aria-label="Месяц публикации"><option value="all">Все месяцы</option>${months.map((m,i)=>{const v=String(i+1).padStart(2,'0');return `<option value="${v}"${signalState.month===v?' selected':''}>${m}</option>`;}).join('')}</select></label><label>Тип события<select data-filter="type" aria-label="Тип события">${[['all','Все события'],['regulation','Регуляторика'],['competitor','Конкуренты']].map(([id,label])=>`<option value="${id}"${signalState.type===id?' selected':''}>${label}</option>`).join('')}</select></label><button type="button" class="reset-filters" data-reset-filters>Сбросить</button></div>`;
}
function renderSignalsPreview(){
  const archive=isArchive(),events=selectedEvents();
  signalRoot.innerHTML=`<section class="market-section signals-preview"><p class="eyebrow">СИГНАЛЫ РЫНКА</p><div class="signals-title-row"><h1>${archive?'Все события':'Что меняется в регуляторике и у конкурентов'}</h1><a class="signals-archive-link" href="${archive?'#overview':'#archive'}">${archive?'← К текущей подборке':`Все события · ${signalRegistry.events.length} →`}</a></div>${archive?`<p class="signals-intro">История публикаций о рынке КЭП, МЧД и действиях конкурентов. Важные события могут оставаться в текущей подборке независимо от месяца публикации.</p>${archiveFilters()}<p class="archive-count" aria-live="polite">Найдено событий: ${events.length}</p>`:''}${events.length?eventRows(events):'<p class="archive-empty" role="status">В выбранном периоде событий нет.</p>'}</section>`;
}
signalRoot.addEventListener('click',event=>{
  const button=event.target.closest('[data-open-event]');
  if(button){signalState.open=signalState.open===button.dataset.openEvent?null:button.dataset.openEvent;renderSignalsPreview();return;}
  if(event.target.closest('[data-reset-filters]')){Object.assign(signalState,{year:'all',month:'all',type:'all',open:null});renderSignalsPreview();}
});
signalRoot.addEventListener('change',event=>{
  if(event.target.matches('[data-filter]')){signalState[event.target.dataset.filter]=event.target.value;signalState.open=null;renderSignalsPreview();}
});
window.addEventListener('hashchange',()=>{signalState.open=null;renderSignalsPreview();window.scrollTo(0,0);});
renderSignalsPreview();
