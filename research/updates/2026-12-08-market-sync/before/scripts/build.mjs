import { cp, mkdir, rm } from 'node:fs/promises';
import { checkAnalysisLabels } from './check-analysis-labels.mjs';
import { checkPublicationArchives } from './check-publication-archives.mjs';

await checkPublicationArchives();
await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await cp('index.html', 'dist/index.html');
await cp('src', 'dist/src', { recursive: true });
await cp('publications', 'dist/publications', { recursive: true });
await checkAnalysisLabels(['dist/index.html', 'dist/src/main.js']);
console.log('Built static MVP in dist/');
