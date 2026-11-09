// Editorial selection and archive share the same records; a refresh never
// removes an event merely because its publication month has passed.
export function createMarketSignals(registry) {
  const state = { archive: false, year: 'all', month: 'all', type: 'all', open: null };
  const boundRoots = new WeakSet();
  const byId = new Map(registry.events.map(event => [event.id, event]));
  let root;
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[char]);
  const months = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const dateText = value => value ? `${value.slice(8, 10)}.${value.slice(5, 7)}.${value.slice(0, 4)}` : '';
  const sourceLink = source => `<a href="${escape(source.href)}" target="_blank" rel="noreferrer">${escape(source.label)} ↗</a>`;

  function selectedEvents() {
    if (!state.archive) return registry.currentIds.map(id => byId.get(id));
    return registry.events.filter(event =>
      (state.year === 'all' || event.publishedAt.startsWith(state.year)) &&
      (state.month === 'all' || event.publishedAt.slice(5, 7) === state.month) &&
      (state.type === 'all' || event.type === state.type)
    ).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  }

  function panel(event) {
    return `<div class="signal-panel-content"><div><h3>${escape(event.title)}</h3><p class="signal-detail-meta">Опубликовано ${dateText(event.publishedAt)}${event.effectiveAt ? ` · Вступление в силу ${dateText(event.effectiveAt)}` : ''}</p>${event.details.map(text => `<p>${escape(text)}</p>`).join('')}<div class="analysis-note"><b>${escape(event.meaning)}</b></div><details class="event-history"><summary>История события</summary><ol>${event.history.map(item => `<li><time datetime="${escape(item.date)}">${dateText(item.date)}</time><span>${escape(item.text)}</span></li>`).join('')}</ol></details></div><aside class="signal-panel-sources"><p>Источники</p>${event.sources.map(sourceLink).join('')}</aside></div>`;
  }

  function card(event) {
    const open = state.open === event.id;
    return `<article class="signal-card${open ? ' selected' : ''}" data-event="${escape(event.id)}"><div class="signal-meta-line"><p class="signal-status">${event.type === 'regulation' ? 'Регуляторика' : 'Конкуренты'} · ${dateText(event.publishedAt)}</p>${!state.archive && event.carryForward ? '<span class="carry-tag">На контроле</span>' : ''}</div><p class="event-status">${escape(event.status)}</p><h3>${escape(event.title)}</h3><p>${escape(event.description)}</p><div class="signal-actions"><button class="inline-disclosure" type="button" data-open-event="${escape(event.id)}" aria-expanded="${open}"${open ? ' aria-controls="market-signal-detail"' : ''}>${open ? 'Скрыть ↑' : 'Подробнее ↓'}</button>${sourceLink(event.sources[0])}</div></article>`;
  }

  function rows(events) {
    const groups = events.length === 5 ? [events.slice(0, 3), events.slice(3)] : events.length === 4 ? [events.slice(0, 2), events.slice(2)] : Array.from({ length: Math.ceil(events.length / 3) }, (_, i) => events.slice(i * 3, i * 3 + 3));
    return groups.map(group => {
      // CSS places details after the complete row on desktop, and immediately
      // after their own card in the single-column narrow layout.
      return `<div class="signal-row signal-row-${group.length === 3 ? 'three' : group.length === 2 ? 'two' : 'one'}">${group.map(event => `${card(event)}${event.id === state.open ? `<div class="signal-panel" id="market-signal-detail" role="region" aria-label="Подробности события">${panel(event)}</div>` : ''}`).join('')}</div>`;
    }).join('');
  }

  function filters() {
    const years = [...new Set(registry.events.map(event => event.publishedAt.slice(0, 4)))].sort().reverse();
    return `<div class="archive-filters"><label>Год публикации<select data-filter="year" aria-label="Год публикации"><option value="all">Все годы</option>${years.map(year => `<option value="${year}"${state.year === year ? ' selected' : ''}>${year}</option>`).join('')}</select></label><label>Месяц публикации<select data-filter="month" aria-label="Месяц публикации"><option value="all">Все месяцы</option>${months.map((month, i) => { const value = String(i + 1).padStart(2, '0'); return `<option value="${value}"${state.month === value ? ' selected' : ''}>${month}</option>`; }).join('')}</select></label><label>Тип события<select data-filter="type" aria-label="Тип события">${[['all', 'Все события'], ['regulation', 'Регуляторика'], ['competitor', 'Конкуренты']].map(([id, label]) => `<option value="${id}"${state.type === id ? ' selected' : ''}>${label}</option>`).join('')}</select></label><button type="button" class="reset-filters" data-reset-filters>Сбросить</button></div>`;
  }

  function render() {
    const events = selectedEvents();
    const heading = state.archive ? 'h1' : 'h2';
    if (!state.archive && !events.length) { root.innerHTML = ''; return; }
    root.innerHTML = `<section class="market-section signals-section"><p class="eyebrow">СИГНАЛЫ РЫНКА</p><div class="signals-title-row"><${heading}>${state.archive ? 'Все события' : 'Что меняется в регуляторике и у конкурентов'}</${heading}><a class="signals-archive-link" href="${state.archive ? '#market' : '#market-signals'}">${state.archive ? '← К текущей подборке' : `Все события · ${registry.events.length} →`}</a></div>${state.archive ? `<p class="signals-intro">История публикаций о рынке КЭП, МЧД и действиях конкурентов. Важные события могут оставаться в текущей подборке независимо от месяца публикации.</p>${filters()}<p class="archive-count" aria-live="polite">Найдено событий: ${events.length}</p>` : ''}${events.length ? rows(events) : '<p class="archive-empty" role="status">В выбранном периоде событий нет.</p>'}</section>`;
  }

  function restoreFocus(selector) { root.querySelector?.(selector)?.focus(); }

  function click(event) {
    const button = event.target.closest('[data-open-event]');
    if (button) {
      state.open = state.open === button.dataset.openEvent ? null : button.dataset.openEvent;
      render();
      restoreFocus(`[data-open-event="${button.dataset.openEvent}"]`);
    } else if (event.target.closest('[data-reset-filters]')) {
      Object.assign(state, { year: 'all', month: 'all', type: 'all', open: null });
      render();
      restoreFocus('[data-reset-filters]');
    }
  }

  function change(event) {
    const key = event.target.dataset.filter;
    if (!event.target.matches('[data-filter]') || !['year', 'month', 'type'].includes(key)) return;
    state[key] = event.target.value;
    state.open = null;
    render();
    restoreFocus(`[data-filter="${key}"]`);
  }

  return {
    mount(element, { archive = false } = {}) {
      root = element;
      state.archive = archive;
      state.open = null;
      if (!boundRoots.has(root)) {
        root.addEventListener('click', click);
        root.addEventListener('change', change);
        boundRoots.add(root);
      }
      render();
    }
  };
}
