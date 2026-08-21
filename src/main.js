import { market } from './data/market.js';
import { competitors, competitorList } from './data/competitors.js';

const app = document.querySelector('#app');
const esc = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[char]);
const linkTo = (item, label = item.name) => item.href ? `<a href="${esc(item.href)}">${esc(label)}</a>` : esc(label);

function competitorMenu() {
  return `<details class="nav-menu"><summary>Конкуренты</summary><div>${competitorList.map((item) => `<a href="#competitor/${item.slug}">${esc(item.shortName)}</a>`).join('')}</div></details>`;
}

function layout(content, current) {
  app.innerHTML = `
    <header class="topbar">
      <a class="logo" href="#market">РАДАР <span>РЫНКА УЦ</span></a>
      <nav><a class="${current === 'market' ? 'active' : ''}" href="#market">Рынок</a>${competitorMenu()}</nav>
    </header>
    <main>${content}</main>
    <footer>MVP · срез 1П 2026 · факты, расчёты и аналитические выводы разделены</footer>`;
}

const section = (eyebrow, title, body, className = '') => `<section class="${className}"><p class="eyebrow">${esc(eyebrow)}</p><h2>${esc(title)}</h2>${body}</section>`;

const kpis = (items = []) => `<div class="kpi-grid">${items.map((item) => `<article class="kpi"><p>${esc(item.label)}</p><strong>${esc(item.value)}</strong>${item.note ? `<small>${esc(item.note)}</small>` : ''}</article>`).join('')}</div>`;

function conclusions(items = [], label = 'Вывод Radar') {
  if (!items.length) return '';
  return `<div class="conclusion-grid">${items.map((item, index) => `<article class="conclusion"><span>${String(index + 1).padStart(2, '0')}</span><p class="conclusion-label">${esc(label)}</p><h3>${esc(item.title)}</h3><p><b>Основание.</b> ${esc(item.fact)}</p><p><b>Значение.</b> ${esc(item.implication ?? item.meaning)}</p></article>`).join('')}</div>`;
}

function renderMarketOld() {
  const competitorCards = competitorList.map((item) => {
    const lead = item.conclusions?.[0];
    return `<a class="competitor-card" href="#competitor/${item.slug}"><span>Профиль конкурента</span><h3>${esc(item.shortName)}</h3><p>${esc(lead?.title ?? item.positioning.title)}</p><b>Открыть профиль →</b></a>`;
  }).join('');

  layout(`
    <section class="hero market-hero">
      <p class="eyebrow">Рынок квалифицированной электронной подписи · ${market.period}</p>
      <h1>Радар рынка УЦ</h1>
      <p class="lead">${esc(market.hero.fact)}</p>
      <div class="callout"><b>Что важно.</b> ${esc(market.hero.interpretation)}</div>
    </section>
    ${section('Ключевые показатели', 'Рынок в одном срезе', kpis(market.kpis))}
    ${section('Выводы для команды', 'Что означает текущий срез', conclusions(market.conclusions, 'Рынок'))}
    ${section('Структура рынка', 'Государственный и коммерческий сегменты', `<div class="contours">${market.contours.map((item) => `<article class="contour"><div><h3>${esc(item.label)}</h3><strong>${item.value.toLocaleString('ru-RU')} млн</strong><p>${esc(item.note)}</p></div><div class="bar"><i style="width:${item.share}%"></i></div><b>${String(item.share).replace('.', ',')}%</b></article>`).join('')}</div>`)}
    ${section('Карта игроков', 'Крупнейшие УЦ по выпуску КЭП', `<div class="table-wrap"><table><thead><tr><th>№</th><th>УЦ</th><th>Выпуск</th><th>Доля raw</th><th>г/г</th></tr></thead><tbody>${market.players.map((item) => `<tr><td>${item.rank}</td><td>${linkTo(item)}</td><td>${esc(item.issued)}</td><td>${esc(item.share)}</td><td class="${item.yoy.startsWith('+') ? 'positive' : ''}">${esc(item.yoy)}</td></tr>`).join('')}</tbody></table></div>`)}
    ${section('Конкуренты MVP', 'Шесть профилей для сравнения', `<div class="competitor-grid">${competitorCards}</div>`)}
    ${renderMarketMchd()}
    ${section('Что изменилось', 'Сигналы рынка', `<div class="signal-grid">${market.signals.map((signal, index) => `<article class="signal"><span>${String(index + 1).padStart(2, '0')}</span><p><b>Факт.</b> ${esc(signal.fact)}</p><p><b>Значение.</b> ${esc(signal.meaning)}</p></article>`).join('')}</div>`)}
    ${methodology()}`, 'market');
}

