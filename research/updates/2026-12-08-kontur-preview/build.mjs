await import('./build-data.mjs');
process.argv.push('--data','research/updates/2026-12-08-kontur-preview/candidate-kontur.json');
await import('../../../scripts/export-kontur-standalone.mjs');
await import('./verify.mjs');
