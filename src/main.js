import { market } from './data/market.js';
import { competitors, competitorList } from './data/competitors.js';
import { kontur } from './data/kontur.js';
import { downloadXlsx } from './xlsx.js';

const app = document.querySelector('#app');
const esc = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[char]);
const linkTo = (item, label = item.name) => item.href ? `<a href="${esc(item.href)}">${esc(label)}</a>` : esc(label);
let activeRankingMode = 'all';

// The Market navigation is the public entry point for competitor profiles.
// Keep incomplete legacy profiles out of every Market navigation surface until
// they are migrated to the current page contract.
const publishedCompetitors = () => competitorList.filter((item) => (
  item.showInMenu !== false && item.marketComparison && item.hero
));

function competitorMenu() {
  const menuItems = publishedCompetitors();
  return `<details class="nav-menu"><summary>Конкуренты</summary><div>${menuItems.map((item) => `<a href="#competitor/${item.slug}">${esc(item.shortName)}</a>`).join('')}</div></details>`;
}

function layout(content, current) {
  app.innerHTML = `
    <header class="topbar">
      <a class="logo" href="#market">РАДАР <span>РЫНКА УЦ</span></a>
      <nav><a class="${current === 'market' ? 'active' : ''}" href="#market">Рынок</a><a class="${current === 'kontur' ? 'active' : ''}" href="#kontur">Контур</a>${competitorMenu()}</nav>
    </header>
    <main>${content}</main>
    <footer>${current === 'market' ? 'Данные за январь–июнь 2026 · методика, ограничения и источники доступны для проверки' : 'MVP · срез 1П 2026 · факты, расчёты и аналитические выводы разделены'}</footer>`;
}

const section = (eyebrow, title, body, className = '') => `<section class="${className}"><p class="eyebrow">${esc(eyebrow)}</p><h2>${esc(title)}</h2>${body}</section>`;

const kpis = (items = []) => `<div class="kpi-grid">${items.map((item) => `<article class="kpi"><p>${esc(item.label)}</p><strong>${esc(item.value)}</strong>${item.note ? `<small>${esc(item.note)}</small>` : ''}</article>`).join('')}</div>`;

function conclusions(items = [], label = 'Вывод Radar') {
  if (!items.length) return '';
  return `<div class="conclusion-grid">${items.map((item, index) => `<article class="conclusion"><span>${String(index + 1).padStart(2, '0')}</span><p class="conclusion-label">${esc(label)}</p><h3>${esc(item.title)}</h3><p><b>Основание.</b> ${esc(item.fact)}</p><p><b>Значение.</b> ${esc(item.implication ?? item.meaning)}</p></article>`).join('')}</div>`;
}