function mchdTable(items, title) {
  return `<article class="mchd-table"><h3>${esc(title)}</h3><table><tbody>${items.map((item, index) => `<tr><td><span>${index + 1}</span>${linkTo(item)}</td><td>${esc(item.value)}</td></tr>`).join('')}</tbody></table></article>`;
}

function renderMarketMchd() {
  return section('МЧД', 'Активность в реестре ФНС', `
    <p class="section-note">Срез: ${esc(market.mchd.asOf)}. ${esc(market.mchd.definition)}</p>
    <div class="mchd-summary"><p>Дополнительно через портал ФНС загружено</p><strong>${esc(market.mchd.portalFns)}</strong><span>МЧД</span></div>
    <div class="mchd-columns">${mchdTable(market.mchd.transferred, 'Передано на хранение')}${mchdTable(market.mchd.requested, 'Запрошено из реестра')}</div>`);
}

const dataTag = (value) => `<span class="data-tag">${esc(value)}</span>`;
const million = (value) => `${String(value).replace('.', ',')} млн`;

function renderMarket() {
  const [nonCore, otherCommercial, group] = market.hero.chart.segments;
  const secondStop = nonCore.share + otherCommercial.share;
  const heroChart = `<div class="market-ring" role="img" aria-label="Вне монетизируемого ядра — ${esc(nonCore.value)} всего рынка. Монетизируемое ядро — ${esc(market.hero.chart.coreShare)}: остальные коммерческие УЦ — ${esc(otherCommercial.value)}, Контур / Сертум — ${esc(group.value)} всего рынка и ${esc(market.hero.chart.groupCoreShare)}"><div class="market-ring__outer" style="--non-core-stop:${nonCore.share}%;--commercial-stop:${secondStop}%"><div class="market-ring__center"><b>${esc(market.hero.chart.totalLabel)}</b><span>весь рынок УЦ</span></div></div></div><div class="market-ring-legend"><p><i class="${esc(nonCore.color)}"></i><span>${esc(nonCore.label)}</span><b>${esc(nonCore.value)}</b></p><div class="ring-core"><header><span>${esc(market.hero.chart.coreLabel)}</span><b>${esc(market.hero.chart.coreShare)}</b></header><div><p><i class="${esc(otherCommercial.color)}"></i><span>${esc(otherCommercial.label)}</span><b>${esc(otherCommercial.value)}</b></p><p class="ring-group-row"><i class="${esc(group.color)}"></i><span><strong>${esc(group.label)}</strong><small>${esc(market.hero.chart.groupCoreShare)}</small></span><b>${esc(group.value)}</b></p></div></div></div>`;
  const position = `<div class="group-cards">${market.groupPosition.cards.map((card) => `<article class="group-card"><p class="card-kicker">Аналитическая группа</p><h3>${esc(card.title)}</h3><dl>${card.rows.map((row) => `<div><dt>${esc(row.label)} ${dataTag(row.tag)}</dt><dd>${esc(row.value)}</dd></div>`).join('')}</dl><p>${esc(card.share)}</p><p class="group-conclusion"><b>Вывод.</b> ${esc(card.conclusion)}</p></article>`).join('')}</div>`;
  const total = (period) => market.structure.segments.reduce((sum, item) => sum + item[period], 0);
  const stacked = (period, label) => `<article class="stacked-column"><p>${esc(label)}</p><div class="stacked-bar">${market.structure.segments.map((item) => `<i class="${esc(item.color)}" style="width:${item[period] / total(period) * 100}%"></i>`).join('')}</div><strong>${million(market.structure.totals[period])}</strong></article>`;
  const structure = `<p class="section-note">${esc(market.structure.subtitle)}</p><div class="table-wrap"><table class="structure-table"><thead><tr><th>Сегмент</th><th>1П 2025</th><th>1П 2026</th><th>Изменение</th></tr></thead><tbody>${market.structure.segments.map((item) => `<tr><td><span class="legend ${esc(item.color)}"></span>${esc(item.name)}</td><td>${million(item.previous)}</td><td>${million(item.current)}</td><td class="positive">${esc(item.delta)}</td></tr>`).join('')}</tbody><tfoot><tr><th>Всего</th><th>${million(market.structure.totals.previous)}</th><th>${million(market.structure.totals.current)}</th><th class="positive">${esc(market.structure.totals.delta)}</th></tr></tfoot></table></div><div class="stacked-chart">${stacked('previous', '1П 2025')}${stacked('current', '1П 2026')}<p class="driver-note"><b>Расчёт.</b> ${esc(market.structure.driver)}</p></div>`;
  const demo = `<p class="section-note">${esc(market.demographics.intro)}</p><div class="demographics">${market.demographics.indicators.map((item) => `<article><p class="card-kicker">Потенциальная база спроса</p><h3>${esc(item.name)}</h3><p class="demographic-values"><span>${esc(item.start)}</span><span>${esc(item.previous)}</span><strong>${esc(item.current)}</strong></p><p class="trend-change">${esc(item.change)}</p><small>${esc(item.note)}</small></article>`).join('')}</div><div class="callout muted-callout"><b>Вывод.</b> ${esc(market.demographics.conclusion)}</div>`;
  const max = market.mchd.transferred[0].value;
  const mchd = `<p class="section-note">Срез: ${esc(market.mchd.asOf)}. ${esc(market.mchd.subtitle)}</p><div class="mchd-group"><article><p>Контур/Сертум: передано на хранение</p><strong>${esc(market.mchd.group.transferred)}</strong><small>МЧД</small></article><article><p>Контур/Сертум: запрошено из реестра</p><strong>${esc(market.mchd.group.requested)}</strong><small>МЧД</small></article><p>${esc(market.mchd.group.note)}</p></div><div class="mchd-bars">${market.mchd.transferred.map((item, index) => `<div class="mchd-row"><span>${index + 1}</span><p>${linkTo(item)}</p><div><i style="width:${item.value / max * 100}%"></i></div><b>${item.value.toLocaleString('ru-RU')}</b></div>`).join('')}</div><p class="mchd-footnote">Через портал ФНС отдельно загружено ${esc(market.mchd.portalFns)} МЧД; это значение не суммируется с рейтингом узлов.</p>`;
  const events = `<div class="event-grid">${market.events.map((item) => `<article><p class="event-status">${esc(item.status)}</p><time>${esc(item.date)}</time><p><b>Факт.</b> ${esc(item.fact)}</p><p><b>Влияние.</b> ${esc(item.impact)}</p></article>`).join('')}</div>`;
  const methodology = `<details class="methodology-details"><summary>Показать определения, ограничения и источники</summary><div><h3>Определения и ограничения</h3><ul>${market.methodology.definitions.map((item) => `<li>${esc(item)}</li>`).join('')}</ul><h3>Источники</h3><ul class="sources">${market.methodology.sources.map((item) => `<li><a href="${esc(item.href)}"${item.href.startsWith('http') ? ' target="_blank" rel="noreferrer"' : ''}>${esc(item.label)}</a></li>`).join('')}</ul></div></details>`;
  layout(`<section class="hero market-hero"><div class="market-hero-copy"><p class="eyebrow">${esc(market.hero.periodLabel)}</p><h1>${esc(market.hero.title)}</h1><p class="lead">${esc(market.hero.text)}</p><div class="hero-conclusion"><b>Вывод.</b> ${esc(market.hero.conclusion)}</div></div><div class="market-hero-visual">${heroChart}</div></section>
    ${section('Ключевые показатели', 'Рынок в одном срезе', `${kpis(market.kpis)}<p class="section-note">Концентрация рынка остаётся высокой: первая десятка УЦ выпустила 91,5% всех сертификатов.</p>`)}
    ${section('Позиция группы', market.groupPosition.title, position)}
    ${section('Структура рынка', 'Структура рынка КЭП', structure)}
    ${section('Игроки и драйверы', 'Кто формирует изменение рынка', `<div class="table-wrap"><table><thead><tr><th>№</th><th>УЦ</th><th>Выпуск, 1П 2026</th><th>Изменение</th><th>Комментарий</th></tr></thead><tbody>${market.players.map((item) => `<tr><td>${item.rank}</td><td>${linkTo(item)}</td><td>${esc(item.issued)}</td><td class="${item.change.startsWith('+') ? 'positive' : ''}">${esc(item.change)}</td><td>${esc(item.note)}</td></tr>`).join('')}</tbody></table></div><p class="section-note"><b>Вывод.</b> ИИТ / Госключ обеспечил около 71% общего прироста; рост рынка неравномерен между сегментами.</p>`)}
    ${section('Демография спроса', 'Демография потенциального спроса', demo)}
    ${section('МЧД', 'МЧД: активность узлов', mchd)}
    ${section('Регуляторные события', 'Что влияет на рынок и клиентский путь', events)}
    ${section('Выводы для команды', 'Что учитывать в работе с рынком', conclusions(market.conclusions, 'Вывод'))}
    ${section('Методика и источники', 'Как читать показатели', methodology)}`, 'market');
}

