import test from 'node:test';
import assert from 'node:assert/strict';
import {kontur} from '../src/data/kontur.js';
import {competitors} from '../src/data/competitors.js';
import {moveEsmartToBaseRoles,moveEgaisToBaseRole} from '../scripts/lib/kep-role-placement.mjs';
test('ESMART work and medical certificates belong to employee, personal certificate to individual',()=>{
  assert.ok(!kontur.productsV2.otherOffers.some(o=>o.title.includes('ESMART')));
  const roles=kontur.productsV2.baseOffers;
  assert.equal(roles.find(o=>o.role==='Сотрудник').tariffs.filter(t=>t.productGroup==='esmart').length,2);
  assert.equal(roles.find(o=>o.role==='Физлицо').tariffs.filter(t=>t.productGroup==='esmart').length,1);
  assert.equal(roles.find(o=>o.role==='Руководитель / ИП').tariffs.filter(t=>t.productGroup==='esmart').length,0);
  assert.deepEqual(roles.map(o=>o.price),['4 000 ₽','4 000 ₽','2 400 ₽']);
  assert.deepEqual(moveEsmartToBaseRoles(structuredClone(kontur)),kontur);
});
test('Osnovanie EGAIS id1059 belongs to employee and does not replace base price or include id1060',()=>{
  const p=competitors.osnovanie.productsV2;
  const employee=p.baseOffers.find(o=>o.role==='Сотрудник');
  assert.equal(employee.price,'3 200 ₽');
  assert.equal(employee.tariffs.find(t=>t.sourceTariffId===1059).price,'4 850 ₽');
  assert.ok(!p.otherOffers.some(o=>o.title.includes('КЭП')));
  assert.ok(!p.baseOffers.some(o=>o.tariffs.some(t=>t.sourceTariffId===1060)));
  assert.deepEqual(moveEgaisToBaseRole(structuredClone(competitors.osnovanie)),competitors.osnovanie);
});
