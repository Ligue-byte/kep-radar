import test from 'node:test';
import assert from 'node:assert/strict';
import { competitors } from '../src/data/competitors.js';
import { kontur } from '../src/data/kontur.js';

test('comparison inherits regional price metadata from a base offer into its selected tariff', async () => {
  const offer = competitors.osnovanie.productsV2.baseOffers[0];
  const original = { priceInfo: offer.priceInfo, regionStatus: offer.regionStatus };
  const priceInfo = { text: 'Регион цены не указан.', source: { label: 'Тарифы Основания ↗', href: 'https://api.uc-osnovanie.ru/api/tariffs' } };
  try {
    offer.priceInfo = priceInfo;
    offer.regionStatus = 'unspecified';
    const { comparison } = await import(`../src/data/comparison.js?base-region-test=${Date.now()}`);
    const cell = comparison.groups.find(g => g.key === 'base').rows[0].cells.osnovanie;
    assert.deepEqual(cell.priceInfo, priceInfo, 'selected tariff must retain the parent price tooltip');
    assert.equal(cell.regionStatus, 'unspecified');
  } finally {
    Object.assign(offer, original);
  }
});

test('a tariff-specific price condition overrides the product condition without losing the public price source', async () => {
  const offer = kontur.productsV2.otherOffers.find(o => o.comparisonId === 'mchd');
  const tariff = offer.tariffs.find(t => t.comparisonId === 'mchd-1');
  const originalParent = offer.priceInfo;
  const originalTariff = tariff.priceInfo;
  const priceInfo = { text: 'Доступна только онлайн-оплата. Регион не указан.', source: { label: 'Тарифы сервиса ↗', href: 'https://kontur.ru/mchd/price' } };
  try {
    offer.priceInfo = { text: 'Регион цены не указан.' };
    tariff.priceInfo = priceInfo;
    const { comparison } = await import(`../src/data/comparison.js?tariff-region-test=${Date.now()}`);
    const cell = comparison.groups.find(g => g.key === 'mchd').rows[0].cells.kontur;
    assert.deepEqual(cell.priceInfo, priceInfo, 'specific payment restriction must survive comparison resolution');
    assert.ok(cell.source.href.includes('kontur.ru/mchd/price'));
  } finally {
    offer.priceInfo = originalParent;
    tariff.priceInfo = originalTariff;
  }
});
