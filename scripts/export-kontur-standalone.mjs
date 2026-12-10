import {previewOutput} from './lib/preview-output.mjs';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { checkAnalysisLabels } from './check-analysis-labels.mjs';

const root = process.cwd();
const {market:releaseMarket}=await import('../src/data/market.js');
const releaseDate=new Date(releaseMarket.kepOverview.periodEnd+'T00:00:00Z');
const releaseMonth=new Intl.DateTimeFormat('ru-RU',{month:'long',timeZone:'UTC'}).format(releaseDate);
// Read the working sources, never a possibly outdated build directory.
const dist = root;
const dataArg = process.argv.indexOf('--data');
const previewData = dataArg < 0 ? null : JSON.parse(await readFile(process.argv[dataArg + 1], 'utf8'));
const [main, competitorEvents, marketPeriods, periodsData, marketSignals, signalsData, marketMchdModule, mchdData, market, competitors, kontur, comparison, xlsx, styles, konturLogo] = await Promise.all([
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
  readFile(join(dist, 'src', 'assets', 'competitors', 'kontur.png')),
]);

const inlineModule = (source) => source
  .replace(/^import[^;]+;\s*/gm, '')
  .replace(/\bexport\s+/g, '');

const konturModule = previewData ? `const kontur = ${JSON.stringify(previewData)};` : inlineModule(kontur);
const script = `history.replaceState(null, '', '#kontur');\n${inlineModule(marketPeriods)}\n${inlineModule(periodsData)}
${inlineModule(marketSignals)}
${inlineModule(signalsData)}
${inlineModule(marketMchdModule)}
${inlineModule(mchdData)}\n${inlineModule(market)}\n${inlineModule(competitors)}\n${konturModule}\n${inlineModule(comparison)}\n${inlineModule(xlsx)}\n${inlineModule(competitorEvents)}\n${inlineModule(main)}`
  .replaceAll('./src/assets/competitors/kontur.png', `data:image/png;base64,${konturLogo.toString('base64')}`)
  .replace(/<\/script/gi, '<\\/script');

const html = `<!doctype html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Профиль УЦ «Контур»">
  <title>УЦ Контур — обновление ${releaseMonth} ${releaseDate.getUTCFullYear()}</title>
  <style>${styles}</style>
</head>
<body>
  <div id="app"></div>
  <script>${script}</script>
</body>
</html>
`;

const output = await previewOutput('kontur');
await writeFile(output, html, 'utf8');
await checkAnalysisLabels([output]);
console.log(`Standalone Kontur preview written to ${output}`);
