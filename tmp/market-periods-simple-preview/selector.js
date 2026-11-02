let periodPickerOpen = false;
const expandedPeriodYears = new Set();
const expandedPeriodQuarters = new Set();
const periodChevron = '<svg class="period-chevron" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="m5 7.5 5 5 5-5"/></svg>';

function compactPeriodLabel() {
  return monthsLabel(periodState.year,periodState.months);
}
function periodPicker() {
  return `<div class="simple-picker"><span class="simple-picker-label" id="period-picker-label">Период</span><button id="period-picker-toggle" class="simple-picker-toggle" type="button" aria-labelledby="period-picker-label period-picker-value" aria-controls="period-picker-panel" aria-expanded="${periodPickerOpen}"><span id="period-picker-value">${compactPeriodLabel()}</span><span class="picker-chevron" aria-hidden="true">${periodChevron}</span></button>
  ${periodPickerOpen?`<div class="simple-picker-panel" id="period-picker-panel" role="group" aria-label="Выбор года, кварталов и месяцев"><div class="simple-picker-tree">${availableYears.map(year=>{
    const available=availableMonths(year),active=periodState.year===year,all=active&&available.every(m=>periodState.months.includes(m)),expanded=expandedPeriodYears.has(year);
    return `<div class="simple-year"><div class="simple-year-row"><button type="button" class="year-expander" data-expand-year="${year}" aria-label="${expanded?'Свернуть':'Развернуть'} ${year} год" aria-expanded="${expanded}">${periodChevron}</button><label><input id="year-${year}" type="checkbox" data-select-year="${year}"${all?' checked':''}><span>${year}</span></label></div>
    ${expanded?`<div class="simple-quarter-list">${[1,2,3,4].map(q=>{
      const ms=quarterMonths(year,q),enabled=ms.length>0,key=`${year}-${q}`,open=expandedPeriodQuarters.has(key),checked=active&&enabled&&ms.every(m=>periodState.months.includes(m));
      return `<div class="simple-quarter"><div class="simple-quarter-row ${enabled?'':'quarter-unavailable'}"><button type="button" class="year-expander" data-expand-quarter="${key}" aria-label="${open?'Свернуть':'Развернуть'} ${roman[q-1]} квартал ${year}" aria-expanded="${open}"${enabled?'':' disabled'}>${periodChevron}</button><label><input id="quarter-${year}-${q}" type="checkbox" data-select-quarter="${q}" data-year="${year}"${checked?' checked':''}${enabled?'':' disabled'}><span>${roman[q-1]} квартал</span>${enabled?'':'<small>нет данных</small>'}</label></div>${open&&enabled?`<div class="simple-month-list">${[q*3-2,q*3-1,q*3].map(m=>`<label class="${ms.includes(m)?'':'quarter-unavailable'}"><input id="month-${year}-${m}" type="checkbox" data-select-month="${m}" data-year="${year}"${active&&periodState.months.includes(m)?' checked':''}${ms.includes(m)?'':' disabled'}><span>${shortMonths[m-1]}</span>${ms.includes(m)?'':'<small>нет данных</small>'}</label>`).join('')}</div>`:''}</div>`;
    }).join('')}</div>`:''}</div>`;
  }).join('')}</div><div class="simple-picker-footer"><span>Сравнение — с теми же месяцами прошлого года.</span><button type="button" data-picker-done>Готово</button></div></div>`:''}</div>`;
}
function periodRender() {
  if(!periodState.months.length){
    periodRoot.innerHTML=`<div class="simple-period-line">${periodPicker()}</div><p class="simple-empty-period" role="status">Период не задан. Выберите год, квартал или месяцы.</p>`;
    return;
  }
  const v=viewData(),c=v.current;
  const currentLabel=monthsLabel(periodState.year,periodState.months),baseLabel=monthsLabel(v.baseline.year,v.baseline.months);
  const selectedSources=[...new Set([...(v.currentRaw?.sources??[]),...(v.baseRaw?.sources??[])])];
  const rows=tableRows(v);
  const coverage=rankingCoverage(v);
  periodRoot.innerHTML=`<div class="simple-period-line">${periodPicker()}<p class="simple-comparison" aria-live="polite"><span>Сравнение:</span> ${pe(baseLabel)} <span aria-hidden="true">→</span> <b>${pe(currentLabel)}</b></p></div>
  ${!v.baseRaw?`<p class="simple-missing-comparison">За ${v.baseline.year} год пока нет данных для сравнения. Значения ${periodState.year} года показаны, динамика не рассчитана.</p>`:''}
  <div class="ranking-head"><div class="ranking-tabs" role="group" aria-label="Срез рейтинга">${[['all','Все'],['commercial','Коммерческие'],['state','Государственные']].map(([id,label])=>`<button type="button" data-slice="${id}" aria-pressed="${periodState.slice===id}" class="${periodState.slice===id?'active':''}">${label}</button>`).join('')}</div><div class="ranking-actions"><div class="ranking-meta"><b data-ranking-coverage>${validNumber(coverage.share)?`${ppct(coverage.share)} рынка`:'Доля не рассчитана'}</b><details class="ranking-coverage-info"><summary aria-label="Как рассчитана доля рейтинга">i</summary><span role="tooltip">${pe(coverage.note)}</span></details></div><button type="button" class="ranking-download" data-export>Скачать XLSX ↓</button></div></div>
  <div class="period-table-scroll ranking-table"><table class="period-table"><thead><tr><th scope="col">№</th><th scope="col">Игрок</th><th scope="col">${pe(currentLabel)}</th><th scope="col">Доля</th><th scope="col" class="period-dynamics-heading">Динамика · <span>${pe(baseLabel)}</span></th></tr></thead><tbody>${rows.map((r,i)=>`<tr class="${r.id==='kontur'?'is-kontur':r.id==='total'?'is-total':''}"><td>${['total','other'].includes(r.id)?'':i+1}</td><td${tipFor(r.id)?` title="${pe(tipFor(r.id))}"`:''}>${periodPlayerName(r,v)}</td><td>${pnum(r.current)}</td><td>${ppct(r.share)}</td><td><span class="delta"><b class="${r.growth>0?'positive':''}">${signed(r.growth,true)}</b><small>${signed(r.change)}</small></span></td></tr>`).join('')}</tbody></table></div>
  <p class="period-source-note">Количество сертификатов, приблизительные значения. Прочерк означает отсутствие сопоставимого значения. «Другие УЦ» — остаток после известных строк каждого периода.</p>
  <details class="period-method"><summary>Источники и расчёт периодов</summary><ul><li>Выбирается один год и доступные кварталы или месяцы внутри него. Стрелки раскрывают список, галочки меняют выбор. Сравнение — с теми же месяцами прошлого года. По умолчанию выбран последний доступный период с начала года.</li><li>Для января–июня используется опубликованный полугодовой итог. Июнь рассчитывается как полугодие минус январь–май. Диапазоны рассчитываются по сопоставимым накопительным итогам, отдельные месяцы — по месячным данным. Ряды могут расходиться из-за округления и состава учёта.</li><li>Сумма рейтинга считается по опубликованным значениям отдельных УЦ. СКБ Контур и Сертум-Про объединяются один раз. Отсутствующие значения не заменяются нулями.</li><li>Состав рейтинга меняется. Источник исключил АТЛАС-КАРТ после прекращения аккредитации в феврале 2026. Расхождения и расчётные значения отмечены в XLSX.</li><li>Публикации выбранных периодов: ${selectedSources.map(id=>periodSourceMap.get(id)).filter(s=>s?.messageUrl).map(s=>`<a href="${pe(s.messageUrl)}" target="_blank" rel="noreferrer">${pe(s.publishedAt?.slice(0,10)??s.id)} ↗</a>`).join(', ')}.</li></ul></details>`;
  for(const input of periodRoot.querySelectorAll('[data-select-year]')) {
    const year=Number(input.dataset.selectYear);
    input.indeterminate=periodState.year===year&&periodState.months.length>0&&periodState.months.length<availableMonths(year).length;
  }
  for(const input of periodRoot.querySelectorAll('[data-select-quarter]')){
    const ms=quarterMonths(Number(input.dataset.year),Number(input.dataset.selectQuarter));
    const count=periodState.year===Number(input.dataset.year)?ms.filter(m=>periodState.months.includes(m)).length:0;
    input.indeterminate=count>0&&count<ms.length;
  }
}

