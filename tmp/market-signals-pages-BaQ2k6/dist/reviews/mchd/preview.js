// Review-only renderer. It replaces the MCHD section in a standalone Market copy.
// Production Market data and renderer remain unchanged until this mockup is approved.
(() => {
  const data = JSON.parse(document.getElementById('mchd-preview-data').textContent);
  const snapshots = data.snapshots.filter(item => item.asOf.startsWith('2026')).sort((a,b) => a.asOf.localeCompare(b.asOf));
  let selected = snapshots.at(-1).asOf;
  const html = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[character]));
  const number = value => value.toLocaleString('ru-RU');
  const date = value => value.split('-').reverse().join('.');
  const month = value => new Intl.DateTimeFormat('ru-RU', {month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(value+'T12:00:00Z')).replace(/ г\.$/,'');
  const signed = value => (value > 0 ? '+' : value < 0 ? '−' : '') + number(Math.abs(value));
  const percent = value => (value > 0 ? '+' : value < 0 ? '−' : '') + Math.abs(value).toFixed(1).replace('.',',') + '%';
  const groupTotal = (snapshot,metric) => ['СКБ Контур','Сертум-Про'].reduce((sum,name) => sum + snapshot[metric].find(item => item[0] === name)[1],0);
  const change = (current,previous) => previous === undefined ? null : {absolute:current-previous,percent:previous > 0 ? (current/previous-1)*100 : null};
  const changeText = delta => delta ? `${signed(delta.absolute)} МЧД${delta.percent === null ? '' : ' · '+percent(delta.percent)}` : '';
  function state() {
    const index = snapshots.findIndex(item => item.asOf === selected);
    const current = snapshots[index], previous = snapshots[index-1];
    const rows = current.transferred.filter(item => !['СКБ Контур','Сертум-Про'].includes(item[0]));
    rows.push(['Контур',groupTotal(current,'transferred')]);
    rows.sort((a,b) => b[1]-a[1]);
    const base = current.transferred.reduce((sum,item) => sum+item[1],current.portalFnsTransferred);
    return {current,previous,rows,base};
  }
  function render() {
    const root = document.querySelector('.mchd-section');
    if (!root) return;
    root.classList.add('mchd-preview');
    const {current,previous,rows,base} = state();
    const previousRows = previous ? new Map([...previous.transferred,['Контур',groupTotal(previous,'transferred')]]) : new Map();
    const kpi = (metric,title) => {
      const value = groupTotal(current,metric), delta = previous ? change(value,groupTotal(previous,metric)) : null;
      return `<article><p>${title}</p><strong>${number(value)} МЧД</strong><small>Суммарно по узлам СКБ Контур и Сертум-Про.</small>${delta ? `<small class="mchd-kpi-change">${changeText(delta)} с ${date(previous.asOf)}</small>` : ''}</article>`;
    };
    const ranking = rows.map(([name,value],index) => {
      const delta = change(value,previousRows.get(name));
      const groupInfo = name === 'Контур' ? `<span class="info-tip" tabindex="0" aria-label="Состав показателя Контура">i<span role="tooltip">${current.transferred.filter(([node])=>['СКБ Контур','Сертум-Про'].includes(node)).map(([node,count])=>html(node)+' — '+number(count)+' МЧД').join('; ')}.</span></span>` : '';
      return `<div class="mchd-row${name === 'Контур' ? ' is-kontur' : ''}"><span>${index+1}</span><p>${html(name)}</p><div><i style="width:${value/rows[0][1]*100}%"></i></div><b>${number(value)} ${groupInfo}</b><strong class="mchd-share">${(value/base*100).toFixed(1).replace('.',',')}%</strong><span class="mchd-delta">${delta ? (delta.percent === null ? '—' : percent(delta.percent))+`<small>${signed(delta.absolute)}</small>` : '—'}</span></div>`;
    }).join('');
    root.innerHTML = `<p class="eyebrow">МЧД</p><h2>Где сосредоточена активность инфраструктуры МЧД</h2>
      <div class="mchd-freshness"><p>Обзор рынка КЭП — за январь–сентябрь 2026. Последний доступный срез МЧД — на 21 июня 2026.</p><p>На дату обновления страницы, 5 ноября 2026, более свежая сопоставимая статистика по узлам в EDOB2B не опубликована.</p></div>
      <div class="mchd-controls"><label>Срез<select data-mchd-snapshot aria-label="Срез МЧД">${snapshots.toReversed().map(item=>`<option value="${item.asOf}"${item.asOf===selected?' selected':''}>${html(month(item.asOf).replace(/^./,character=>character.toUpperCase()))}</option>`).join('')}</select></label><p class="mchd-comparison">Данные на ${date(current.asOf)}${previous ? ` · Изменение с ${date(previous.asOf)}` : ' · Предыдущего сопоставимого среза нет'}</p><button class="ranking-download" type="button" data-mchd-download>Скачать XLSX ↓</button></div>
      <p class="section-note">Накопленный объём на дату среза — индикатор инфраструктурной активности. Он не равен числу уникальных доверенностей или клиентов.</p>
      <div class="mchd-summary-v2">${kpi('transferred','Контур: передано на хранение')}${kpi('requested','Контур: запрошено из реестра')}</div>
      <div class="mchd-ranking-scroll" tabindex="0" aria-label="Рейтинг узлов МЧД"><div class="mchd-bars"><div class="mchd-row mchd-header"><span></span><p>Узел</p><div></div><b>Передано</b><strong>Доля*</strong><span class="mchd-delta">${previous?'Изменение с '+date(previous.asOf):'Динамика'}</span></div>${ranking}</div></div>
      <div class="analysis-note"><p>Контур занимает первое место в наблюдаемом рейтинге по переданным МЧД.${previous ? ` Между ${date(previous.asOf)} и ${date(current.asOf)} показатель группы вырос на ${number(groupTotal(current,'transferred')-groupTotal(previous,'transferred'))} МЧД (${percent((groupTotal(current,'transferred')/groupTotal(previous,'transferred')-1)*100)}).` : ''}</p></div>
      <p class="mchd-footnote">* Доля в представленном объёме ${number(base)} МЧД: сумма опубликованных значений узлов топ-10 и ${number(current.portalFnsTransferred)} загрузок через портал ФНС. Это не доля всего рынка. Изменение показано между датами срезов, а не за календарный месяц или квартал.</p>
      <p class="mchd-source">Источник: <a href="${html(current.sourceUrl)}" target="_blank" rel="noreferrer">EDOB2B · таблица на ${date(current.asOf)} ↗</a> · опубликована ${date(current.publishedAt.slice(0,10))}.${previous ? ` Сравнение: <a href="${html(previous.sourceUrl)}" target="_blank" rel="noreferrer">таблица на ${date(previous.asOf)} ↗</a>.` : ''} Запрошенные МЧД — отдельный показатель; в источнике у СКБ Контур исключены МЧД, загруженные через собственный узел.</p>`;
  }
  function download() {
    const {current,previous,rows,base} = state();
    const previousRows = previous ? new Map([...previous.transferred,['Контур',groupTotal(previous,'transferred')]]) : new Map();
    downloadXlsx({filename:`МЧД_${current.asOf}.xlsx`,sheetName:'Передано МЧД',columns:[{key:'name',label:'Узел',width:28},{key:'value',label:'На '+date(current.asOf),type:'number',width:20},{key:'share',label:'Доля в представленном объёме',type:'percent',width:22},{key:'previous',label:previous?'На '+date(previous.asOf):'Предыдущий срез',type:'number',width:20},{key:'delta',label:'Изменение, МЧД',type:'signedNumber',width:20},{key:'growth',label:'Изменение, %',type:'signedPercent',width:18},{key:'source',label:'Источник',width:42}],rows:rows.map(([name,value])=>{const delta=change(value,previousRows.get(name));return {name,value,share:value/base,previous:previousRows.get(name)??'',delta:delta?.absolute??'',growth:delta?.percent===null||!delta?'':delta.percent/100,source:current.sourceUrl};})});
  }
  document.addEventListener('change',event => {
    if (!event.target.matches('[data-mchd-snapshot]')) return;
    selected = event.target.value;
    render();
    document.querySelector('[data-mchd-snapshot]')?.focus();
  });
  document.addEventListener('click',event => { if(event.target.closest('[data-mchd-download]')) download(); });
  window.addEventListener('hashchange',render);
  render();
  document.querySelector('.mchd-section')?.scrollIntoView({behavior:'instant',block:'start'});
})();