function renderPositioning(competitor) {
  const data = competitor.positioning;
  return section('Позиционирование', data.title, `
    <p class="section-note lead-small">${esc(data.summary)}</p>
    <div class="callout"><b>Ценностное предложение.</b> ${esc(data.value)}</div>
    <div class="three-column">
      <article><h3>Целевые сегменты</h3><ul>${data.segments.map((item) => `<li>${esc(item)}</li>`).join('')}</ul></article>
      <article><h3>Заявленные преимущества</h3><ul>${data.advantages.map((item) => `<li>${esc(item)}</li>`).join('')}</ul></article>
      <article><h3>Доказательства масштаба</h3><ul>${data.proofs.map((item) => `<li>${esc(item)}</li>`).join('')}</ul></article>
    </div>`);
}

function renderOffers(competitor) {
  if (!competitor.offers?.length) return '';
  return section('Продукты и цены', `Предложения ${competitor.shortName}`, `
    <div class="offer-grid">${competitor.offers.map((offer) => `<article><p>${esc(offer.name)}</p><strong>${esc(offer.price)}</strong>${offer.note ? `<small>${esc(offer.note)}</small>` : ''}</article>`).join('')}</div>
    <div class="commercial-strip"><p>${esc(competitor.commercial.pricePolicy)}</p><p>${esc(competitor.commercial.promotion)}</p><p><b>Ограничение сравнения.</b> ${esc(competitor.commercial.caveat)}</p></div>`);
}

