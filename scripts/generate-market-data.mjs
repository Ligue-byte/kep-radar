// Sequential imports are intentional: each generator completes before the next.
await import('./build-market-editorial-data.mjs');
await import('./build-kep-release-data.mjs');
await import('./build-market-share-data.mjs');
await import('./update-demographics.mjs');
await import('./build-market-signals-data.mjs');
await import('./build-market-periods-data.mjs');
await import('./apply-approved-release-followup.mjs');
