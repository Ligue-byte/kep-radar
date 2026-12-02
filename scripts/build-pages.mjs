import './build.mjs';
import { writeFile, cp } from 'node:fs/promises';
import { checkAnalysisLabels } from './check-analysis-labels.mjs';

// The user authorized publishing the Kontur category block on 02.12.2026.
await writeFile('dist/.nojekyll', '');
await cp('reviews', 'dist/reviews', { recursive: true });
await checkAnalysisLabels(['dist/index.html', 'dist/src/main.js']);
console.log('Built GitHub Pages release with comparison and Kontur categories.');
