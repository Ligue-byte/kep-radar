import './build.mjs';
import { readFile, writeFile, rm, cp } from 'node:fs/promises';
import { kontur } from '../src/data/kontur.js';
import { checkAnalysisLabels } from './check-analysis-labels.mjs';

// Keep unfinished work in src; publish only the approved pages and data.
let main = await readFile('dist/src/main.js', 'utf8');
const replace = (pattern, replacement) => {
  const next = main.replace(pattern, replacement);
  if (next === main) throw new Error(`Pages build could not exclude draft: ${pattern}`);
  main = next;
};
replace(/^import \{ comparison \} from '.\/data\/comparison.js';\r?\n/m, '');
replace(/let activeKonturCategoryYear;\r?\nlet activeKonturCategoryMode = 'quarters';\r?\n/, '');
replace(/<a class="\$\{current === 'comparison'[^\n]+?<\/a>/, '');
replace(/function comparisonCellTooltip\([\s\S]*?(?=function renderMarket\()/, '');
replace(/function konturCategoryYearData\([\s\S]*?(?=function renderKonturMarketPosition\()/, '');
replace('${renderKonturCategories(data.categories)}', '');
replace(/  else if \(route === 'comparison'\) renderComparison\(\);\r?\n/, '');
replace(/  const konturCategoryMode = event.target.closest\([\s\S]*?(?=  const competitorEventButton =)/, '');
replace(/document.addEventListener\('change', \(event\) => \{\r?\n  const yearSelect[\s\S]*?\r?\n\}\);\r?\n/, '');
if (/renderComparison|konturCategory|KonturCategor|href="#comparison"/.test(main)) {
  throw new Error('Draft code remains in the Pages bundle');
}
// Player archives are a local working feature until separately approved for publication.
replace('const competitorEventArchivesEnabled = true;', 'const competitorEventArchivesEnabled = false;');
await writeFile('dist/src/main.js', main);
const publicKontur = structuredClone(kontur);
delete publicKontur.marketComparison.categories;
await writeFile('dist/src/data/kontur.js', `export const kontur = ${JSON.stringify(publicKontur, null, 2)};\n`);
await rm('dist/src/data/comparison.js');
await writeFile('dist/.nojekyll', '');
await cp('reviews', 'dist/reviews', { recursive: true });
await checkAnalysisLabels(['dist/index.html', 'dist/src/main.js']);
console.log('Built GitHub Pages release without comparison and Kontur categories.');