function renderMarketOld() {
  const competitorCards = publishedCompetitors().map((item) => {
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

const info = (text, label = 'Пояснение') => `<span class="info-tip" tabindex="0" aria-label="${esc(label)}"><span>i</span><span role="tooltip">${esc(text)}</span></span>`;
const externalLink = (source) => `<a href="${esc(source.href)}"${source.href.startsWith('http') ? ' target="_blank" rel="noreferrer"' : ''}>${esc(source.label ?? source.name)}</a>`;
const infoWithEmbeddedSource = (item, label) => {
  const embedded = item.infoEmbedded ?? item;
  return `<span class="info-tip" tabindex="0" aria-label="${esc(label)}"><span>i</span><span role="tooltip">${esc(embedded.before)}<a href="${esc(embedded.source.href)}" target="_blank" rel="noreferrer">${esc(embedded.linkText)} <span class="source-arrow">↗</span></a>${esc(embedded.after ?? '')}${(embedded.extraSources ?? []).map((source) => ` <a href="${esc(source.href)}" target="_blank" rel="noreferrer">${esc(source.text)} <span class="source-arrow">↗</span></a>${esc(source.after ?? '')}`).join('')}</span></span>`;
};
const infoWithSource = (text, source, label = 'Пояснение') => `<span class="info-tip" tabindex="0" aria-label="${esc(label)}"><span>i</span><span role="tooltip">${esc(text)} ${externalLink(source)}</span></span>`;
const inlineInfo = (content, tooltip, className = '') => tooltip ? `<span class="info-inline${className ? ` ${className}` : ''}"><span>${content}</span>${tooltip}</span>` : content;
const textWithInfo = (text, tooltip, className = '') => {
  if (!tooltip) return esc(text);
  const words = String(text).trim().split(/\s+/);
  const lastWord = words.pop();
  return `${words.length ? `${esc(words.join(' '))} ` : ''}${inlineInfo(esc(lastWord), tooltip, className)}`;
};

function formatVolumeChange(value) {
  if (!Number.isFinite(value)) return '—';
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  const absolute = Math.abs(value);
  if (absolute >= 1) return `${sign}${absolute.toFixed(3).replace('.', ',')} млн`;
  return `${sign}${Math.round(absolute * 1000).toLocaleString('ru-RU')} тыс.`;
}

function formatGrowth(current, previous) {
  if (!Number.isFinite(current) || !Number.isFinite(previous) || previous === 0) return '—';
  const value = (current / previous - 1) * 100;
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  return `${sign}${Math.abs(value).toFixed(1).replace('.', ',')}%`;
}

function getRankingRows(mode = 'all') {
  const slice = market.ranking.slices[mode];
  const items = market.ranking.players.filter((item) => {
    if (mode === 'all') return true;
    if (mode === 'commercial') return item.type === 'commercial';
    return item.type === 'state' || item.type === 'iit';
  });
  const otherTooltip = 'Состав группы «Другие УЦ» между периодами изменился. В январе–июне 2025 в нее входил АТЛАС-КАРТ с выпуском 505 тыс. сертификатов. К январю–июню 2026 его аккредитация завершилась, а тахографический поток был перенесен в Модум, который теперь показан отдельной строкой. Поэтому динамика «Других УЦ» отражает не только изменение выпуска, но и изменение состава группы.';
  const rows = items.map((item, index) => {
    const change = Number.isFinite(item.previous) ? item.volume - item.previous : null;
    return {
      rank: index + 1,
      name: item.name,
      volume: item.volume,
      display: item.display,
      share: item.volume / slice.volume,
      growth: item.growth,
      growthValue: Number.isFinite(item.previous) ? item.volume / item.previous - 1 : null,
      change,
      item
    };
  });
  if (slice.other) {
    const { other } = slice;
    rows.push({
      rank: other.rank,
      name: 'Другие УЦ',
      volume: other.volume,
      display: other.display,
      share: other.volume / slice.volume,
      growth: formatGrowth(other.volume, other.previous),
      growthValue: other.volume / other.previous - 1,
      change: other.volume - other.previous,
      other: true,
      tooltip: otherTooltip
    });
  }
  rows.push({
    rank: '',
    name: 'Итого',
    volume: slice.volume,
    display: `${slice.volume.toFixed(3).replace('.', ',')} млн`,
    share: 1,
    growth: formatGrowth(slice.volume, slice.previous),
    growthValue: slice.volume / slice.previous - 1,
    change: slice.volume - slice.previous,
    total: true
  });
  return { slice, rows };
}

function rankingDynamics(row) {
  if (!Number.isFinite(row.growthValue)) {
    return '<td class="ranking-dynamics"><span class="ranking-dynamics-grid"><span class="ranking-dynamics-percent">—</span><small class="ranking-dynamics-change">—</small></span></td>';
  }
  const isPositive = row.growth.startsWith('+');
  const isNegative = row.growth.startsWith('−');
  return `<td class="ranking-dynamics${isPositive ? ' positive' : isNegative ? ' negative' : ''}"><span class="ranking-dynamics-grid"><span class="ranking-dynamics-percent">${esc(row.growth)}</span><small class="ranking-dynamics-change">${esc(formatVolumeChange(row.change))}</small></span></td>`;
}

function renderRankingRows(mode = 'all') {
  const { rows } = getRankingRows(mode);
  const formatShare = (value, total) => total ? '100%' : `${(value * 100).toFixed(1).replace('.', ',')}%`;
  return rows.map((row) => {
    const itemName = row.item && mode === 'state' && row.item.type === 'iit'
      ? textWithInfo(row.name, info(row.item.stateInfo, 'Почему ИИТ в этом срезе'))
      : row.item ? linkTo(row.item) : row.tooltip ? textWithInfo(row.name, info(row.tooltip, 'Другие УЦ')) : esc(row.name);
    const volume = row.item
      ? textWithInfo(row.display, row.item.breakdown ? info(row.item.breakdown, 'Состав объема') : '')
      : esc(row.display);
    const classes = [row.item?.accent ? 'is-kontur' : '', row.other ? 'ranking-other' : '', row.total ? 'ranking-total' : ''].filter(Boolean).join(' ');
    return `<tr class="${classes}"><td>${esc(row.rank)}</td><td>${itemName}</td><td>${volume}</td><td>${formatShare(row.share, row.total)}</td>${rankingDynamics(row)}</tr>`;
  }).join('');
}

function renderRankingAnalysis(mode = activeRankingMode) {
  return renderRadarAnalysis(market.ranking.analysis?.[mode]);
}

function renderMchdRankingRow(item, index, maxValue, totalValue) {
  const volume = esc(item.value.toLocaleString('ru-RU'));
  const volumeMarkup = item.breakdown
    ? inlineInfo(volume, info(item.breakdown, 'Состав агрегированного показателя'))
    : volume;
  return `<div class="mchd-row ${item.accent ? 'is-kontur' : ''}"><span>${index + 1}</span><p>${linkTo(item, item.shortName)}</p><div><i style="width:${item.value / maxValue * 100}%"></i></div><b>${volumeMarkup}</b><strong class="mchd-share">${String((item.value / totalValue * 100).toFixed(1)).replace('.', ',')}%</strong></div>`;
}

function downloadRanking(mode = activeRankingMode) {
  const sliceLabels = { all: 'Все', commercial: 'Коммерческие', state: 'Государственные' };
  const { rows } = getRankingRows(mode);
  downloadXlsx({
    filename: `Рейтинг_УЦ_${sliceLabels[mode]}_Янв-июнь_2026.xlsx`,
    sheetName: 'Рейтинг УЦ',
    columns: [
      { key: 'rank', label: '№', type: 'number', width: 7 },
      { key: 'name', label: 'Игрок', type: 'text', width: 34 },
      { key: 'volume', label: 'Объем', type: 'number', width: 18 },
      { key: 'share', label: 'Доля', type: 'percent', width: 14 },
      { key: 'growth', label: 'Динамика, %', type: 'signedPercent', width: 17 },
      { key: 'change', label: 'Изменение объема', type: 'signedNumber', width: 23 }
    ],
    rows: rows.map((row) => ({
      rank: row.rank,
      name: row.name,
      volume: Math.round(row.volume * 1_000_000),
      share: row.share,
      growth: row.growthValue ?? '—',
      change: Number.isFinite(row.change) ? Math.round(row.change * 1_000_000) : '—',
      total: row.total
    }))
  });
}

const hasText = (value) => Boolean(String(value ?? '').trim());

function marketSignalMetadata(item) {
  if (hasText(item?.date)) return [item.date, item.status].filter(hasText).join(' · ');
  return item?.metadata ?? item?.status ?? '';
}

function hasMarketSignal(item) {
  const hasStructuredMetadata = hasText(item?.date) && hasText(item?.status);
  const hasLegacyMetadata = !hasText(item?.date) && hasText(marketSignalMetadata(item));
  return !item?.placeholder
    && (hasStructuredMetadata || hasLegacyMetadata)
    && hasText(item.title)
    && hasText(item.description)
    && hasText(item.source?.label)
    && hasText(item.source?.href)
    && Array.isArray(item.details)
    && item.details.length > 0;
}

function signalDetails(index) {
  const item = market.signals[index];
  if (!hasMarketSignal(item)) return '';
  const firstIsIntro = item.details[0].endsWith(':');
  const content = firstIsIntro
    ? `<p>${esc(item.details[0])}</p><ul>${item.details.slice(1, -1).map((line) => `<li>${esc(line)}</li>`).join('')}</ul><p>${esc(item.details.at(-1))}</p>`
    : item.details.map((line) => `<p>${esc(line)}</p>`).join('');
  return `<div class="signal-panel-content"><div><h3>${esc(item.title)}</h3>${content}${item.sourceStatus ? `<p><b>Статус источника:</b> ${esc(item.sourceStatus)}</p>` : ''}</div><div class="signal-panel-sources"><p>Основной источник</p>${externalLink(item.source)}<p>Дополнительный источник</p>${externalLink(item.additionalSource)}</div></div>`;
}

function renderSignalCard(item, index, group) {
  if (!hasMarketSignal(item)) return '';
  return `<article class="signal-card" data-signal-card="${index}"><p class="signal-status">${esc(marketSignalMetadata(item))}</p><h3>${esc(item.title)}</h3><p>${esc(item.description)}</p><div class="signal-actions"><button class="inline-disclosure" type="button" data-signal-index="${index}" data-signal-group="${group}">Подробнее ↓</button>${externalLink(item.source)}</div></article>`;
}

function hasTeamConclusion(item) {
  const hasText = (value) => Boolean(String(value ?? '').trim());
  return !item?.placeholder && hasText(item.title) && hasText(item.fact) && hasText(item.implication ?? item.meaning);
}

function renderTeamConclusions(items = []) {
  const visibleItems = items.filter(hasTeamConclusion);
  if (!visibleItems.length) return '';
  return `<div class="team-conclusions">${visibleItems.map((item, index) => `<article class="team-card"><span>${String(index + 1).padStart(2, '0')}</span><h3>${esc(item.title)}</h3><p><b>Факт.</b> ${esc(item.fact)}</p><p><b>Значение.</b> ${esc(item.implication ?? item.meaning)}</p></article>`).join('')}</div>`;
}

function marketSignalRows(signals) {
  if (signals.length === 5) return [signals.slice(0, 3), signals.slice(3)];
  if (signals.length === 4) return [signals.slice(0, 2), signals.slice(2)];
  return signals.length ? [signals] : [];
}

function renderMarket() {
  activeRankingMode = 'all';
  const heroCards = market.hero.cards.map((card) => `<article class="hero-card ${esc(card.id)}"><div><h2>${textWithInfo(card.title, card.info ? info(card.info) : '')}</h2>${card.subtitle ? `<p class="hero-card-subtitle">${esc(card.subtitle)}</p>` : ''}</div><div class="hero-card-metrics"><p><strong>${esc(card.volume)}</strong> <span>${esc(card.unit)}</span></p><b>${esc(card.growth)}</b></div>${card.share ? `<p class="hero-card-share">${esc(card.share)}</p>` : ''}${card.shares ? `<ul>${card.shares.map((share) => `<li>${esc(share)}</li>`).join('')}</ul>` : ''}</article>`).join('');

  const structureBars = ['previous', 'current'].map((period) => `<article class="market-share-row"><div class="share-period"><b>${esc(market.period[period])}</b></div><div class="share-bar" aria-label="Структура рынка за ${esc(market.period[period])}">${market.structure.segments.map((segment) => `<div class="segment ${esc(segment.id)}" style="width:${segment[period].share}%"><span>${String(segment[period].share).replace('.', ',')}%</span></div>`).join('')}</div><div class="share-legend">${market.structure.segments.map((segment) => `<p><i class="${esc(segment.id)}"></i><span>${textWithInfo(segment.name, segment.info ? info(segment.info) : '')}</span><b>${esc(segment[period].volume)}${period === 'current' ? ` · ${esc(segment.growth)}` : ''}</b>${period === 'current' ? `<em>${esc(segment.change)}</em>` : ''}</p>`).join('')}</div></article>`).join('');

  const growthMax = Math.max(...market.konturPosition.growth.map((item) => item.value));
  const growth = `<div class="growth-chart">${market.konturPosition.growth.map((item) => `<div class="growth-row ${esc(item.id)}"><p>${esc(item.label)}</p><div><i style="width:${item.value / growthMax * 100}%"></i></div><b>${esc(item.display)}</b></div>`).join('')}</div>`;
  const shares = `<div class="share-cards">${market.konturPosition.shares.map((item) => `<article><p>${esc(item.title)}</p><strong>${esc(item.values)}</strong><span>${esc(item.delta)}</span></article>`).join('')}</div>`;

  const comparisonPeriod = 'Сравнение: Янв–июнь 2025 → Янв–июнь 2026';
  const ranking = `<p class="market-period ranking-period">${comparisonPeriod}</p><div class="ranking-head"><div class="ranking-tabs" role="group" aria-label="Срез рейтинга"><button class="active" type="button" data-ranking="all">Все</button><button type="button" data-ranking="commercial">Коммерческие</button><button type="button" data-ranking="state">Государственные</button></div><div class="ranking-actions"><div class="ranking-meta">${inlineInfo(`<b data-ranking-top10>${esc(market.ranking.slices.all.meta)}</b>`, info(market.ranking.info, 'Как читать рейтинг'))}</div><button class="ranking-download" type="button" data-ranking-download>Скачать XLSX ↓</button></div></div><div class="ranking-table"><table><thead><tr><th>№</th><th>Игрок</th><th>Объем</th><th>Доля</th><th>Динамика</th></tr></thead><tbody data-ranking-body>${renderRankingRows()}</tbody></table></div><div data-ranking-analysis>${renderRankingAnalysis('all')}</div>`;

  const mchdMax = market.mchd.transferred[0].value;
  const mchdTotal = market.mchd.transferred.reduce((sum, item) => sum + item.value, market.mchd.portalFnsValue);
  const mchd = `<p class="market-period">Срез на июнь 2026</p><p class="section-note">${esc(market.mchd.intro)}</p><div class="mchd-summary-v2"><article><p>Контур: передано на хранение</p><strong>${esc(market.mchd.konturTransferred)} МЧД</strong><small>Суммарно по узлам СКБ Контур и Сертум-Про.</small></article><article><p>Запрошено из реестра</p><strong>${esc(market.mchd.konturRequested)} МЧД</strong></article></div><div class="mchd-bars"><div class="mchd-row mchd-header"><span></span><p>Узел</p><div></div><b>Передано</b><strong>Доля*</strong></div>${market.mchd.transferred.map((item, index) => renderMchdRankingRow(item, index, mchdMax, mchdTotal)).join('')}</div>${renderRadarAnalysis(market.mchd.conclusion)}<p class="mchd-footnote">* Доля рассчитана от общего объема ${mchdTotal.toLocaleString('ru-RU')} МЧД: сумма объемов узлов, вошедших в рейтинг, и ${esc(market.mchd.portalFns)} МЧД, отдельно загруженных через портал ФНС.</p>`;

  const visibleSignals = market.signals
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => hasMarketSignal(item));
  const signals = marketSignalRows(visibleSignals).map((row, rowIndex) => {
    const rowClass = row.length === 3 ? 'signal-row-three' : row.length === 2 ? 'signal-row-two' : 'signal-row-one';
    const group = `market-${rowIndex}`;
    return `<div class="signal-row ${rowClass} market-signal-row">${row.map(({ item, index }) => renderSignalCard(item, index, group)).join('')}</div><div class="signal-panel" data-signal-panel="${group}" hidden></div>`;
  }).join('');

  const teamConclusions = renderTeamConclusions(market.conclusions);

  const demographics = `<details class="fold-section"><summary><span><span class="eyebrow">ДЕМОГРАФИЯ ПОТЕНЦИАЛЬНОГО СПРОСА</span><strong>Как меняется потенциальная клиентская база</strong></span><i>Открыть ↓</i></summary><div class="fold-content"><p class="section-note">${esc(market.demographics.intro)}</p><div class="demographics-v2">${market.demographics.indicators.map((item) => `<article><h3>${esc(item.name)}</h3><strong>${esc(item.current)}</strong><span class="trend-change ${item.change.startsWith('+') ? 'positive' : 'negative'}">${esc(item.change)} за весь период</span><ol>${item.points.map((point) => `<li><time>${esc(point.date)}</time><b>${esc(point.value)}</b></li>`).join('')}</ol><p>${externalLink(item.source)}</p></article>`).join('')}</div>${renderRadarAnalysis(market.demographics.conclusion)}<p class="method-note">${esc(market.demographics.caveat)}</p></div></details>`;

  const methodology = renderCompactMethodology(market.methodology);

  layout(`<section class="hero market-hero-v2"><div class="market-hero-copy"><p class="eyebrow">${esc(market.hero.eyebrow)}</p><h1>${esc(market.hero.title)}</h1><p class="lead">${esc(market.hero.text)}</p><div class="hero-conclusion"><b>${esc(market.hero.conclusion)}</b></div></div><div class="hero-cascade">${heroCards}</div></section>
    ${section('СТРУКТУРА РЫНКА', 'Какие сегменты обеспечили рост рынка', `<div class="structure-visual">${structureBars}</div>${renderRadarAnalysis(market.structure.conclusion)}`, 'market-section')}
    ${section('КОНТУР НА РЫНКЕ', 'Динамика выпуска и доли', `<p class="market-period">${comparisonPeriod}</p>${growth}${shares}${renderRadarAnalysis(market.konturPosition.conclusion)}`, 'market-section')}
    ${section('ИГРОКИ РЫНКА', 'Как меняется рынок', ranking, 'market-section ranking-section')}
    ${section('МЧД', 'Где сосредоточена активность инфраструктуры МЧД', mchd, 'market-section')}
    <section class="market-section signals-section"><div class="section-heading"><div><p class="eyebrow">СИГНАЛЫ РЫНКА</p><h2>Что меняется в регуляторике и у конкурентов</h2></div><p>Актуально на ${esc(market.period.updatedAt)}</p></div>${signals}</section>
    ${teamConclusions ? section('ВЫВОДЫ ДЛЯ КОМАНДЫ', 'Что учитывать в работе с рынком', teamConclusions, 'market-section') : ''}
    <section class="collapsible-section">${demographics}</section>
    <section class="collapsible-section">${methodology}</section>`, 'market');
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
  if (competitor.productsV2) return renderProductsV2(competitor, 'competitor-zone competitor-zone-products');
  if (!competitor.offers?.length) return '';
  return section('Продукты и цены', `Предложения ${competitor.shortName}`, `
    <div class="offer-grid">${competitor.offers.map((offer) => `<article><p>${esc(offer.name)}</p><strong>${esc(offer.price)}</strong>${offer.note ? `<small>${esc(offer.note)}</small>` : ''}</article>`).join('')}</div>
    <div class="commercial-strip"><p>${esc(competitor.commercial.pricePolicy)}</p><p>${esc(competitor.commercial.promotion)}</p><p><b>Ограничение сравнения.</b> ${esc(competitor.commercial.caveat)}</p></div>`);
}

function renderTariffPanel(offer, key) {
  const rows = offer.tariffs.map((tariff) => `<tr><td>${esc(tariff.name)}</td><td>${esc(tariff.price)}</td><td>${esc((tariff.includes ?? []).join(' · '))}</td></tr>`).join('');
  return `<div class="product-detail-panel" data-product-panel="${key}" hidden>
    <div class="product-detail-head"><h4>${esc(offer.role ?? offer.title)}</h4></div>
    <div class="table-wrap product-tariff-table"><table><thead><tr><th>${esc(offer.detailLabel ?? 'Тариф')}</th><th>Цена</th><th>Состав и отличия</th></tr></thead><tbody>${rows}</tbody></table></div>
  </div>`;
}

function formatAddonCount(count) {
  const lastTwo = count % 100;
  const last = count % 10;
  const word = lastTwo >= 11 && lastTwo <= 14 ? 'позиций' : last === 1 ? 'позиция' : last >= 2 && last <= 4 ? 'позиции' : 'позиций';
  return `${count} ${word}`;
}

function renderProductsV2(competitor, className = '') {
  const data = competitor.productsV2;
  const baseOffers = data.baseOffers ?? [];
  const baseClass = `product-card-grid product-card-grid-${Math.min(baseOffers.length, 3)}`;
  const base = baseOffers.length ? `
    <h3 class="competitor-subheading product-subheading">${textWithInfo('Базовые КЭП', data.baseNoteEmbedded ? infoWithEmbeddedSource(data.baseNoteEmbedded, 'Применимость прейскуранта') : info(data.baseNote, 'Методика цены'))}</h3>
    <div class="${baseClass}">${baseOffers.map((offer, index) => {
      const key = `base-${index}`;
      const hasDetails = offer.tariffs?.length > 0;
      return `<article class="product-card" data-product-card="${key}"><h4>${esc(offer.role)}</h4><strong>${esc(offer.price)}</strong><div class="product-card-actions"><span>${esc(offer.meta ?? '')}</span>${hasDetails ? `<button class="secondary-action inline-disclosure" type="button" data-product-index="${key}">Подробнее ↓</button>` : ''}</div></article>`;
    }).join('')}</div>${baseOffers.map((offer, index) => offer.tariffs?.length ? renderTariffPanel(offer, `base-${index}`) : '').join('')}` : '';
  const other = data.otherOffers?.length ? `
    <h3 class="competitor-subheading product-subheading">Другие продукты и решения</h3>
    <div class="product-card-grid product-card-grid-${Math.min(data.otherOffers.length, 3)}">${data.otherOffers.map((offer, index) => {
      const key = `other-${index}`;
      const hasDetails = offer.tariffs?.length > 0;
      const [costLabel, ...costValue] = offer.price.split(':');
      return `<article class="product-card product-card-secondary" data-product-card="${key}"><h4>${esc(offer.title)}</h4><p class="product-cost"><span>${esc(`${costLabel}:`)}</span> <strong>${esc(costValue.join(':').trim())}</strong></p><p class="product-description">${esc(offer.description)}</p><div class="product-card-actions"><span>${esc(offer.meta ?? '')}</span>${hasDetails ? `<button class="secondary-action inline-disclosure" type="button" data-product-index="${key}">Подробнее ↓</button>` : ''}</div></article>`;
    }).join('')}</div>${data.otherOffers.map((offer, index) => offer.tariffs?.length ? renderTariffPanel(offer, `other-${index}`) : '').join('')}` : '';
  const addonsKey = `${competitor.slug}-addons`;
  const addonsSummary = data.addons?.length ? `${formatAddonCount(data.addons.length)}${data.addonsSummary ? ` · ${data.addonsSummary}` : ''}` : '';
  const addons = data.addons?.length ? `
    <div class="product-addons"><h3 class="competitor-subheading product-subheading">${textWithInfo(data.addonsTitle ?? 'Дополнения к КЭП', data.addonsInfo ? infoWithEmbeddedSource(data.addonsInfo, 'Условия стоимости носителей') : '')}</h3>
      <div class="product-addons-summary"><p>${esc(addonsSummary)}</p><button class="secondary-action inline-disclosure" type="button" data-product-addons-toggle="${esc(addonsKey)}">Подробнее ↓</button></div>
      <div class="table-wrap product-addon-table product-addon-panel" data-product-addons-panel="${esc(addonsKey)}" hidden><table><thead><tr><th>Позиция</th><th>Цена</th><th>Условие</th></tr></thead><tbody>${data.addons.map((item) => `<tr><td>${esc(item.title)}</td><td>${esc(item.price)}</td><td>${esc(item.condition)}</td></tr>`).join('')}</tbody></table>${data.addonsTableNote ? `<p class="product-addon-note">${esc(data.addonsTableNote)}</p>` : ''}</div>
    </div>` : '';
  const promotions = data.promotions?.length ? `
    <h3 class="competitor-subheading product-subheading">Акции и специальные предложения</h3>
    <div class="promo-grid promo-grid-${Math.min(data.promotions.length, 3)}">${data.promotions.map((promo) => `<article><span>${esc(promo.label)}</span><h4>${esc(promo.title)}</h4><strong>${esc(promo.value)}</strong><p>${esc(promo.description)}</p>${promo.note ? `<p class="promo-note">${esc(promo.note)}</p>` : ''}</article>`).join('')}</div>` : data.promotionsEmptyNote ? `
    <h3 class="competitor-subheading product-subheading">Акции и специальные предложения</h3>
    <div class="product-empty-state">${esc(data.promotionsEmptyNote)}</div>` : '';
  const analysis = renderRadarAnalysis(data.analysis);
  return section('ПРОДУКТЫ И ЦЕНЫ', 'Что продает и как упаковывает', `${base}${other}${addons}${promotions}${analysis}`, className);
}

function renderSales(competitor) {
  if (competitor.salesV2) return renderSalesV2(competitor);
  const sales = competitor.sales;
  if (!sales) return '';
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

function renderSalesV2(competitor) {
  const data = competitor.salesV2;
  const purchaseModel = data.purchaseModel ?? [];
  const purchaseRows = purchaseModel.length
    ? ['Первичный выпуск', 'Продление', 'Оплата'].map((label) => {
      const item = purchaseModel.find((entry) => entry.label === label);
      return item
        ? `<article><p>${esc(item.label)}</p>${item.value ? `<strong>${esc(item.value)}</strong>` : `<small>Не раскрыто в изученных открытых источниках.</small>`}${item.note ? `<small>${esc(item.note)}</small>` : ''}</article>`
        : `<article class="sales-empty-row"><p>${esc(label)}</p><small>Не раскрыто в изученных открытых источниках.</small></article>`;
    }).join('')
    : '<p class="sales-empty">В изученных открытых источниках порядок покупки не раскрыт.</p>';
  const channels = data.channels?.length
    ? `<div class="sales-channels"><p>Каналы продаж</p><strong>${esc(data.channels.join(' · '))}</strong></div>`
    : '<div class="sales-channels sales-empty"><p>Каналы продаж</p><span>В изученных открытых источниках каналы продаж не раскрыты.</span></div>';
  const partner = data.partnerModel
    ? `<article class="sales-partner"><p>${esc(data.partnerModel.label)}</p>${data.partnerModel.value ? `<strong>${esc(data.partnerModel.value)}</strong>` : '<small>Не раскрыто в изученных открытых источниках.</small>'}${data.partnerModel.note ? `<small>${esc(data.partnerModel.note)}</small>` : ''}</article>`
    : '<article class="sales-partner sales-empty-row"><p>Партнерская модель</p><small>Не раскрыта в изученных открытых источниках.</small></article>';
  return section('ПРОДАЖИ И КАНАЛЫ', 'Как устроены покупка и дистрибуция', `
    <div class="sales-module">
      <div class="sales-column"><h3 class="sales-column-heading">КАК ПОКУПАЮТ</h3><div class="sales-rows">${purchaseRows}</div></div>
      <div class="sales-column"><h3 class="sales-column-heading">КАК ПРОДАЮТ</h3>${channels}${partner}</div>
    </div>
    ${renderRadarAnalysis(data.analysis)}`);
}

function renderJourney(competitor) {
  if (competitor.journeyV2) return renderJourneyV2(competitor);
  if (!competitor.journey?.length) return '';
  return section('Клиентский путь', 'От обращения до выпуска', `<ol class="journey">${competitor.journey.map((step) => `<li><span></span><p>${esc(step)}</p></li>`).join('')}</ol>`);
}

function renderJourneyStage(stage, index) {
  const isUnchecked = stage.status !== 'checked';
  const hasDetails = !isUnchecked && stage.details?.length;
  return `<article class="journey-stage ${isUnchecked ? 'is-unchecked' : ''}" data-journey-card="${index}">
    <span>${String(index + 1).padStart(2, '0')}</span>
    <h3>${esc(stage.title)}</h3>
    <p>${esc(isUnchecked ? 'Не проверено' : stage.summary)}</p>
    ${stage.metric && !isUnchecked ? `<strong>${esc(stage.metric)}</strong>` : ''}
    ${hasDetails ? `<button class="secondary-action inline-disclosure" type="button" data-journey-index="${index}">Подробнее ↓</button>` : ''}
  </article>`;
}

function renderJourneyPanel(stage, index) {
  if (stage.status !== 'checked' || !stage.details?.length) return '';
  return `<div class="journey-detail-panel" data-journey-panel="${index}" hidden>
    <div class="journey-detail-content">
      <div><h4>${esc(stage.title)}</h4><ul>${stage.details.map((item) => `<li>${esc(item)}</li>`).join('')}</ul><p>Источник: контрольная покупка</p></div>
    </div>
  </div>`;
}

function renderJourneyV2(competitor, className = '') {
  const data = competitor.journeyV2;
  const researchContext = data.researchContext ?? {};
  const status = researchContext.status;
  const statusLabel = researchContext.statusLabel ?? status;
  const noResearch = status === 'Контрольная покупка не проводилась';
  const contextStatusClass = researchContext.statusTone ? `status-${researchContext.statusTone}` : status === 'Полный путь проверен' ? 'status-active' : status === 'Частичная проверка' ? 'status-conditional' : 'status-neutral';
  const contextParts = noResearch
    ? [researchContext.scenario, researchContext.period]
    : ['Контрольная покупка', researchContext.scenario, researchContext.period];
  const context = `<div class="journey-context"><p>${contextParts.filter(Boolean).map(esc).join(' · ')}</p><span class="${contextStatusClass}">${esc(statusLabel)}</span></div>`;
  const stagesList = data.journeyStages ?? [];
  const stages = !noResearch && stagesList.length ? `<div class="journey-stage-grid">${stagesList.map(renderJourneyStage).join('')}</div>` : '';
  const panels = noResearch ? '' : stagesList.map(renderJourneyPanel).join('');
  const observationCount = Math.max(1, Math.min(data.journeyObservations?.length ?? 0, 3));
  const observations = !noResearch && data.journeyObservations?.length ? `<h3 class="competitor-subheading journey-observations-heading">Особенности пути</h3><div class="journey-observations journey-observations-${observationCount}">${data.journeyObservations.map((item) => `<article><strong>${esc(item.title)}</strong><p>${esc(item.text)}</p></article>`).join('')}</div>` : '';
  const analysis = !noResearch ? renderRadarAnalysis(data.analysis) : '';
  return section('КЛИЕНТСКИЙ ПУТЬ', 'От обращения до выпуска', `${context}${stages}${panels}${observations}${analysis}`, className);
}

function renderProduct(competitor) {
  if (competitor.functionalityV2) return renderFunctionalityV2(competitor, 'competitor-zone competitor-zone-functionality');
  if (!competitor.product) return '';
  return section('Продукт', 'Возможности и ограничения', `<div class="three-column product-columns">
    <article><h3>Подтверждённые возможности</h3><ul>${competitor.product.capabilities.map((item) => `<li>${esc(item)}</li>`).join('')}</ul></article>
    <article><h3>Отличия</h3><ul>${competitor.product.differentiators.map((item) => `<li>${esc(item)}</li>`).join('')}</ul></article>
    <article class="limitations"><h3>Ограничения</h3><ul>${competitor.product.limitations.map((item) => `<li>${esc(item)}</li>`).join('')}</ul></article>
  </div>`);
}

const functionalityStatus = {
  available: 'Есть',
  conditional: 'Есть с условиями',
  unconfirmed: 'Не подтверждено'
};

function renderFunctionRow(item, fallbackTitle) {
  const title = item.title ?? fallbackTitle ?? item.value;
  const description = item.solutionName ? `<strong class="function-solution-name">${esc(item.solutionName)}</strong> — ${esc(item.description)}` : esc(item.description);
  const statusClass = item.status === 'available' ? 'status-active' : item.status === 'conditional' ? 'status-conditional' : 'status-neutral';
  return `<article class="function-row">
    <div><h4>${textWithInfo(title, item.tooltip ? info(item.tooltip, title) : '')}</h4><span class="function-status ${statusClass}">${esc(functionalityStatus[item.status] ?? item.status)}</span></div>
    ${item.value && item.value !== title && !item.solutionName ? `<strong>${esc(item.value)}</strong>` : ''}
    <p>${description}</p>
    ${item.note ? `<small>${esc(item.note)}</small>` : ''}
  </article>`;
}

function renderFunctionalityV2(competitor, className = '') {
  const data = competitor.functionalityV2;
  const userRows = [
    renderFunctionRow(data.user.personalAccount, 'Личный кабинет'),
    renderFunctionRow(data.user.remoteScenarios, 'Дистанционные сценарии'),
    renderFunctionRow(data.user.mobileSignature, 'Мобильная ЭП')
  ].join('');
  const orgRows = [
    renderFunctionRow(data.organization.certificateManagement, 'Массовый выпуск и управление сертификатами'),
    renderFunctionRow(data.organization.apiIntegrations, 'API и интеграции'),
    renderFunctionRow(data.organization.mchd, 'МЧД и полномочия')
  ].join('');
  const focus = data.focus ? `<div class="function-focus"><span>ФУНКЦИОНАЛЬНЫЙ ФОКУС</span><p>${esc(data.focus)}</p></div>` : '';
  const claimed = data.claimedVsChecked ? `<div class="analysis-note function-claimed"><span>ЗАЯВЛЕНО VS ПРОВЕРЕНО</span><b>${esc(data.claimedVsChecked)}</b></div>` : '';
  return section('ФУНКЦИОНАЛЬНОСТЬ', 'Что умеет продукт и корпоративный контур', `
    <div class="function-module">
      <div class="function-column"><h3>ДЛЯ ПОЛЬЗОВАТЕЛЯ</h3>${userRows}</div>
      <div class="function-column"><h3>ДЛЯ ОРГАНИЗАЦИЙ</h3>${orgRows}</div>
    </div>
    ${focus}${claimed}`, className);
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
  if (competitor.presenceV2) return renderPresenceV2(competitor, 'competitor-zone competitor-zone-presence');
  if (!competitor.reputation) return '';
  return section('Репутация', 'Клиентские оценки и повторяющиеся темы', `<div class="reputation"><article><p>Диапазон оценки</p><strong>${esc(competitor.reputation.rating)}</strong><small>${esc(competitor.reputation.note)}</small></article><article><p>${esc(competitor.reputation.topics)}</p></article></div>`);
}

function renderPresenceV2(competitor, className = '') {
  const data = competitor.presenceV2 ?? {};
  const reputation = data.reputation ?? {};
  const renderEvent = (item) => `<article class="presence-event"><div><time>${esc(item.date)}</time>${item.status ? `<span class="status-conditional">${esc(item.status)}</span>` : ''}</div><h4>${esc(item.title)}</h4><p>${esc(item.description)}</p>${item.source ? `<a class="presence-event-source" href="${esc(item.source.href)}" target="_blank" rel="noreferrer">${esc(item.source.label ?? 'Источник')} ↗</a>` : ''}</article>`;
  const renderExpert = (item) => `<article><strong>${esc(item.name)}</strong><p>${esc(item.position)}</p></article>`;
  const asOf = data.asOf ? new Date(`${data.asOf}T00:00:00`) : new Date();
  asOf.setHours(0, 0, 0, 0);
  const twelveMonthsAgo = new Date(asOf);
  twelveMonthsAgo.setFullYear(twelveMonthsAgo.getFullYear() - 1);
  const eventDate = (item) => {
    if (!item.eventDate) return null;
    const value = /^\d{4}-\d{2}$/.test(item.eventDate) ? `${item.eventDate}-01` : item.eventDate;
    return new Date(`${value}T00:00:00`);
  };
  const eventItems = (data.events ?? [])
    .filter((item) => {
      const date = eventDate(item);
      return date && !Number.isNaN(date.getTime()) && date >= twelveMonthsAgo;
    })
    .slice()
    .sort((a, b) => {
      const aDate = eventDate(a);
      const bDate = eventDate(b);
      const aFuture = aDate >= asOf;
      const bFuture = bDate >= asOf;
      if (aFuture !== bFuture) return aFuture ? -1 : 1;
      return aFuture ? aDate - bDate : bDate - aDate;
    });
  const visibleEvents = data.showAllEvents ? eventItems : eventItems.slice(0, 2);
  const extraEvents = data.showAllEvents ? [] : eventItems.slice(2);
  const events = `${visibleEvents.map(renderEvent).join('')}${extraEvents.length ? `<div class="presence-more" data-presence-more="events" hidden>${extraEvents.map(renderEvent).join('')}</div><button class="secondary-action inline-disclosure presence-more-toggle" type="button" data-presence-more-toggle="events" data-presence-more-count="${eventItems.length}">Показать еще ↓</button>` : ''}`;
  const expertItems = (data.publicExperts ?? []).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const experts = expertItems.map(renderExpert).join('');
  const expertCount = Math.max(1, Math.min(expertItems.length, 4));
  const themeItems = reputation.complaintThemes?.slice(0, 4) ?? [];
  const themes = themeItems.map((item) => `<article><strong>${esc(item.title)}</strong><p>${esc(item.text)}</p></article>`).join('');
  const complaintMessages = {
    none: 'В изученных отзывах жалобы по электронной подписи не выявлены.',
    unresearched: 'Отзывы по электронной подписи не исследованы.'
  };
  const complaintState = reputation.complaintsState ?? (themeItems.length ? 'identified' : 'unresearched');
  const visibleThemes = complaintState === 'identified' ? themes : '';
  const complaintMessage = visibleThemes ? '' : complaintMessages[complaintState] ?? complaintMessages.unresearched;
  const complaints = `<h3>ТЕМЫ ЖАЛОБ</h3><div class="presence-complaints${complaintMessage ? ' presence-complaints-empty' : ''}">${visibleThemes || `<p>${esc(complaintMessage)}</p>`}</div>`;
  const eventContent = events || '<p class="presence-empty">За последние 12 месяцев в изученных открытых источниках подтверждённых профильных мероприятий не найдено.</p>';
  const rating = reputation.rating && reputation.ratingsCount
    ? `<div class="presence-rating-panel"><p class="presence-rating-label">Общий рейтинг центров</p><div class="presence-rating"><strong>${textWithInfo(reputation.rating, reputation.ratingTooltip ? info(reputation.ratingTooltip, 'Как рассчитана оценка') : '')}</strong><p>${esc(reputation.ratingsCount)}</p></div></div>`
    : '<p class="presence-empty">Недостаточно подтверждённых данных для расчёта общего рейтинга центров.</p>';
  const expertContent = experts || '<p class="presence-expert-empty">В изученных открытых источниках профильные публичные представители не подтверждены.</p>';
  const expertBlock = `<div class="presence-expert-panel"><h3>ПУБЛИЧНЫЕ ПРЕДСТАВИТЕЛИ</h3>${experts ? `<div class="presence-experts presence-experts-${expertCount}">${experts}</div>` : expertContent}</div>`;
  return section('ПРИСУТСТВИЕ И ДОВЕРИЕ', 'Публичные эксперты и клиентская репутация', `
    <div class="presence-module">
      <div class="presence-column"><h3>ПРОФЕССИОНАЛЬНОЕ ПРИСУТСТВИЕ</h3>${eventContent}</div>
      <div class="presence-column"><h3>КЛИЕНТСКАЯ РЕПУТАЦИЯ</h3>${rating}${complaints}</div>
    </div>
    ${expertBlock}
    ${renderRadarAnalysis(data.analysis, 'presence-analysis')}`, className);
}

function renderCompetitorMchd(competitor) {
  if (!competitor.mchd) return '';
  const cards = [
    competitor.mchd.transferred && { label: 'Передано на хранение', value: competitor.mchd.transferred },
    competitor.mchd.requested && { label: 'Запрошено из реестра', value: competitor.mchd.requested }
  ].filter(Boolean);
  return section('МЧД', 'Активность в реестре ФНС', `<p class="section-note">Срез: ${esc(competitor.mchd.asOf)}. Показатели отражают инфраструктурную активность, а не рыночную долю.</p>${kpis(cards)}`);
}

function renderPositioningV2(competitor) {
  const data = competitor.positioningV2;
  if (!data) return renderPositioning(competitor);
  const differentiation = data.value.differentiation.replace(/^Отстройка:\s*/i, '').replace(/^\p{Ll}/u, (letter) => letter.toLocaleUpperCase('ru-RU'));
  // The four base segments keep their fixed order. Explicitly promoted
  // additional buyer groups are appended to the same visual matrix so that a
  // page has one coherent answer to “who is this offer for?”.
  const segmentsData = [...data.segments, ...(data.additionalSegments ?? [])];
  const segmentCount = Math.max(1, segmentsData.length);
  const segmentLayout = segmentCount >= 5
    ? `positioning-segments-balanced positioning-segments-remainder-${segmentCount % 3}`
    : `positioning-segments-${segmentCount}`;
  const scenarioCount = Math.max(1, Math.min(data.scenarios.length, 4));
  const segments = segmentsData.map((item) => `<article><h4>${esc(item.title)}</h4><p>${esc(item.text)}${item.note ? ` ${esc(item.note)}` : ''}</p></article>`).join('');
  const scenarios = data.scenarios.map((item) => `<article><h4>${esc(item.title)}</h4><p>${esc(item.text)}</p></article>`).join('');
  const advantages = data.advantages.map((item) => `<article><h4>${esc(item.title)}</h4><p>${esc(item.text)}</p></article>`).join('');
  const trustCount = Math.max(1, Math.min(data.trust.length, 4));
  const trust = data.trust.map((item) => {
    const tooltip = item.infoEmbedded ? infoWithEmbeddedSource(item, item.label) : item.info ? item.source ? infoWithSource(item.info, item.source, item.label) : info(item.info, item.label) : '';
    return `<article><strong>${esc(item.value)}</strong><p>${textWithInfo(item.label, tooltip, 'trust-label-tail')}</p></article>`;
  }).join('');
  const clients = data.clients ? `<div class="positioning-clients"><strong>${esc(data.clients.label)}</strong><p>${data.clients.items?.length ? data.clients.items.map((item, index) => `<span class="client-list-item">${esc(item.name)}${index < data.clients.items.length - 1 ? '<span aria-hidden="true"> ·</span>' : ''}</span>`).join(' ') : esc(data.clients.text)}</p></div>` : '';
  const positioningInfo = data.positioning.info ? data.positioning.source ? infoWithSource(data.positioning.info, data.positioning.source, data.positioning.ariaLabel ?? 'Пояснение к позиционированию') : info(data.positioning.info, data.positioning.ariaLabel ?? 'Пояснение к позиционированию') : '';
  return section('КОНКУРЕНТНОЕ ПРЕДЛОЖЕНИЕ', 'Кому продает и чем привлекает', `
    <div class="positioning-intro"><h3>Позиционирование</h3><p>${textWithInfo(data.positioning.text, positioningInfo, 'positioning-info-tail')}</p></div>
    <div class="positioning-offer-row"><div class="positioning-value"><p class="positioning-label">ЦЕННОСТНОЕ ПРЕДЛОЖЕНИЕ</p><p>${esc(data.value.text)}</p></div>${renderRadarAnalysis(differentiation, 'positioning-analysis')}</div>
    <h3 class="competitor-subheading">Целевые сегменты</h3><div class="positioning-segments ${segmentLayout}">${segments}</div>
    <h3 class="competitor-subheading">Выделенные сценарии</h3><div class="positioning-scenarios positioning-scenarios-${scenarioCount}">${scenarios}</div>
    <div class="positioning-trust-module"><h3 class="positioning-trust-heading">Преимущества и аргументы доверия</h3><div class="positioning-trust"><div class="positioning-advantages"><h4>Заявленные преимущества</h4>${advantages}</div><div class="positioning-proof"><h4>Аргументы доверия</h4><div class="positioning-proof-grid positioning-proof-grid-${trustCount}">${trust}</div>${clients}</div></div></div>`);
}

function renderCompetitorProfileV2(competitor) {
  return `<div class="competitor-meta">${competitor.profile.map((item) => {
    const isStatus = item.status || item.label === 'Доверенное лицо УЦ ФНС';
    const statusValue = isStatus && item.value === 'Да' ? 'Доверенное лицо УЦ ФНС' : isStatus && item.value === 'Нет' ? 'Не является доверенным лицом УЦ ФНС' : item.value;
    const value = item.href
      ? `<a href="${esc(item.href)}" target="_blank" rel="noreferrer">${esc(statusValue)} ↗</a>`
      : esc(statusValue).replace(/\n/g, '<br>');
    return `<div class="${isStatus ? 'is-status' : ''}"><p>${esc(isStatus ? 'Статус' : item.label)}</p><strong>${value}</strong></div>`;
  }).join('')}</div>`;
}

function renderCompetitorLogo(logo) {
  return logo ? `<span class="competitor-logo logo-slot ${esc(logo.variant ? `is-${logo.variant}` : '')}"><img src="${esc(logo.src)}" alt="${esc(logo.alt)}"></span>` : '';
}

function renderCompetitorMarketPositionV2(competitor) {
  const data = competitor.marketComparison;
  const scaleMarkup = data.scale.map((item) => `<article><p>${textWithInfo(item.label, item.infoEmbedded ? infoWithEmbeddedSource(item, item.label) : item.info ? item.source ? infoWithSource(item.info, item.source, item.label) : info(item.info, item.label) : '')}</p>${item.values ? `<div class="competitor-scale-values">${item.values.map((value) => `<strong>${esc(value.value)}${value.label ? `<small>${esc(value.label)}</small>` : ''}</strong>`).join('')}</div>` : `<strong>${esc(item.value)}</strong>`}${item.note ? `<small>${esc(item.note)}</small>` : ''}${item.source && !item.info && !item.infoEmbedded ? `<small>${externalLink(item.source)}</small>` : ''}</article>`).join('');
  const scaleCount = Math.max(1, Math.min(data.scale.length, 3));
  if (data.mode === 'scale-only') {
    return section('РЫНОЧНАЯ ПОЗИЦИЯ', 'Показатели масштаба', `<div class="competitor-scale-grid competitor-scale-grid-${scaleCount}">${scaleMarkup}</div>`);
  }
  const maxGrowth = Math.max(...data.growth.map((item) => item.value));
  const kpisMarkup = data.kpis.map((item, index) => `<article class="competitor-kpi ${index === 0 ? 'is-primary' : ''}"><p>${textWithInfo(item.label, item.info ? info(item.info, item.label) : '')}</p><strong>${esc(item.value)}</strong><small>${esc(item.note)}</small></article>`).join('');
  const growthMarkup = data.growth.map((item) => `<div class="growth-row ${esc(item.id)}"><p>${esc(item.label)}</p><div><i style="width:${item.value / maxGrowth * 100}%"></i></div><b>${esc(item.display)}</b></div>`).join('');
  return section('РЫНОЧНАЯ ПОЗИЦИЯ', 'Масштаб и динамика', `<div class="competitor-period">Сравнение: ${esc(data.period)}</div><div class="competitor-kpi-grid">${kpisMarkup}</div><div class="competitor-growth"><h3>Темпы роста выпуска</h3><div class="growth-chart">${growthMarkup}</div></div>${renderRadarAnalysis(data.conclusion)}<h3 class="competitor-subheading">Другие показатели масштаба</h3><div class="competitor-scale-grid competitor-scale-grid-${scaleCount}">${scaleMarkup}</div>`);
}

function renderKonturCategories(data) {
  const maxValue = Math.max(...data.series.flatMap((series) => series.values));
  const legend = data.series.map((series) => `<p><i class="${esc(series.id)}"></i><span><b>${esc(series.label)}</b><small>${esc(series.description)}</small></span></p>`).join('');
  const columns = data.periods.map((period, periodIndex) => `<article class="kontur-category-period"><div class="kontur-category-bars">${data.series.map((series) => {
    const value = series.values[periodIndex];
    const height = Math.max(8, value / maxValue * 100);
    return `<div class="kontur-category-bar ${esc(series.id)}" title="${esc(series.label)} — ${value.toLocaleString('ru-RU')}"><i style="height:${height}%"></i><b>${value.toLocaleString('ru-RU')}</b></div>`;
  }).join('')}</div><h4>${esc(period)}</h4></article>`).join('');
  const changes = data.series.map((series) => `<article><h4>${esc(series.label)}</h4><p><span>II кв. к I кв.</span><b>${esc(series.changes[1])}</b></p><p><span>III кв. ко II кв.</span><b>${esc(series.changes[2])}</b></p></article>`).join('');
  return `<div class="kontur-category-heading"><h3 class="competitor-subheading">${textWithInfo(data.title, info(data.tooltip, data.title), 'title-info-tail')}</h3><p>${esc(data.caption)}</p></div><div class="kontur-category-legend">${legend}</div><div class="kontur-category-chart" role="img" aria-label="Поквартальная динамика КЭП физлиц и КЭП ФНС за 2026 год">${columns}</div><p class="kontur-category-source">${esc(data.sourceNote)}</p><div class="kontur-category-changes">${changes}</div>${renderRadarAnalysis(data.conclusion)}`;
}

function renderKonturMarketPosition() {
  const data = kontur.marketComparison;
  const maxGrowth = Math.max(...data.growth.map((item) => item.value));
  const kpis = data.kpis.map((item, index) => `<article class="competitor-kpi ${index === 0 ? 'is-primary' : ''}"><p>${esc(item.label)}</p><strong>${esc(item.value)}</strong><small>${esc(item.note)}</small></article>`).join('');
  const growth = data.growth.map((item) => `<div class="growth-row ${esc(item.id)}"><p>${esc(item.label)}</p><div><i style="width:${item.value / maxGrowth * 100}%"></i></div><b>${esc(item.display)}</b></div>`).join('');
  const scale = data.scale.map((item) => `<article><p>${textWithInfo(item.label, infoWithSource(item.info, item.source, item.label))}</p><strong>${esc(item.value)}</strong><small>${esc(item.note)}</small></article>`).join('');
  return section('РЫНОЧНАЯ ПОЗИЦИЯ', 'Масштаб и динамика', `<div class="competitor-period">Сравнение: ${esc(data.period)}</div><div class="competitor-kpi-grid">${kpis}</div><div class="competitor-growth"><h3>Темпы роста выпуска</h3><div class="growth-chart">${growth}</div></div>${renderRadarAnalysis(data.conclusion)}${renderKonturCategories(data.categories)}<h3 class="competitor-subheading">Другие показатели масштаба</h3><div class="competitor-scale-grid competitor-scale-grid-1">${scale}</div>`);
}

function renderKontur() {
  return layout(`<div class="competitor-page kontur-page">
    <section class="hero compact competitor-hero-v2">
      <a class="back" href="#market">← К обзору рынка</a><div class="competitor-hero-main"><p class="eyebrow">${esc(kontur.hero.eyebrow)}</p><div class="competitor-hero-title-row"><h1>${esc(kontur.brandName)}</h1>${renderCompetitorLogo(kontur.logo)}</div><p class="lead">${esc(kontur.hero.summary)}</p></div>
      ${renderCompetitorProfileV2(kontur)}
    </section>
    ${renderKonturMarketPosition()}
  </div>`, 'kontur');
}

function renderRadarAnalysis(text, className = '') {
  if (!text) return '';
  return `<div class="analysis-note ${className}"><b>${esc(text)}</b></div>`;
}

function renderCompetitorEventTitle(event) {
  const title = String(event.title ?? '');
  const titleInfo = event.titleInfo;
  if (!titleInfo?.text) return esc(title);
  const ariaLabel = titleInfo.ariaLabel ?? `Что такое ${titleInfo.term ?? 'термин'}`;
  const tooltip = titleInfo.source
    ? infoWithSource(titleInfo.text, titleInfo.source, ariaLabel)
    : info(titleInfo.text, ariaLabel);
  return textWithInfo(title, tooltip, 'title-info-tail');
}

function renderCompetitorEvent(event, index, group) {
  const [primarySource] = event.sources ?? [];
  const status = [event.date, ...(event.tags ?? (event.status ? [event.status] : []))]
    .filter(Boolean)
    .join(' · ');
  return `<article class="signal-card competitor-event-card" data-competitor-event-card="${index}">
    <p class="signal-status">${esc(status)}</p>
    <h3>${renderCompetitorEventTitle(event)}</h3>
    <p>${esc(event.summary)}</p>
    <div class="signal-actions">
      <button class="secondary-action inline-disclosure" type="button" data-competitor-event-index="${index}" data-competitor-event-group="${group}">Подробнее ↓</button>
      ${primarySource ? `<a href="${esc(primarySource.href)}" target="_blank" rel="noreferrer">${esc(primarySource.shortLabel ?? primarySource.label)} ↗</a>` : ''}
    </div>
  </article>`;
}

function competitorEventDetails(event, group) {
  const [primarySource, ...additionalSources] = event.sources ?? [];
  return `<div class="signal-panel-content"><div>
    <h3>${renderCompetitorEventTitle(event)}</h3>
    <p>${esc(event.details)}</p>
    ${event.caveat ? `<p><b>Важно учитывать.</b> ${esc(event.caveat)}</p>` : ''}
    ${event.whyItMatters ? `<p><b>Почему важно.</b> ${esc(event.whyItMatters)}</p>` : ''}
  </div><div class="signal-panel-sources">
    ${primarySource ? `<p>Основной источник</p>${externalLink(primarySource)}` : ''}
    ${additionalSources.length ? `<p>Дополнительные источники</p>${additionalSources.map(externalLink).join('')}` : ''}
  </div></div>`;
}

function renderCompetitorEventRow(events, offset, group) {
  const rowClass = events.length === 3 ? 'signal-row-three' : events.length === 1 ? 'signal-row-one' : 'signal-row-two';
  return `<div class="signal-row ${rowClass} competitor-event-row">${events.map((event, index) => renderCompetitorEvent(event, offset + index, group)).join('')}</div><div class="signal-panel" data-competitor-event-panel="${group}" hidden></div>`;
}

function renderCompetitorEvents(competitor, className = '') {
  const events = competitor.events?.filter((event) => event.title && event.summary && event.sources?.[0]) ?? [];
  if (!events.length) return '';
  const visibleEvents = events.slice(0, 3);
  const firstRow = renderCompetitorEventRow(visibleEvents, 0, 'first');
  const extraEvents = events.slice(3);
  const more = extraEvents.length ? `<div class="competitor-events-more" data-competitor-events-more hidden>${renderCompetitorEventRow(extraEvents, 3, 'extra')}</div><button class="secondary-action inline-disclosure competitor-events-toggle" type="button" data-competitor-events-toggle data-competitor-events-count="${events.length}">Все изменения ↓</button>` : '';
  return section('СОБЫТИЯ И ВАЖНЫЕ ИЗМЕНЕНИЯ', `Что меняется у ${competitor.eventsName ?? competitor.shortName}`, `${firstRow}${more}`, className);
}

function renderCompetitorV2(competitor) {
  const isOsnovanie = competitor.slug === 'osnovanie';
  const trailing = competitor.v2BlockLimit && competitor.v2BlockLimit <= 3
    ? ''
    : isOsnovanie
      ? `${renderPositioningV2(competitor)}${renderProductsV2(competitor, 'competitor-zone competitor-zone-products')}${renderSales(competitor)}${renderJourneyV2(competitor, 'competitor-zone competitor-zone-journey')}${renderProduct(competitor)}${renderPresenceV2(competitor, 'competitor-zone competitor-zone-presence')}${renderCompetitorMchd(competitor)}${competitorMethodologyFold(competitor)}`
      : `${competitor.positioningV2 ? renderPositioningV2(competitor) : competitor.positioning ? renderPositioning(competitor) : ''}${renderOffers(competitor)}${renderSales(competitor)}${renderJourney(competitor)}${renderProduct(competitor)}${renderReputation(competitor)}${renderCompetitorMchd(competitor)}${competitor.methodologyV2 ? competitorMethodologyFold(competitor) : ''}`;
  return layout(`<div class="competitor-page">
    <section class="hero compact competitor-hero-v2">
      <a class="back" href="#market">← К обзору рынка</a><div class="competitor-hero-main"><p class="eyebrow">${esc(competitor.hero.eyebrow)}</p><div class="competitor-hero-title-row"><h1>${esc(competitor.brandName)}</h1>${renderCompetitorLogo(competitor.logo)}</div><p class="lead">${textWithInfo(competitor.hero.summary, competitor.hero.info ? infoWithSource(competitor.hero.info.text, competitor.hero.info.source, 'Пояснение') : '')}</p></div>
      ${renderCompetitorProfileV2(competitor)}
    </section>
    ${renderCompetitorMarketPositionV2(competitor)}
    ${renderCompetitorEvents(competitor, 'competitor-zone competitor-zone-events')}
    ${trailing}</div>`, 'competitor');
}

function renderCompetitor(competitor) {
  if (competitor.marketComparison && competitor.hero) return renderCompetitorV2(competitor);
  layout(`
    <section class="hero compact competitor-hero">
      ${renderCompetitorLogo(competitor.logo)}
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
    ${renderReputation(competitor)}
    ${renderCompetitorMchd(competitor)}
    ${methodology()}`, 'competitor');
}

function methodology() {
  return section('Методика', 'Как читать данные', `<ul class="methodology"><li>Выпуск КЭП не равен числу клиентов или выручке.</li><li>Клиентская база и выручка показаны только с указанием масштаба: УЦ, компания или экосистема.</li><li>Переданные МЧД — показатель инфраструктурной активности, а не размер рынка.</li><li>Витринные обещания и фактический опыт контрольной покупки разделены.</li></ul>`);
}

function renderCompactMethodology(data) {
  const sourceRows = (data.sources ?? [])
    .filter((source) => source.links?.length > 0 || source.documents?.length > 0 || source.internal)
    .map((source) => {
      if (source.internal) {
        return `<div class="method-source-row"><strong>${esc(source.name)}</strong></div>`;
      }
      if (!source.links?.length) {
        return `<div class="method-source-row"><strong>${esc(source.name)}</strong><span>${source.documents.map(esc).join(' · ')}</span></div>`;
      }
      if (source.links.length === 1) {
        const link = source.links[0];
        return `<div class="method-source-row"><strong><a href="${esc(link.href)}" target="_blank" rel="noreferrer">${esc(source.name)} <span class="source-arrow">↗</span></a></strong></div>`;
      }
      return `<div class="method-source-row"><strong>${esc(source.name)}</strong><span>${source.links.map((link) => externalLink(link)).join(' · ')}</span></div>`;
    })
    .join('');
  return `<section class="collapsible-section"><details class="fold-section methodology-fold"><summary><span><span class="eyebrow">ИСТОЧНИКИ И МЕТОДИКА</span><strong>Как читать данные и откуда информация</strong></span><i>Открыть ↓</i></summary><div class="fold-content compact-methodology"><div class="method-reading"><p class="method-subheading">ИНТЕРПРЕТАЦИЯ ПОКАЗАТЕЛЕЙ</p><ul>${(data.reading ?? []).map((item) => `<li>${esc(item)}</li>`).join('')}</ul></div><div class="method-sources-block"><h3>ИСТОЧНИКИ</h3><div class="method-sources-compact">${sourceRows}</div></div></div></details></section>`;
}

function competitorMethodologyFold(competitor) {
  return renderCompactMethodology(competitor.methodologyV2 ?? {
    reading: ['Факты конкурента отделены от аналитических выводов Radar.', 'Публичное заявление конкурента не равно результату контрольной покупки.', 'Показатели компании в целом не равны показателям направления КЭП.'],
    sources: []
  });
}

function render(resetScroll = false) {
  if (resetScroll) window.scrollTo(0, 0);
  const route = location.hash.replace(/^#/, '') || 'market';
  const [, slug] = route.split('/');
  if (route === 'kontur') return renderKontur();
  if (route.startsWith('competitor/') && competitors[slug]) return renderCompetitor(competitors[slug]);
  renderMarket();
}

window.addEventListener('hashchange', () => render(true));
document.addEventListener('click', (event) => {
  if (event.target.closest('.nav-menu a')) event.target.closest('.nav-menu').removeAttribute('open');

  const rankingButton = event.target.closest('[data-ranking]');
  if (rankingButton) {
    const mode = rankingButton.dataset.ranking;
    activeRankingMode = mode;
    document.querySelectorAll('[data-ranking]').forEach((button) => button.classList.toggle('active', button === rankingButton));
    const body = document.querySelector('[data-ranking-body]');
    if (body) body.innerHTML = renderRankingRows(mode);
    const top10 = document.querySelector('[data-ranking-top10]');
    if (top10) top10.textContent = market.ranking.slices[mode].meta;
    const analysis = document.querySelector('[data-ranking-analysis]');
    if (analysis) analysis.innerHTML = renderRankingAnalysis(mode);
  }

  const rankingDownload = event.target.closest('[data-ranking-download]');
  if (rankingDownload) downloadRanking();

  const signalButton = event.target.closest('[data-signal-index]');
  if (signalButton) {
    const index = Number(signalButton.dataset.signalIndex);
    const card = signalButton.closest('[data-signal-card]');
    const wasSelected = card.classList.contains('selected');
    document.querySelectorAll('[data-signal-card]').forEach((item) => item.classList.remove('selected'));
    document.querySelectorAll('[data-signal-index]').forEach((button) => { button.textContent = 'Подробнее ↓'; });
    document.querySelectorAll('[data-signal-panel]').forEach((panel) => { panel.hidden = true; panel.innerHTML = ''; });
    if (!wasSelected) {
      card.classList.add('selected');
      signalButton.textContent = 'Скрыть ↑';
      const panel = document.querySelector(`[data-signal-panel="${signalButton.dataset.signalGroup}"]`);
      panel.innerHTML = signalDetails(index);
      panel.hidden = false;
    }
  }

  const competitorEventButton = event.target.closest('[data-competitor-event-index]');
  if (competitorEventButton) {
    const index = Number(competitorEventButton.dataset.competitorEventIndex);
    const [, slug] = location.hash.replace(/^#/, '').split('/');
    const competitor = competitors[slug];
    const item = competitor?.events?.[index];
    const card = competitorEventButton.closest('[data-competitor-event-card]');
    const wasSelected = card?.classList.contains('selected');
    document.querySelectorAll('[data-competitor-event-card]').forEach((item) => item.classList.remove('selected'));
    document.querySelectorAll('[data-competitor-event-index]').forEach((button) => { button.textContent = 'Подробнее ↓'; });
    document.querySelectorAll('[data-competitor-event-panel]').forEach((panel) => { panel.hidden = true; panel.innerHTML = ''; });
    if (!wasSelected && item) {
      card.classList.add('selected');
      competitorEventButton.textContent = 'Скрыть ↑';
      const panel = document.querySelector(`[data-competitor-event-panel="${competitorEventButton.dataset.competitorEventGroup}"]`);
      if (panel) {
        panel.innerHTML = competitorEventDetails(item, competitorEventButton.dataset.competitorEventGroup);
        panel.hidden = false;
      }
    }
  }

  const competitorEventClose = event.target.closest('[data-competitor-event-close]');
  if (competitorEventClose) {
    document.querySelectorAll('[data-competitor-event-card]').forEach((item) => item.classList.remove('selected'));
    document.querySelectorAll('[data-competitor-event-index]').forEach((button) => { button.textContent = 'Подробнее ↓'; });
    const panel = document.querySelector(`[data-competitor-event-panel="${competitorEventClose.dataset.competitorEventClose}"]`);
    if (panel) { panel.hidden = true; panel.innerHTML = ''; }
  }

  const competitorEventsToggle = event.target.closest('[data-competitor-events-toggle]');
  if (competitorEventsToggle) {
    const more = document.querySelector('[data-competitor-events-more]');
    if (more) {
      more.hidden = !more.hidden;
      competitorEventsToggle.textContent = more.hidden ? 'Все изменения ↓' : 'Скрыть ↑';
    }
  }

  const presenceMoreToggle = event.target.closest('[data-presence-more-toggle]');
  if (presenceMoreToggle) {
    const more = document.querySelector(`[data-presence-more="${presenceMoreToggle.dataset.presenceMoreToggle}"]`);
    if (more) {
      more.hidden = !more.hidden;
      presenceMoreToggle.textContent = more.hidden ? 'Показать еще ↓' : 'Скрыть ↑';
    }
  }

  const productButton = event.target.closest('[data-product-index]');
  if (productButton) {
    const index = productButton.dataset.productIndex;
    const card = productButton.closest('[data-product-card]');
    const panel = document.querySelector(`[data-product-panel="${index}"]`);
    const wasSelected = card?.classList.contains('selected');
    document.querySelectorAll('[data-product-card]').forEach((item) => item.classList.remove('selected'));
    document.querySelectorAll('[data-product-index]').forEach((button) => { button.textContent = 'Подробнее ↓'; });
    document.querySelectorAll('[data-product-panel]').forEach((item) => { item.hidden = true; });
    if (!wasSelected && panel) {
      card.classList.add('selected');
      productButton.textContent = 'Скрыть ↑';
      panel.hidden = false;
    }
  }

  const addonsToggle = event.target.closest('[data-product-addons-toggle]');
  if (addonsToggle) {
    const panel = document.querySelector(`[data-product-addons-panel="${addonsToggle.dataset.productAddonsToggle}"]`);
    if (panel) {
      panel.hidden = !panel.hidden;
      addonsToggle.textContent = panel.hidden ? 'Подробнее ↓' : 'Скрыть ↑';
    }
  }

  const productClose = event.target.closest('[data-product-close]');
  if (productClose) {
    document.querySelectorAll('[data-product-card]').forEach((item) => item.classList.remove('selected'));
    document.querySelectorAll('[data-product-index]').forEach((button) => { button.textContent = 'Подробнее ↓'; });
    const panel = document.querySelector(`[data-product-panel="${productClose.dataset.productClose}"]`);
    if (panel) panel.hidden = true;
  }

  const journeyButton = event.target.closest('[data-journey-index]');
  if (journeyButton) {
    const index = journeyButton.dataset.journeyIndex;
    const card = journeyButton.closest('[data-journey-card]');
    const panel = document.querySelector(`[data-journey-panel="${index}"]`);
    const wasSelected = card?.classList.contains('selected');
    document.querySelectorAll('[data-journey-card]').forEach((item) => item.classList.remove('selected'));
    document.querySelectorAll('[data-journey-index]').forEach((button) => { button.textContent = 'Подробнее ↓'; });
    document.querySelectorAll('[data-journey-panel]').forEach((item) => { item.hidden = true; });
    if (!wasSelected && panel) {
      card.classList.add('selected');
      journeyButton.textContent = 'Скрыть ↑';
      panel.hidden = false;
    }
  }

  const journeyClose = event.target.closest('[data-journey-close]');
  if (journeyClose) {
    document.querySelectorAll('[data-journey-card]').forEach((item) => item.classList.remove('selected'));
    document.querySelectorAll('[data-journey-index]').forEach((button) => { button.textContent = 'Подробнее ↓'; });
    const panel = document.querySelector(`[data-journey-panel="${journeyClose.dataset.journeyClose}"]`);
    if (panel) panel.hidden = true;
  }

  const foldSummary = event.target.closest('.fold-section summary');
  if (foldSummary) {
    requestAnimationFrame(() => {
      const details = foldSummary.closest('details');
      const label = foldSummary.querySelector('i');
      if (label) label.textContent = details.open ? 'Скрыть ↑' : 'Открыть ↓';
    });
  }
});
render(true);
