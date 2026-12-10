import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {competitors} from '../src/data/competitors.js';
const published=JSON.parse(fs.readFileSync('research/updates/2026-12-08-saby-public-review/published-tenzor.json'));
const approved=JSON.parse(fs.readFileSync('research/updates/2026-12-10-competitor-self-review/saby-approved-conclusion.json'));
test('Tenzor keeps unrelated scale metrics while November statistics advance',()=>{
  assert.deepEqual(competitors.tenzor.marketComparison.scale,published.marketComparison.scale);
  assert.equal(competitors.tenzor.marketComparison.kpis[0].value,'406 → 516 тыс.');
  assert.match(competitors.tenzor.marketComparison.conclusion,/\+27,1% против \+20,0% и \+14,6%/);
  assert.doesNotMatch(competitors.tenzor.marketComparison.conclusion,/АйТи Мониторинг/);
});
test('approved Goskey, setup and usage metric are applied once',()=>{
  assert.equal(competitors.tenzor.events.filter(e=>e.id==='tenzor-goskey-edo-2026-11').length,1);
  assert.equal(competitors.tenzor.events.filter(e=>e.id==='TENZOR-RESTORE-EP-SETUP-20261208').length,1);
  assert.equal(competitors.tenzor.positioningV2.trust.filter(t=>t.value==='1,3 млн').length,1);
  const setup=competitors.tenzor.events.find(e=>e.id==='TENZOR-RESTORE-EP-SETUP-20261208');
  assert.ok(setup.details.includes('Программа настройки автоматически'));
  assert.ok(!setup.details.includes('мастер'));
});
