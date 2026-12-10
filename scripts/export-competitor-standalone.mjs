import {previewOutput} from './lib/preview-output.mjs';
import {marketOutputNames} from './lib/market-output.mjs';
import {market as releaseMarket} from '../src/data/market.js';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { checkAnalysisLabels } from './check-analysis-labels.mjs';

const root = process.cwd();
const dist = root;
const [main, competitorEvents, marketPeriods, periodsData, marketSignals, signalsData, marketMchdModule, mchdData, market, competitors, kontur, comparison, xlsx, styles, osnovanieLogo] = await Promise.all([
  readFile(join(dist, 'src', 'main.js'), 'utf8'),
  readFile(join(dist, 'src', 'competitor-events.js'), 'utf8'),
  readFile(join(dist, 'src', 'market-periods.js'), 'utf8'),
  readFile(join(dist, 'src', 'data', 'market-periods.js'), 'utf8'),
  readFile(join(dist, 'src', 'market-signals.js'), 'utf8'),
  readFile(join(dist, 'src', 'data', 'market-signals.js'), 'utf8'),
  readFile(join(dist, 'src', 'market-mchd.js'), 'utf8'),
  readFile(join(dist, 'src', 'data', 'market-mchd.js'), 'utf8'),
  readFile(join(dist, 'src', 'data', 'market.js'), 'utf8'),
  readFile(join(dist, 'src', 'data', 'competitors.js'), 'utf8'),
  readFile(join(dist, 'src', 'data', 'kontur.js'), 'utf8'),
  readFile(join(dist, 'src', 'data', 'comparison.js'), 'utf8'),
  readFile(join(dist, 'src', 'xlsx.js'), 'utf8'),
  readFile(join(dist, 'src', 'styles.css'), 'utf8'),
  readFile(join(dist, 'src', 'assets', 'competitors', 'osnovanie-normalized.png')),
]);

const inlineModule = (source) => source
  .replace(/^import[^;]+;\s*/gm, '')
  .replace(/\bexport\s+/g, '');

const script = `location.hash = '#competitor/osnovanie';\n${inlineModule(marketPeriods)}\n${inlineModule(periodsData)}
${inlineModule(marketSignals)}
${inlineModule(signalsData)}
${inlineModule(marketMchdModule)}
${inlineModule(mchdData)}\n${inlineModule(market)}\n${inlineModule(competitors)}\n${inlineModule(kontur)}\n${inlineModule(comparison)}\n${inlineModule(xlsx)}\n${inlineModule(competitorEvents)}\n${inlineModule(main)}`
  .replaceAll('./src/assets/competitors/osnovanie-normalized.png', `data:image/png;base64,${osnovanieLogo.toString('base64')}`)
  .replace(/<\/script/gi, '<\\/script');

const html = `<!doctype html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Профиль УЦ «Основание»">
  <title>${marketOutputNames(releaseMarket.kepOverview.periodEnd).full.replace(/^Market/,'УЦ Основание').replace(/\.html$/,'')}</title>
  <style>${styles}</style>
</head>
<body>
  <div id="app"></div>
  <script>${script}</script>
</body>
</html>
`;

const output = await previewOutput('osnovanie');
await writeFile(output, html, 'utf8');
await checkAnalysisLabels([output]);
console.log(`Standalone competitor preview written to ${output}`);
