import { readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

// Keep published editions as versioned research files; only this input changes
// when an editorial refresh has been checked and approved for publication.
const input = 'research/market/signals/registry-2026-12-10-approved.json';
const registry = JSON.parse(await readFile(input, 'utf8'));
const ids = new Set(registry.events.map(event => event.id));
assert.equal(ids.size, registry.events.length, 'Duplicate event id');
assert.equal(new Set(registry.currentIds).size, registry.currentIds.length, 'Duplicate current id');
assert.ok(registry.currentIds.length <= 6, 'Current selection exceeds the approved maximum of six events');
for (const id of registry.currentIds) assert.ok(ids.has(id), `Unknown current event: ${id}`);
for (const event of registry.events) {
  for (const field of ['id', 'type', 'title', 'description']) {
    assert.ok(event[field], `Missing ${field} in ${event.id}`);
  }
  assert.ok(['regulation', 'competitor'].includes(event.type));
  if (event.publishedAt) assert.match(event.publishedAt, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(typeof event.status,'string');
  assert.equal(typeof event.meaning,'string');
  if (event.effectiveAt) assert.match(event.effectiveAt, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(Array.isArray(event.details) && event.sources.length && event.history.length);
  assert.ok(event.details.every(text=>typeof text==='string' && text.trim()));
  for (const source of event.sources) assert.ok(source.label && new URL(source.href).protocol === 'https:');
}
for (const edition of registry.editions) {
  assert.match(edition.publishedAt, /^\d{4}-\d{2}-\d{2}$/, 'Edition needs its publication date');
  assert.ok(Array.isArray(edition.entries), 'Edition needs entries for archive year filtering');
  for (const entry of edition.entries) assert.ok(ids.has(entry.eventId), 'Unknown edition event');
}
await writeFile('src/data/market-signals.js', `// Generated from ${input}; do not edit factual content here.\nexport const marketSignalsData = ${JSON.stringify(registry, null, 2)};\n`);
console.log(`Market signals: ${registry.currentIds.length} current, ${registry.events.length} archived.`);
