import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { market } from '../../src/data/market.js';

const observations = JSON.parse(await readFile('research/market/kep-observations-2026-11-02.json', 'utf8'));
const derived = JSON.parse(await readFile('research/market/kep-derived-periods-2026-11-02.json', 'utf8'));
const selection = JSON.parse(await readFile('research/market/kep-working-period-selection-2026-11-02.json', 'utf8'));
const data = {
  observations: observations.series,
  derived: derived.periods,
  sources: observations.sources,
  june: Object.fromEntries(selection.halfYearSelections.map(s => [s.year, s.monthlyJuneSeriesId])),
  entities: Object.fromEntries(Object.entries(observations.entities).map(([id, name]) => [id, {
    name, label: id === 'iit' ? 'ИИТ / Госключ' : name,
    segment: ['fns', 'treasury'].includes(id) ? 'state' : id === 'iit' ? 'iit' : 'commercial'
  }])),
  hero: market.hero,
};
const [styles, previewStyles, app, xlsx] = await Promise.all([
  readFile('src/styles.css', 'utf8'), readFile('tmp/market-periods-preview/style.css', 'utf8'),
  readFile('tmp/market-periods-preview/app.js', 'utf8'), readFile('src/xlsx.js', 'utf8')
]);
const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const html = `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Превью периодов · Market Radar</title><style>${styles}\n${previewStyles}</style></head><body>
<header class="topbar"><a class="logo" href="#period-preview">РАДАР <span>РЫНКА УЦ</span></a><span class="preview-marker">Превью периодов</span></header>
<main><section class="preview-context"><p class="eyebrow">${escape(market.hero.eyebrow)}</p><h1>${escape(market.hero.title)}</h1><p>${escape(market.hero.text)}</p><span>Основная сводка сохраняет свой период. Ниже можно выбрать другой срез.</span></section>
<section id="period-preview" class="period-preview"><p class="eyebrow">ИГРОКИ РЫНКА</p><h2>Как меняется рынок</h2><div id="period-app"></div></section></main>
<script id="period-data" type="application/json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>
<script>${xlsx.replace(/\bexport\s+/g, '')}\n${app}</script></body></html>`;
await writeFile('Превью — периоды Market.html', html, 'utf8');
await mkdir('tmp/market-periods-preview/dist', { recursive: true });
await writeFile('tmp/market-periods-preview/dist/index.html', html, 'utf8');
console.log('Preview built: Превью — периоды Market.html');
