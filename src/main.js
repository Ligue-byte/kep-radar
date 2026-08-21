import { market } from './data/market.js';
import { competitors } from './data/competitors.js';

const app = document.querySelector('#app');
const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[char]);

function layout(content, current) {
  const competitorLinks = Object.values(competitors).map((competitor) => `<a class="${current === competitor.slug ? 'active' : ''}" href="#competitor/${competitor.slug}">${competitor.brandName}</a>`).join('');
  app.innerHTML = `
    <header class="topbar"><a class="logo" href="#market">РАДАР <span>РЫНКА УЦ</span></a><nav><a class="${current === 'market' ? 'active' : ''}" href="#market">Общерыночная</a>${competitorLinks}</nav></header>
    <main>${content}</main><footer>МVP · данные и методология — Radar Data Mapping MVP · без внешнего обогащения</footer>`;
}

const kpis = (items) => `<div class="kpi-grid">${items.map((item) => `<article class="kpi"><p>${esc(item.label)}</p><strong>${esc(item.value)}</strong><small>${esc(item.note)}</small></article>`).join('')}</div>`;
const section = (eyebrow, title, body) => `<section><p class="eyebrow">${eyebrow}</p><h2>${title}</h2>${body}</section>`;

function renderMarket() {
  layout(`
    <section class="hero"><p class="eyebrow">Рынок квалифицированной электронной подписи · ${market.period}</p><h1>Радар рынка УЦ</h1><p class="lead">${market.hero.fact}</p><div class="callout"><b>Интерпретация Radar.</b> ${market.hero.interpretation}</div></section>
    ${section('Ключевые показатели', 'Рынок в одном срезе', kpis(market.kpis))}
    ${section('Структура рынка', 'Структура выпуска КЭП', `<div class="contours">${market.contours.map((item) => `<article class="contour"><div><h3>${item.label}</h3><strong>${item.value.toLocaleString('ru-RU')} млн</strong><p>${item.note}</p></div><div class="bar"><i style="width:${item.share}%"></i></div><b>${String(item.share).replace('.', ',')}%</b></article>`).join('')}</div>`)}
    ${section('Карта игроков', 'Рейтинг УЦ по выпуску КЭП', `<div class="table-wrap"><table><thead><tr><th>№</th><th>УЦ</th><th>Выпуск</th><th>Доля raw</th><th>г/г</th></tr></thead><tbody>${market.players.map((item) => `<tr><td>${item.rank}</td><td>${item.href ? `<a href="${item.href}">${item.name}</a>` : item.name}</td><td>${item.issued}</td><td>${item.share}</td><td class="${item.yoy.startsWith('+') ? 'positive' : ''}">${item.yoy}</td></tr>`).join('')}</tbody></table></div>`)}
    ${section('МЧД', 'Количество МЧД, зарегистрированных в распределённом реестре ФНС', `<p class="section-note">Срез: ${market.mchd.asOf}. ${market.mchd.definition}</p><div class="table-wrap"><table><thead><tr><th>Узел</th><th>Передано МЧД</th><th>Запрошено МЧД</th></tr></thead><tbody>${market.mchd.nodes.map((n) => `<tr><td>${n.name}</td><td>${n.transferred}</td><td>${n.requested}</td></tr>`).join('')}</tbody></table></div>`)}
    ${section('Что изменилось', 'Сигналы Radar', `<div class="signal-grid">${market.signals.map((s, i) => `<article class="signal"><span>0${i + 1}</span><p><b>Факт.</b> ${s.fact}</p><p><b>Значение.</b> ${s.meaning}</p></article>`).join('')}</div>`)}
    ${methodology()}`, 'market');
}

function methodology() {
  return section('Методика и ограничения', 'Как читать этот срез', `<ul class="methodology"><li>Raw-рынок КЭП — все выданные квалифицированные сертификаты за период; он не равен числу клиентов или выручке.</li><li>Рынок государственных и квазигосударственных УЦ: УЦ ФНС, Федеральное казначейство и ИнфоТеКС ИТ. Рынок коммерческих УЦ включает остальные выпуски.</li><li>МЧД показаны по переданным на хранение записям распределённого реестра ФНС, а не как размер рынка.</li><li>Не показывается monetizable core: в Data Mapping он помечен как legacy-модель, не согласованная для MVP.</li></ul>`);
}