function restorePickerFocus(id) { if(id)document.getElementById(id)?.focus({preventScroll:true}); }
periodRoot.addEventListener('toggle',event=>{
  const details=event.target;
  if(!details.matches('.ranking-row-info')||!details.open)return;
  const anchor=details.querySelector('summary').getBoundingClientRect();
  const tooltip=details.querySelector('[role="tooltip"]');
  const bounds=tooltip.getBoundingClientRect();
  tooltip.style.left=`${Math.max(12,Math.min(anchor.left,document.documentElement.clientWidth-bounds.width-12))}px`;
  tooltip.style.top=`${Math.max(12,Math.min(anchor.top-bounds.height-8,document.documentElement.clientHeight-bounds.height-12))}px`;
},true);
periodRoot.addEventListener('click',event=>{
  if(event.target.closest('#period-picker-toggle')){periodPickerOpen=!periodPickerOpen;periodRender();restorePickerFocus('period-picker-toggle');return;}
  const expand=event.target.closest('[data-expand-year]');
  if(expand){const y=Number(expand.dataset.expandYear);if(expandedPeriodYears.has(y))expandedPeriodYears.delete(y);else expandedPeriodYears.add(y);periodRender();return;}
  const expandQuarter=event.target.closest('[data-expand-quarter]');
  if(expandQuarter){const key=expandQuarter.dataset.expandQuarter;if(expandedPeriodQuarters.has(key))expandedPeriodQuarters.delete(key);else expandedPeriodQuarters.add(key);periodRender();return;}
  if(event.target.closest('[data-picker-done]')){periodPickerOpen=false;periodRender();restorePickerFocus('period-picker-toggle');return;}
  const slice=event.target.closest('[data-slice]');
  if(slice){periodState.slice=slice.dataset.slice;periodPickerOpen=false;periodRender();return;}
  if(event.target.closest('[data-export]')){const spec=periodExportSpec();if(spec)downloadXlsx(spec);return;}
});
periodRoot.addEventListener('change',event=>{
  const input=event.target,focusId=input.id;
  if(input.matches('[data-select-year]')){
    const year=Number(input.dataset.selectYear);selectMonths(year,availableMonths(year),input.checked);
  }else if(input.matches('[data-select-quarter]')){
    const year=Number(input.dataset.year),q=Number(input.dataset.selectQuarter);
    selectMonths(year,quarterMonths(year,q),input.checked);
  }else if(input.matches('[data-select-month]')){
    selectMonths(Number(input.dataset.year),[Number(input.dataset.selectMonth)],input.checked);
  }else return;
  periodRender();restorePickerFocus(focusId);
});
document.addEventListener('click',event=>{
  if(periodPickerOpen&&!event.target.closest('.simple-picker')){periodPickerOpen=false;periodRender();}
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&periodPickerOpen){periodPickerOpen=false;periodRender();restorePickerFocus('period-picker-toggle');}
});
periodRender();
