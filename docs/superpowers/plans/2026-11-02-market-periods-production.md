# Market periods integration implementation plan

> **For agentic workers:** Use superpowers:executing-plans. The user approved the interactive preview and explicitly requested verification and transfer to Market.

**Goal:** Transfer the approved period selector, ranking and XLSX export to the real Market page.

**Architecture:** Package the reviewed preview as a controller with isolated state. Generate a separate browser data module from verified research JSON, mount the controller only on Market, and include both modules in standalone HTML exports.

**Tech Stack:** Existing vanilla JavaScript, CSS and local XLSX writer; Node built-in tests.

**Spec:** `docs/MARKET_PAGE_METHOD.md` and the user's approved preview `Превью — периоды Market — простой вариант.html`.

## Global constraints

- No invented facts or new external sources; published H1 anchors take priority.
- One year, optional quarters/months, automatic comparison with the same months of the preceding year, empty selection allowed.
- Preserve approved table appearance, uniform numerical spacing, current-period players, top-10 coverage and tooltips.
- No Other UCs in state rows or their exports; Kontur grouped once.
- Preserve all data in MCHD, signals, conclusions and demographics; finance remains hidden.
- Reuse the dirty current checkout, preserve unrelated edits and `dist/reviews`. No publishing or Git commit is needed for the requested local transfer.

## Review focus

- Missing source observations must remain missing, including unavailable 2024 comparison and February/July limitations.
- An empty selection and navigating away/back must not leave stale or duplicated event handlers.
- All standalone entry points must include new module dependencies.
- Sources and XLSX comparison labels must follow the selected months and slices.
- Existing profile links, classification tooltips and aggregate Kontur explanation must survive the transfer.

### Task 1: Controller and research data

Files: `src/market-periods.js`, `src/data/market-periods.js`, `scripts/build-market-periods-data.mjs`, `tests/market-periods.test.mjs`.

Interface: `createMarketPeriods(data, {now, download})` returns `mount(root)`, `getState()`, `setSelection(year,months)`, `setSlice(slice)`, `getView()`, `getRows()`, `getCoverage()`, `getExportSpec()`.

- [x] Write/run failing tests for production integration and real-data calculations.
- [x] Extract approved controller; validate selected months and preserve source limitations.
- [x] Generate versioned data from the three verified research JSON files; run calculation/selection/export checks.

### Task 2: Main page and standalone integration

Files: `src/main.js`, `src/styles.css`, `scripts/export*-standalone.mjs`, methodology.

- [x] Replace static ranking with controller mount; transfer scoped styles and retain main-page tooltips/profile links.
- [x] Inline module dependencies in every standalone exporter; update methodology to reflect the transferred implementation.
- [x] Test remounts and unchanged non-KEP blocks, run existing relevant checks.

### Task 3: Verify and deliver

- [x] Obtain a fresh read-only code review using requesting-code-review and address material findings.
- [x] Build in an isolated temporary staging directory; copy only changed runtime artifacts and the Market standalone file.
- [x] Verify the real Market in browser: selection/empty/state slice, tooltips, XLSX download, navigation, desktop/narrow layout.
- [x] Keep a concise verification record; link the real Market output and screenshot.

## Execution record

- Plan follows the already approved preview; implementation proceeds under the user's explicit transfer instruction.
- Pre-flight: controller/data module names must be included by every standalone exporter that inlines `main.js`.

- Final review: fresh read-only reviewer found two provenance defects. Both reproduced with failing tests and fixed; no further material defects. Reviewer swept 13,818 month/slice combinations. Visual behavior, generated artifacts and source-image transcription were left to the parent: browser/standalone checks completed here; original transcription retained from the verified research set.
- Verification: 11/11 tests pass; all seven standalone entry points and navigation to Market pass; original non-KEP render output matches exactly; actual browser XLSX download has two sheets, comparison columns after share and Kontur 808000 vs 665000; equal numeric spacing verified; narrow page has no horizontal overflow.
- Output: main Market runtime and all standalone dependencies refreshed; finance remains hidden; dist/reviews and unrelated user changes retained.
