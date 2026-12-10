await import('./build-data.mjs');
const {exportCompetitorReviewPages}=await import('../../../scripts/lib/competitor-review-pages.mjs');
const pages=await exportCompetitorReviewPages('research/updates/2026-12-08-competitors-preview/candidate-competitors.json');
console.log(JSON.stringify(pages.map(p=>p.file)));
await import('./verify.mjs');