function renderSales(competitor) {
  const sales = competitor.sales;
  return section('Продажи и каналы', 'Как устроена покупка', `
    <div class="facts">
      <article><p>Самостоятельность покупки</p><strong>${esc(sales.purchase)}</strong></article>
      <article><p>Оплата</p><strong>${esc(sales.payment)}</strong></article>
      <article><p>Участие менеджера</p><strong>${esc(sales.manager)}</strong></article>
      <article><p>Очный этап</p><strong>${esc(sales.visit)}</strong></article>
      <article><p>Партнёрские продажи</p><strong>${esc(sales.partners)}</strong></article>
      <article><p>Продление</p><strong>${esc(sales.renewal)}</strong></article>
    </div>
    <div class="callout"><b>Итог по пути.</b> ${esc(sales.summary)}</div>`);
}

function renderJourney(competitor) {
  if (!competitor.journey?.length) return '';
  return section('Клиентский путь', 'От обращения до выпуска', `<ol class="journey">${competitor.journey.map((step) => `<li><span></span><p>${esc(step)}</p></li>`).join('')}</ol>`);
}

function renderProduct(competitor) {
  if (!competitor.product) return '';
  return section('Продукт', 'Возможности и ограничения', `<div class="three-column product-columns">
    <article><h3>Подтверждённые возможности</h3><ul>${competitor.product.capabilities.map((item) => `<li>${esc(item)}</li>`).join('')}</ul></article>
    <article><h3>Отличия</h3><ul>${competitor.product.differentiators.map((item) => `<li>${esc(item)}</li>`).join('')}</ul></article>
    <article class="limitations"><h3>Ограничения</h3><ul>${competitor.product.limitations.map((item) => `<li>${esc(item)}</li>`).join('')}</ul></article>
  </div>`);
}

