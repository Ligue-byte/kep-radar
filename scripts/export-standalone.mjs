import {previewOutput} from './lib/preview-output.mjs';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { checkAnalysisLabels } from './check-analysis-labels.mjs';
import { addStandalonePublications } from './lib/standalone-publications.mjs';
import {market as marketData} from '../src/data/market.js';
import {marketOutputNames} from './lib/market-output.mjs';

await import('./generate-market-data.mjs');
const root = process.cwd();
const sourceRoot = root;
const [main, competitorEvents, marketPeriods, periodsData, marketSignals, signalsData, marketMchdModule, mchdData, market, competitors, kontur, comparison, xlsx, styles, osnovanieLogo, tenzorLogo, taxcomLogo, astralLogo, konturLogo] = await Promise.all([
  readFile(join(sourceRoot, 'src', 'main.js'), 'utf8'),
  readFile(join(sourceRoot, 'src', 'competitor-events.js'), 'utf8'),
  readFile(join(sourceRoot, 'src', 'market-periods.js'), 'utf8'),
  readFile(join(sourceRoot, 'src', 'data', 'market-periods.js'), 'utf8'),
  readFile(join(sourceRoot, 'src', 'market-signals.js'), 'utf8'),
  readFile(join(sourceRoot, 'src', 'data', 'market-signals.js'), 'utf8'),
  readFile(join(sourceRoot, 'src', 'market-mchd.js'), 'utf8'),
  readFile(join(sourceRoot, 'src', 'data', 'market-mchd.js'), 'utf8'),
  readFile(join(sourceRoot, 'src', 'data', 'market.js'), 'utf8'),
  readFile(join(sourceRoot, 'src', 'data', 'competitors.js'), 'utf8'),
  readFile(join(sourceRoot, 'src', 'data', 'kontur.js'), 'utf8'),
  readFile(join(sourceRoot, 'src', 'data', 'comparison.js'), 'utf8'),
  readFile(join(sourceRoot, 'src', 'xlsx.js'), 'utf8'),
  readFile(join(sourceRoot, 'src', 'styles.css'), 'utf8'),
  readFile(join(sourceRoot, 'src', 'assets', 'competitors', 'osnovanie-normalized.png')),
  readFile(join(sourceRoot, 'src', 'assets', 'competitors', 'tenzor-normalized.png')),
  readFile(join(sourceRoot, 'src', 'assets', 'competitors', 'taxcom.png')),
  readFile(join(sourceRoot, 'src', 'assets', 'competitors', 'astral.png')),
  readFile(join(sourceRoot, 'src', 'assets', 'competitors', 'kontur.png')),
]);

const inlineModule = (source) => source
  .replace(/^import[^;]+;\s*/gm, '')
  .replace(/\bexport\s+/g, '');

// The market standalone preview is an entry point of its own.  Always reset
// a hash left by a previous in-app navigation so reopening this file starts
// on the market page rather than on a competitor route.
const script = `if (!new URL(location.href).searchParams.has('period')) history.replaceState(null, '', '#market');\n${inlineModule(marketPeriods)}\n${inlineModule(periodsData)}
${inlineModule(marketSignals)}
${inlineModule(signalsData)}
${inlineModule(marketMchdModule)}
${inlineModule(mchdData)}\n${inlineModule(market)}\n${inlineModule(competitors)}\n${inlineModule(kontur)}\n${inlineModule(comparison)}\n${inlineModule(xlsx)}\n${inlineModule(competitorEvents)}\n${inlineModule(main)}`
  .replaceAll('./src/assets/competitors/osnovanie-normalized.png', `data:image/png;base64,${osnovanieLogo.toString('base64')}`)
  .replaceAll('./src/assets/competitors/tenzor-normalized.png', `data:image/png;base64,${tenzorLogo.toString('base64')}`)
  .replaceAll('./src/assets/competitors/taxcom.png', `data:image/png;base64,${taxcomLogo.toString('base64')}`)
  .replaceAll('./src/assets/competitors/astral.png', `data:image/png;base64,${astralLogo.toString('base64')}`)
  .replaceAll('./src/assets/competitors/kontur.png', `data:image/png;base64,${konturLogo.toString('base64')}`)
  .replace(/<\/script/gi, '<\\/script');

const html = `<!doctype html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Радар рынка удостоверяющих центров">
  <title>${marketOutputNames(marketData.kepOverview.periodEnd).full.replace(/\.html$/,'')}</title>
  <style>${styles}</style>
</head>
<body>
  <div id="app"></div>
  <script>${script}</script>
</body>
</html>
`;

const output = await previewOutput('market');
const result=await addStandalonePublications(html);
await writeFile(output, result, 'utf8');
await checkAnalysisLabels([output]);
console.log(`Standalone preview written to ${output}`);
