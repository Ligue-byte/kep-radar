// Throwaway interactive preview. Facts come exclusively from the embedded research data.
const periodData = JSON.parse(document.getElementById('period-data').textContent);
const periodSeries = new Map([...periodData.observations, ...periodData.derived].map(s => [s.id, s]));
const periodSourceMap = new Map(periodData.sources.map(s => [s.id, s]));
const periodState = { year: 2026, quarters: [1, 2, 3], comparison: 'yoy', baseYear: 2025, baseQuarters: [1, 2, 3], slice: 'all' };
const periodRoot = document.getElementById('period-app');
const roman = ['I', 'II', 'III', 'IV'];
const shortMonths = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const endMonths = ['март', 'июнь', 'сентябрь', 'декабрь'];
const pe = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[c]);
const validNumber = x => typeof x === 'number' && Number.isFinite(x);
const pnum = x => validNumber(x) ? x.toLocaleString('ru-RU') : '—';
const ppct = x => validNumber(x) ? (x * 100).toLocaleString('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%' : '—';
const deltaPct = (a,b) => validNumber(a) && validNumber(b) && b !== 0 ? a / b - 1 : null;
const signed = (v, percent = false) => validNumber(v) ? (v > 0 ? '+' : v < 0 ? '−' : '') + (percent ? ppct(Math.abs(v)) : pnum(Math.abs(v))) : '—';
const volumeLabel = v => validNumber(v) ? (v / 1e6).toLocaleString('ru-RU', { maximumFractionDigits: 3 }) + ' млн' : '—';
const prefixId = (year,q) => q === 1 ? `kep-${year}-q1` : q === 2 ? `kep-${year}-h1` : q === 3 ? `kep-${year}-09-ytd` : `kep-${year}-year`;
const availableQuarters = year => [1,2,3,4].filter(q => periodSeries.has(prefixId(year,q)));
const availableYears = [...new Set(periodData.observations.map(s => Number(s.periodStart.slice(0,4))))].sort((a,b)=>b-a);

function sourceIds(series, seen = new Set()) {
  if (!series || seen.has(series.id)) return [];
  seen.add(series.id);
  return series.inputSeries ? [...new Set(series.inputSeries.flatMap(id => sourceIds(periodSeries.get(id), seen)))] : [series.sourceImage];
}
function plainSnapshot(s) {
  return s ? { values: Object.fromEntries(s.players.map(p => [p.entityId,p.value])), market: s.marketTotal, sources: sourceIds(s), direct: true, complete: s.players.length === 10, note: s.sourceIssue ?? s.sourceScopeNote ?? s.note ?? '' } : null;
}
function selectedSnapshot(year, selected) {
  const qs = [...selected].sort();
  if (!qs.length || qs.some(q=>!availableQuarters(year).includes(q))) return null;
  const consecutive = qs.every((q,i)=>!i || q===qs[i-1]+1);
  if (consecutive) {
    const end = plainSnapshot(periodSeries.get(prefixId(year,qs.at(-1))));
    if (qs[0]===1) return end; // The published half-year is the anchor, never a sum of monthly values.
    const start = plainSnapshot(periodSeries.get(prefixId(year,qs[0]-1)));
    if (!end || !start) return null;
    const keys=[...new Set([...Object.keys(end.values),...Object.keys(start.values)])];
    return { values:Object.fromEntries(keys.map(k=>[k,validNumber(end.values[k])&&validNumber(start.values[k])?end.values[k]-start.values[k]:null])), market:end.market-start.market, sources:[...new Set([...end.sources,...start.sources])], direct:false, complete:keys.every(k=>validNumber(end.values[k])&&validNumber(start.values[k])) };
  }
  const parts=qs.map(q=>selectedSnapshot(year,[q]));
  const keys=[...new Set(parts.flatMap(p=>Object.keys(p.values)))];
  return { values:Object.fromEntries(keys.map(k=>[k,parts.every(p=>validNumber(p.values[k]))?parts.reduce((sum,p)=>sum+p.values[k],0):null])), market:parts.reduce((sum,p)=>sum+p.market,0), sources:[...new Set(parts.flatMap(p=>p.sources))], direct:false, complete:parts.every(p=>p.complete)&&keys.every(k=>parts.every(p=>validNumber(p.values[k]))) };
}
function periodLabel(year,qs) {
  const sorted=[...qs].sort();
  if(sorted.length===4) return `Январь–декабрь ${year}`;
  if(sorted[0]===1 && sorted.every((q,i)=>q===i+1)) return `Январь–${endMonths[sorted.at(-1)-1]} ${year}`;
  return `${sorted.map(q=>roman[q-1]).join(', ')} ${sorted.length===1?'квартал':'кварталы'} ${year}`;
}
function baseline() {
  if(periodState.comparison==='custom') return { year:periodState.baseYear, quarters:periodState.baseQuarters };
  if(periodState.comparison==='previous') { const q=periodState.quarters[0]; return {year:q===1?periodState.year-1:periodState.year,quarters:[q===1?4:q-1]}; }
  return {year:periodState.year-1,quarters:periodState.quarters};
}
function sliceSnapshot(s,slice) {
  if(!s) return null;
  const v=s.values;
  const publicIds=['fns','treasury','iit'];
  const publicVolume=publicIds.every(id=>validNumber(v[id]))?publicIds.reduce((sum,id)=>sum+v[id],0):null;
  const denominator=slice==='all'?s.market:slice==='state'?publicVolume:validNumber(publicVolume)?s.market-publicVolume:null;
  const entries=Object.entries(v).filter(([id])=>id!=='skb-kontur'&&id!=='sertum-pro'&&(slice==='all'||(slice==='state'?periodData.entities[id].segment!=='commercial':periodData.entities[id].segment==='commercial')));
  if(slice!=='state') entries.push(['kontur',validNumber(v['skb-kontur'])&&validNumber(v['sertum-pro'])?v['skb-kontur']+v['sertum-pro']:null]);
  const values=Object.fromEntries(entries);
  const other=s.complete&&validNumber(denominator)&&Object.values(values).every(validNumber)?denominator-Object.values(values).reduce((sum,n)=>sum+n,0):null;
  return {values,denominator,other:validNumber(other)&&other>=0?other:null,source:s};
}
function viewData() {
  const b=baseline();
  const unequal=periodState.quarters.length!==b.quarters.length;
  const currentRaw=selectedSnapshot(periodState.year,periodState.quarters);
  const baseRaw=unequal?null:selectedSnapshot(b.year,b.quarters);
  return {baseline:b,unequal,currentRaw,baseRaw,current:sliceSnapshot(currentRaw,periodState.slice),base:sliceSnapshot(baseRaw,periodState.slice)};
}
const nameFor = id => id==='kontur'?'Контур':periodData.entities[id]?.label??periodData.entities[id]?.name??id;
const tipFor = id => id==='kontur'?'СКБ Контур + Сертум-Про':id==='iit'?'Отдельный аналитический сегмент ИИТ / Госключ; в этой вкладке учитывается вместе с государственными УЦ.':'';
function tableRows(view) {
  const c=view.current,b=view.base;
  const ids=[...new Set([...Object.keys(c.values),...Object.keys(b?.values??{})])].sort((a,z)=>(c.values[z]??-1)-(c.values[a]??-1)||nameFor(a).localeCompare(nameFor(z),'ru'));
  const rows=ids.map(id=>({id,name:nameFor(id),current:c.values[id]??null,previous:b?.values[id]??null}));
  if(validNumber(c.other)||validNumber(b?.other)) rows.push({id:'other',name:'Другие УЦ',current:c.other,previous:b?.other??null});
  rows.push({id:'total',name:'Итого',current:c.denominator,previous:b?.denominator??null});
  return rows.map(r=>({...r,share:validNumber(r.current)&&validNumber(c.denominator)&&c.denominator!==0?r.current/c.denominator:null,growth:deltaPct(r.current,r.previous),change:validNumber(r.current)&&validNumber(r.previous)?r.current-r.previous:null}));
}
function yearOptions(value) {return availableYears.map(y=>`<option value="${y}"${y===value?' selected':''}>${y}</option>`).join('');}
function quarterControl(year,chosen,base=false) {
  return `<fieldset class="period-quarters"><legend>${base?'Кварталы сравнения':'Кварталы'}</legend><div class="quarter-buttons">${[1,2,3,4].map(q=>`<button id="${base?'base-':''}q-${q}" type="button" data-quarter="${q}" data-base="${base}" aria-pressed="${chosen.includes(q)}" aria-label="${roman[q-1]} квартал${base?' сравнения':''}"${availableQuarters(year).includes(q)?'':' disabled title="Нет завершённого периода"'}>${roman[q-1]}</button>`).join('')}</div></fieldset>`;
}
function periodRender() {
  const v=viewData(),c=v.current,b=v.base;
  const currentLabel=periodLabel(periodState.year,periodState.quarters),baseLabel=periodLabel(v.baseline.year,v.baseline.quarters);
  const growth=deltaPct(c?.denominator,b?.denominator);
  const selectedSources=[...new Set([...(v.currentRaw?.sources??[]),...(v.baseRaw?.sources??[])])];
  const unavailable=!v.baseRaw&&!v.unequal;
  const sliceName={all:'Весь рынок',commercial:'Коммерческие УЦ',state:'Государственные УЦ и ИИТ / Госключ'}[periodState.slice];
  const rows=tableRows(v);
  periodRoot.innerHTML=`<div class="period-panel"><div class="period-controls"><label class="period-field" for="period-year">Год<select id="period-year" data-control="year">${yearOptions(periodState.year)}</select></label>${quarterControl(periodState.year,periodState.quarters)}<label class="period-field compare-mode" for="compare-mode">Сравнить<select id="compare-mode" data-control="comparison"><option value="yoy"${periodState.comparison==='yoy'?' selected':''}>С прошлым годом</option><option value="previous"${periodState.comparison==='previous'?' selected':''}${periodState.quarters.length===1?'':' disabled'}>С предыдущим кварталом</option><option value="custom"${periodState.comparison==='custom'?' selected':''}>Выбрать период сравнения</option></select></label><button class="period-reset" type="button" data-reset>Последний доступный период</button></div>
  ${periodState.comparison==='custom'?`<div class="period-controls manual-comparison"><label class="period-field" for="base-year">Год сравнения<select id="base-year" data-control="baseYear">${yearOptions(periodState.baseYear)}</select></label>${quarterControl(periodState.baseYear,periodState.baseQuarters,true)}</div>`:''}
  <p class="period-caption" aria-live="polite"><b>${pe(currentLabel)}</b> <span>· сравнение: ${pe(baseLabel)}</span></p>
  ${v.unequal?'<p class="period-alert period-error" role="status">Выберите одинаковое число кварталов в обоих периодах. Динамика и выгрузка сравнения пока недоступны.</p>':unavailable?`<p class="period-alert" role="status">Нет полного сопоставимого набора для периода «${pe(baseLabel)}». Текущие значения показаны, динамика не рассчитана.</p>`:''}</div>
  <div class="period-summary"><article><p>Объём выбранного среза</p><strong>${volumeLabel(c.denominator)}</strong><small>${pe(sliceName)}</small></article><article><p>Изменение к периоду сравнения</p><strong>${signed(growth,true)}</strong><small>${validNumber(growth)?signed(c.denominator-b.denominator)+' сертификатов':'Нет сопоставимых данных'}</small></article><article><p>${periodState.slice==='state'?'Сопоставимый период':'Доля Контура в выбранном срезе'}</p><strong>${periodState.slice==='state'?`${periodState.quarters.length} ${periodState.quarters.length===1?'квартал':'квартала'}`:ppct(validNumber(c.values.kontur)?c.values.kontur/c.denominator:null)}</strong><small>${periodState.slice==='state'?'ФНС, Казначейство, ИИТ / Госключ':'СКБ Контур + Сертум-Про'}</small></article></div>
  <div class="ranking-head"><div class="ranking-tabs" role="group" aria-label="Срез рейтинга">${[['all','Все'],['commercial','Коммерческие'],['state','Государственные']].map(([id,label])=>`<button type="button" data-slice="${id}" aria-pressed="${periodState.slice===id}" class="${periodState.slice===id?'active':''}">${label}</button>`).join('')}</div><div class="ranking-actions"><span class="ranking-meta">База: ${pnum(c.denominator)} сертификатов</span><button type="button" class="ranking-download" data-export${v.unequal?' disabled':''}>Скачать XLSX ↓</button></div></div>
  <div class="period-table-scroll"><table class="period-table"><thead><tr><th>№</th><th>Игрок</th><th>${pe(baseLabel)}</th><th>${pe(currentLabel)}</th><th>Доля</th><th>Динамика</th></tr></thead><tbody>${rows.map((r,i)=>`<tr class="${r.id==='kontur'?'is-kontur':r.id==='total'?'is-total':''}"><td>${['total','other'].includes(r.id)||!validNumber(r.current)?'':i+1}</td><td${tipFor(r.id)?` title="${pe(tipFor(r.id))}"`:''}>${pe(r.name)}${!validNumber(r.current)?'<small class="missing">Нет строки в текущем источнике</small>':''}</td><td>${pnum(r.previous)}</td><td>${pnum(r.current)}</td><td>${ppct(r.share)}</td><td><span class="delta"><b class="${r.growth>0?'positive':''}">${signed(r.growth,true)}</b><small>${signed(r.change)}</small></span></td></tr>`).join('')}</tbody></table></div>
  <p class="period-source-note">Количество сертификатов, приблизительные значения. Прочерк означает отсутствие сопоставимого значения. Состав рейтинга меняется; «Другие УЦ» — остаток после известных строк каждого периода.</p>
  <details class="period-method"><summary>Как рассчитаны периоды и где есть ограничения</summary><ul><li>Для января–июня используется опубликованный полугодовой итог. Остальные диапазоны строятся по границам накопительных периодов; сумма месячных подписей не заменяет полугодие.</li><li>В месячной выгрузке июнь — полугодие минус январь–май. Расчётные значения обозначены отдельно. Пустые значения не заменяются нулями.</li><li>Сумма рейтинга считается по опубликованным значениям отдельных УЦ. СКБ Контур и Сертум-Про объединяются один раз. Отсутствие игрока в одном рейтинге не означает нулевой выпуск.</li><li>Источник исключил АТЛАС-КАРТ после прекращения аккредитации в феврале 2026. В ноябрьском слайде 2025 числа закрыты автором. Расхождения подписей и итогов сохраняются в примечаниях XLSX.</li><li>Первичные публикации выбранных периодов: ${selectedSources.map(id=>periodSourceMap.get(id)).filter(s=>s?.messageUrl).map(s=>`<a href="${pe(s.messageUrl)}" target="_blank" rel="noreferrer">${pe(s.publishedAt?.slice(0,10)??s.id)} ↗</a>`).join(', ')}.</li></ul><p class="export-hint">XLSX содержит листы «По годам и кварталам» и «По месяцам» для выбранного среза.</p></details>`;
}

function monthSnapshot(year,month) {
  const ym=`${year}-${String(month).padStart(2,'0')}`;
  const selected=month===6?periodData.june[year]:month===11&&year===2025?'kep-2025-11-derived':`kep-${ym}`;
  const s=periodSeries.get(selected);
  let result=plainSnapshot(s);
  if(year===2026&&month===2&&result){const partial=plainSnapshot(periodSeries.get('kep-2026-02-players-derived'));result={...result,values:partial.values,complete:false,sources:[...new Set([...result.sources,...partial.sources])]};}
  return result;
}
function exportRows(current,previous,currentLabel,previousLabel,note='') {
  const keys=[...new Set([...Object.keys(current?.values??{}),...Object.keys(previous?.values??{})])];
  const rows=keys.map(id=>({player:nameFor(id),current:current?.values[id]??null,previous:previous?.values[id]??null}));
  if(current?.other!==null&&current?.other!==undefined||previous?.other!==null&&previous?.other!==undefined)rows.push({player:'Другие УЦ',current:current?.other??null,previous:previous?.other??null});
  rows.push({player:'Итого',current:current?.denominator??null,previous:previous?.denominator??null,total:true});
  return rows.map(r=>({...r,total:false,period:currentLabel,basePeriod:previousLabel,change:validNumber(r.current)&&validNumber(r.previous)?r.current-r.previous:null,growth:deltaPct(r.current,r.previous),share:validNumber(r.current)&&current?.denominator?r.current/current.denominator:null,note:[note,current?.source.note,previous?.source.note,!validNumber(r.current)?'Нет подтверждённого значения выбранного игрока.':''].filter(Boolean).join(' '),sources:[...(current?.source.sources??[]),...(previous?.source.sources??[])].map(id=>periodSourceMap.get(id)?.messageUrl).filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i).join(' ')}));
}
function periodExportSpec() {
  const v=viewData();
  if(v.unequal)return null;
  const currentLabel=periodLabel(periodState.year,periodState.quarters),baseLabel=periodLabel(v.baseline.year,v.baseline.quarters);
  const quarterRows=exportRows(v.current,v.base,currentLabel,baseLabel,'Приблизительные значения. Итог диапазона по накопительным источникам.');
  if(periodState.quarters.length>1)periodState.quarters.forEach((q,i)=>quarterRows.push(...exportRows(sliceSnapshot(selectedSnapshot(periodState.year,[q]),periodState.slice),sliceSnapshot(selectedSnapshot(v.baseline.year,[v.baseline.quarters[i]]),periodState.slice),periodLabel(periodState.year,[q]),periodLabel(v.baseline.year,[v.baseline.quarters[i]]),'Приблизительные значения. Квартал по границам накопительных периодов.')));
  const months=periodState.quarters.flatMap(q=>[q*3-2,q*3-1,q*3]);
  const baseMonths=v.baseline.quarters.flatMap(q=>[q*3-2,q*3-1,q*3]);
  const monthRows=months.flatMap((m,i)=>exportRows(sliceSnapshot(monthSnapshot(periodState.year,m),periodState.slice),sliceSnapshot(monthSnapshot(v.baseline.year,baseMonths[i]),periodState.slice),`${shortMonths[m-1]} ${periodState.year}`,`${shortMonths[baseMonths[i]-1]} ${v.baseline.year}`,m===6||baseMonths[i]===6?'Июнь — расчёт: полугодие минус январь–май.':m===11||baseMonths[i]===11?'Ноябрь 2025 рассчитан по году, декабрю и октябрю.':'Исходные месячные значения; могут отличаться от разностей накопительных итогов.'));
  const columns=[{key:'period',label:'Период',width:28},{key:'basePeriod',label:'Период сравнения',width:28},{key:'player',label:'Игрок',width:30},{key:'previous',label:'Выпуск в базе',type:'number',width:19},{key:'current',label:'Выпуск',type:'number',width:19},{key:'share',label:'Доля',type:'percent',width:14},{key:'growth',label:'Динамика',type:'percent',width:14},{key:'change',label:'Изменение выпуска',type:'number',width:21},{key:'note',label:'Метод и ограничения',width:64},{key:'sources',label:'Источники',width:65}];
  return {filename:`Рынок_КЭП_${periodState.year}_${periodState.quarters.map(q=>'Q'+q).join('-')}.xlsx`,sheets:[{sheetName:'По годам и кварталам',columns,rows:quarterRows},{sheetName:'По месяцам',columns,rows:monthRows}]};
}
periodRoot.addEventListener('click',event=>{
  const q=event.target.closest('[data-quarter]'),slice=event.target.closest('[data-slice]');
  const focusId=event.target.id;
  if(q){const key=q.dataset.base==='true'?'baseQuarters':'quarters';const n=Number(q.dataset.quarter);if(periodState[key].includes(n)){if(periodState[key].length>1)periodState[key]=periodState[key].filter(v=>v!==n);}else periodState[key]=[...periodState[key],n].sort();if(periodState.quarters.length!==1&&periodState.comparison==='previous')periodState.comparison='yoy';}
  else if(slice)periodState.slice=slice.dataset.slice;
  else if(event.target.closest('[data-reset]'))Object.assign(periodState,{year:2026,quarters:[1,2,3],comparison:'yoy',baseYear:2025,baseQuarters:[1,2,3]});
  else if(event.target.closest('[data-export]')){const spec=periodExportSpec();if(spec)downloadXlsx(spec);return;}
  else return;
  periodRender();if(focusId)document.getElementById(focusId)?.focus({preventScroll:true});
});
periodRoot.addEventListener('change',event=>{
  const key=event.target.dataset.control;if(!key)return;
  const focusId=event.target.id;periodState[key]=['year','baseYear'].includes(key)?Number(event.target.value):event.target.value;
  if(key==='year'||key==='baseYear'){const qs=key==='year'?'quarters':'baseQuarters';const available=availableQuarters(periodState[key]);periodState[qs]=periodState[qs].filter(q=>available.includes(q));if(!periodState[qs].length)periodState[qs]=available;}
  if(periodState.quarters.length!==1&&periodState.comparison==='previous')periodState.comparison='yoy';
  periodRender();document.getElementById(focusId)?.focus({preventScroll:true});
});
periodRender();