function renderCompetitor(competitor) {
  layout(`
    <section class="hero compact"><a class="back" href="#market">← К общерыночному обзору</a><p class="eyebrow">Профиль конкурента · данные на ${competitor.checkedAt}</p><h1>${competitor.brandName}</h1><p class="lead">Профиль рыночной позиции, продуктового предложения и клиентского пути.</p></section>
    ${section('Рыночная позиция', 'Выпуск КЭП', kpis(competitor.marketPosition))}
    ${section('Профиль', 'Статус и идентификация', `<div class="profile-grid">${competitor.profile.map((p) => `<article><p>${p.label}</p><strong>${p.href ? `<a href="${p.href}" target="_blank" rel="noreferrer">${p.value}</a>` : p.value}</strong>${p.gap ? `<small class="gap">${p.gap}</small>` : ''}</article>`).join('')}</div>`)}
    ${section('Позиционирование', 'Экосистема КЭП и МЧД для бизнеса', `<p class="section-note lead-small">${competitor.positioning.summary}</p><div class="callout"><b>Ценностное предложение.</b> ${competitor.positioning.value}</div><div class="two-column"><article><h3>Целевые сегменты</h3><ul>${competitor.positioning.segments.map((item) => `<li>${item}</li>`).join('')}</ul></article><article><h3>Заявленные преимущества</h3><ul>${competitor.positioning.advantages.map((item) => `<li>${item}</li>`).join('')}</ul></article></div>`)}
    ${section('Продукты и цены', 'Предложения УЦ «Тензор»', `<div class="offer-grid">${competitor.offers.map((offer) => `<article><p>${offer.name}</p><strong>${offer.price}</strong>${offer.note ? `<small>${offer.note}</small>` : ''}</article>`).join('')}</div><p class="section-note">${competitor.commercial.pricePolicy}</p><div class="two-column"><article><h3>Пакет и дополнительные услуги</h3><p>${competitor.commercial.package}</p><ul>${competitor.commercial.addons.map((item) => `<li>${item}</li>`).join('')}</ul></article><article><h3>Промо и ограничения сравнения</h3><p>${competitor.commercial.promotion}</p><p class="gap">${competitor.commercial.caveat}</p></article></div>`)}
    ${section('Продажи и каналы', 'Фактический путь отличается от витрины', `<div class="facts"><article><p>Покупка онлайн</p><strong>${competitor.sales.purchase}</strong></article><article><p>Онлайн-оплата</p><strong>${competitor.sales.payment}</strong></article><article><p>Участие менеджера</p><strong>${competitor.sales.manager}</strong></article><article><p>Очный визит</p><strong>${competitor.sales.visit}</strong></article><article><p>Партнёрские продажи</p><strong>${competitor.sales.partners}</strong></article></div><div class="callout"><b>Факт контрольной закупки.</b> ${competitor.sales.summary}</div>`)}
    ${section('Клиентский путь', 'От первого контакта до выпуска', `<ol class="journey">${competitor.journey.map((step) => `<li>${step}</li>`).join('')}</ol>`)}
    ${section('Функциональность', 'Продуктовые возможности и ограничения', `<div class="two-column"><article><h3>Подтверждённые возможности</h3><ul>${competitor.product.capabilities.map((item) => `<li>${item}</li>`).join('')}</ul><h3>Отличающиеся функции</h3><ul>${competitor.product.differentiators.map((item) => `<li>${item}</li>`).join('')}</ul></article><article><h3>Что требует проверки</h3><ul class="gaps">${competitor.product.limitations.map((item) => `<li>${item}</li>`).join('')}</ul></article></div>`)}
    ${section('Поддержка и сопровождение', 'Каналы, скорость и знания', `<div class="facts"><article><p>Каналы</p><strong>${competitor.support.channels}</strong></article><article><p>Скорость ответа</p><strong>${competitor.support.response}</strong></article><article><p>Автоматизация</p><strong>${competitor.support.automation}</strong></article><article><p>Инструкции</p><strong>${competitor.support.knowledge}</strong></article></div><div class="callout"><b>Ограничение.</b> ${competitor.support.limitation}</div>`)}
    ${competitor.reputation ? section('Репутация', 'Что говорят клиентские отзывы', `<div class="two-column"><article><p class="eyebrow">Диапазон оценки</p><strong class="big-number">${competitor.reputation.rating}</strong></article><article><p>${competitor.reputation.topics}</p></article></div>`) : ''}
    ${competitor.mchd ? section('МЧД', 'Показатели узла', `<p class="section-note">Срез: ${competitor.mchd.asOf}. Передано МЧД — proxy активности, не число уникальных МЧД, клиентов или доля рынка.</p><div class="mchd-kpis"><article><p>Передано на хранение</p><strong>${competitor.mchd.transferred}</strong></article><article><p>Запрошено из ЦПРР</p><strong>${competitor.mchd.requested}</strong></article></div>`) : ''}
    ${section('Gaps', 'Что не показано из-за отсутствия данных', `<ul class="gaps">${competitor.gaps.map((gap) => `<li>${gap}</li>`).join('')}</ul>`)}
    ${methodology()}`, competitor.slug);
}

function render() {
  const route = location.hash.replace(/^#/, '') || 'market';
  if (route.startsWith('competitor/')) {
    const competitor = competitors[route.slice('competitor/'.length)];
    if (competitor) return renderCompetitor(competitor);
  }
  renderMarket();
}
window.addEventListener('hashchange', render);
render();