function renderSupport(competitor) {
  if (!competitor.support) return '';
  const support = competitor.support;
  return section('Поддержка и сопровождение', 'Каналы, скорость и знания', `<div class="facts support-facts">
    <article><p>Каналы</p><strong>${esc(support.channels)}</strong></article>
    <article><p>Скорость ответа</p><strong>${esc(support.response)}</strong></article>
    <article><p>Автоматизация</p><strong>${esc(support.automation)}</strong></article>
    <article><p>Инструкции</p><strong>${esc(support.knowledge)}</strong></article>
  </div><div class="callout muted-callout"><b>Условие.</b> ${esc(support.limitation)}</div>`);
}

function renderReputation(competitor) {
  if (!competitor.reputation) return '';
  return section('Репутация', 'Клиентские оценки и повторяющиеся темы', `<div class="reputation"><article><p>Диапазон оценки</p><strong>${esc(competitor.reputation.rating)}</strong><small>${esc(competitor.reputation.note)}</small></article><article><p>${esc(competitor.reputation.topics)}</p></article></div>`);
}

function renderCompetitorMchd(competitor) {
  if (!competitor.mchd) return '';
  const cards = [
    competitor.mchd.transferred && { label: 'Передано на хранение', value: competitor.mchd.transferred },
    competitor.mchd.requested && { label: 'Запрошено из реестра', value: competitor.mchd.requested }
  ].filter(Boolean);
  return section('МЧД', 'Активность в реестре ФНС', `<p class="section-note">Срез: ${esc(competitor.mchd.asOf)}. Показатели отражают инфраструктурную активность, а не рыночную долю.</p>${kpis(cards)}`);
}

function renderCompetitor(competitor) {
  layout(`
    <section class="hero compact competitor-hero">
      <a class="back" href="#market">← К обзору рынка</a>
      <p class="eyebrow">Профиль конкурента · данные на ${esc(competitor.checkedAt)}</p>
      <h1>${esc(competitor.brandName)}</h1>
      <p class="lead">${esc(competitor.positioning.summary)}</p>
    </section>
    ${section('Выводы для команды', 'Конкурентный профиль в двух тезисах', conclusions(competitor.conclusions, competitor.shortName))}
    ${competitor.marketPosition?.length ? section('Рыночная позиция', 'Масштаб и положение', kpis(competitor.marketPosition)) : ''}
    ${section('Профиль', 'Компания и статус', `<div class="profile-grid">${competitor.profile.map((item) => `<article><p>${esc(item.label)}</p><strong>${item.href ? `<a href="${esc(item.href)}" target="_blank" rel="noreferrer">${esc(item.value)}</a>` : esc(item.value)}</strong></article>`).join('')}</div>`)}
    ${renderPositioning(competitor)}
    ${renderOffers(competitor)}
    ${renderSales(competitor)}
    ${renderJourney(competitor)}
    ${renderProduct(competitor)}
    ${renderSupport(competitor)}
    ${renderReputation(competitor)}
    ${renderCompetitorMchd(competitor)}
    ${methodology()}`, 'competitor');
}

function methodology() {
  return section('Методика', 'Как читать данные', `<ul class="methodology"><li>Выпуск КЭП не равен числу клиентов или выручке.</li><li>Клиентская база и выручка показаны только с указанием масштаба: УЦ, компания или экосистема.</li><li>Переданные МЧД — показатель инфраструктурной активности, а не размер рынка.</li><li>Витринные обещания и фактический опыт контрольной покупки разделены.</li></ul>`);
}

function render() {
  const route = location.hash.replace(/^#/, '') || 'market';
  const [, slug] = route.split('/');
  if (route.startsWith('competitor/') && competitors[slug]) return renderCompetitor(competitors[slug]);
  renderMarket();
}

window.addEventListener('hashchange', render);
document.addEventListener('click', (event) => {
  if (event.target.closest('.nav-menu a')) event.target.closest('.nav-menu').removeAttribute('open');
});
render();
