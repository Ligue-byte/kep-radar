// Rebuild all seven local HTML pages from approved canonical data. No publication.
await import('./build-pages.mjs');
await import('./export-standalone.mjs');
await import('./export-comparison-standalone.mjs');
await import('./export-kontur-standalone.mjs');
const {exportCompetitorReviewPages}=await import('./lib/competitor-review-pages.mjs');
await exportCompetitorReviewPages();
await import('./sync-root-html.mjs');
console.log('All seven standalone pages exported from canonical sources. No publication performed.');
