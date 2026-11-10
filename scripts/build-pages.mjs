import './build.mjs';
import { readFile, writeFile, cp } from 'node:fs/promises';
import { kontur } from '../src/data/kontur.js';
import { checkAnalysisLabels } from './check-analysis-labels.mjs';

// Keep unfinished work in src; publish only the approved pages and data.
let main = await readFile('dist/src/main.js', 'utf8');
const replace = (pattern, replacement) => {
  const next = main.replace(pattern, replacement);
  if (next === main) throw new Error(`Pages build could not exclude draft: ${pattern}`);
  main = next;
};
replace(/let activeKonturCategoryYear;\r?\nlet activeKonturCategoryMode = 'quarters';\r?\n/, '');
replace(/function konturCategoryYearData\([\s\S]*?(?=function renderKonturMarketPosition\()/, '');
replace('${renderKonturCategories(data.categories)}', '');
replace(/  const konturCategoryMode = event.target.closest\([\s\S]*?(?=  const competitorEventButton =)/, '');
replace(/document.addEventListener\('change', \(event\) => \{\r?\n  const yearSelect[\s\S]*?\r?\n\}\);\r?\n/, '');
if (/konturCategory|KonturCategor/.test(main)) {
  throw new Error('Draft code remains in the Pages bundle');
}
// The user authorized publishing all updated player pages, including their event archives.
await writeFile('dist/src/main.js', main);
const publicKontur = structuredClone(kontur);
delete publicKontur.marketComparison.categories;
await writeFile('dist/src/data/kontur.js', `export const kontur = ${JSON.stringify(publicKontur, null, 2)};\n`);
await writeFile('dist/.nojekyll', '');
await cp('reviews', 'dist/reviews', { recursive: true });
await checkAnalysisLabels(['dist/index.html', 'dist/src/main.js']);
console.log('Built GitHub Pages release with comparison; Kontur categories remain hidden.');
