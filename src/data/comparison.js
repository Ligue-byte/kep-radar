import { competitors } from './competitors.js';
import { kontur } from './kontur.js';

const players = [
  { key: 'kontur', name: 'Контур', accent: true, route: '#kontur', profile: kontur },
  { key: 'osnovanie', name: 'Основание', route: '#competitor/osnovanie', profile: competitors.osnovanie },
  { key: 'tenzor', name: 'Тензор / Saby', route: '#competitor/tenzor', profile: competitors.tenzor },
  { key: 'taxcom', name: 'Такском', route: '#competitor/taxcom', profile: competitors.taxcom },
  { key: 'astral', name: 'Калуга Астрал', route: '#competitor/astral', profile: competitors.astral }
];

const criteria = [
  {
    key: 'base',
    title: 'Базовые КЭП',
    rows: [
      { key: 'kep-leader', role: 'leader', product: 'КЭП руководителя / ИП', source: 'base', comparableWithKontur: ['osnovanie', 'tenzor', 'taxcom', 'astral'] },
      { key: 'kep-employee', role: 'employee', product: 'КЭП сотрудника', source: 'base', comparableWithKontur: ['osnovanie', 'tenzor', 'taxcom', 'astral'] },
      { key: 'kep-person', role: 'person', product: 'КЭП физлица', source: 'base', comparableWithKontur: ['osnovanie', 'tenzor', 'taxcom', 'astral'] }
    ],
    analysis: 'По стартовым ценам Контур находится в верхней части диапазона сравниваемых УЦ. Для сотрудников его цена — на верхней границе, на уровне Тензора. Для руководителей и ИП — ниже Основания, но выше Такскома и Астрала. По КЭП физлица Контур находится в средней части диапазона.'
  },
  {
    key: 'mchd',
    title: 'МЧД',
    differenceBasis: 'published',
    rows: [
      { key: 'mchd-1', product: '1 МЧД', source: 'tariff', parent: 'mchd', comparableWithKontur: [] },
      { key: 'mchd-5', product: 'Пакет 5 МЧД', source: 'tariff', parent: 'mchd', comparableWithKontur: [] },
      { key: 'mchd-unlimited', product: 'Безлимитный тариф', source: 'tariff', parent: 'mchd', comparableWithKontur: [] }
    ],
    analysis: 'Контур дороже Тензора во всех трёх категориях, но дешевле Такскома по пакету 5 МЧД и безлимиту. Минимально заявленная цена безлимита Астрала — 44 000 ₽, на 5 851 ₽ ниже Контура. У Основания указана региональная цена заполнения МЧД. Сроки лицензий и состав операций могут различаться; разница цен не означает одинаковый состав услуги.'
  },
  {
    key: 'addons',
    title: 'СКЗИ И НОСИТЕЛИ',
    rows: [
      { key: 'csp-annual', product: 'КриптоПро CSP 5.0, отдельная годовая лицензия', source: 'addon', comparableWithKontur: ['taxcom', 'astral'] },
      { key: 'rutoken-lite', product: 'Рутокен Lite', source: 'addon', comparableWithKontur: [] },
      { key: 'rutoken-ecp3', product: 'Рутокен ЭЦП 3.0', source: 'addon', comparableWithKontur: ['taxcom'] },
      { key: 'rutoken-ecp3-nfc', product: 'Рутокен ЭЦП 3.0 NFC', source: 'addon', comparableWithKontur: [] }
    ],
    analysis: 'По отдельной годовой лицензии КриптоПро CSP Контур находится на уровне Такскома и ниже Астрала. Рутокен ЭЦП 3.0 у Контура дешевле Такскома на 50 ₽; цены на Рутокен Lite и NFC сопоставлять напрямую нельзя из-за различий регионов и моделей.'
  }
];

const exactPrice = (value) => {
  const text = String(value ?? '').trim();
  if (!text || /от\s|[–—-]/i.test(text)) return null;
  const digits = text.replace(/[^\d]/g, '');
  return digits ? Number(digits) : null;
};

const uniqueLinks = (links) => links.filter((link, index, all) => link?.href && all.findIndex((item) => item?.href === link.href) === index);
const sourceOf = (item, parent) => item?.source ?? item?.priceSource ?? parent?.priceSource ?? null;

function resolveBase(profile, key) {
  const item = profile.productsV2?.baseOffers?.find((offer) => offer.comparisonId === key);
  if (!item) return null;
  const tariff = item.tariffs?.find((candidate) => candidate.tariffId === item.baseTariffId) ?? item.tariffs?.[0];
  const tariffPrice = String(tariff?.price ?? item.price).split('/')[0].trim();
  return { item: tariff ?? item, parent: item, price: tariffPrice, offerType: item.role, included: tariff?.includes?.join(' · '), term: item.comparisonTerm, source: sourceOf(tariff, item), checkedAt: tariff?.priceCheckedAt ?? tariff?.checkedAt ?? item.priceCheckedAt ?? item.checkedAt, region: tariff?.region ?? item.region, research: item.comparisonStatus === 'research', reason: item.comparisonStatus === 'research' ? profile.productsV2.baseNote : '' };
}

function resolveTariff(profile, parentKey, key) {
  const parent = profile.productsV2?.otherOffers?.find((offer) => offer.comparisonId === parentKey);
  const item = parent?.tariffs?.find((tariff) => tariff.comparisonId === key)
    ?? (parent?.comparisonTariffId === key ? parent : null);
  if (!item) return null;
  const sourcePrice = String(item.price).replace(/^Стоимость:\s*/u, '');
  const priceIsMinimum = /^от\s+/iu.test(String(sourcePrice));
  const price = String(sourcePrice).replace(/^от\s+/iu, '');
  return { item, parent, price, sourcePrice, priceIsMinimum, offerType: parent.title, included: item.includes?.join(' · '), term: item.comparisonTerm, source: item.priceSource ?? sourceOf(item, parent), checkedAt: item.priceCheckedAt ?? item.checkedAt ?? parent.priceCheckedAt, region: item.region ?? parent.region, priceInfoEmbedded: item.priceInfoEmbedded ?? parent.priceInfoEmbedded, excludePriceDelta: item.excludePriceDelta ?? parent.excludePriceDelta };
}

function resolveAddon(profile, key) {
  const item = profile.productsV2?.addons?.find((addon) => addon.comparisonId === key);
  if (!item) return null;
  return { item, parent: item, price: item.price, offerType: item.title, included: item.condition, source: sourceOf(item), checkedAt: item.priceCheckedAt ?? item.checkedAt, region: item.region };
}

function resolveProfilePrice(profile, row) {
  if (row.source === 'base') return resolveBase(profile, row.key);
  if (row.source === 'tariff') return resolveTariff(profile, row.parent, row.key);
  return resolveAddon(profile, row.key);
}

function buildCell(player, row) {
  const resolved = resolveProfilePrice(player.profile, row);
  if (!resolved) return { missing: true, reason: 'Цена или отдельная позиция не опубликована в актуальном профиле УЦ.' };
  return {
    price: exactPrice(resolved.price),
    priceDisplay: resolved.price,
    sourcePrice: resolved.sourcePrice ?? resolved.price,
    priceIsMinimum: resolved.priceIsMinimum === true,
    priceInfoEmbedded: resolved.priceInfoEmbedded,
    excludePriceDelta: resolved.excludePriceDelta === true,
    offerType: resolved.offerType,
    included: resolved.included,
    term: resolved.term,
    region: resolved.region,
    source: resolved.source,
    checkedAt: resolved.checkedAt,
    reason: resolved.reason,
    research: resolved.research === true,
    comparable: player.key === 'kontur' || row.comparableWithKontur.includes(player.key)
  };
}

function buildAnalysis(group) {
  if (group.analysis) return group.analysis;
  const statements = (group.analysisRules ?? []).flatMap((rule) => {
    const row = group.rows.find((item) => item.key === rule.row);
    const konturCell = row?.cells.kontur;
    const competitorCell = row?.cells[rule.player];
    if (!Number.isFinite(konturCell?.price) || !Number.isFinite(competitorCell?.price) || !competitorCell.comparable) return [];
    return [rule.template(`${Math.abs(competitorCell.price - konturCell.price).toLocaleString('ru-RU')} ₽`)];
  });
  return statements.length ? statements.join(' ') : 'Для этого блока не установлены подтверждённые сопоставимые цены: сравнение требует совпадения сценария, срока, комплектации и региональных условий.';
}

const groups = criteria.map((group) => {
  const rows = group.rows.map((row) => ({
    ...row,
    differenceBasis: group.differenceBasis,
    cells: Object.fromEntries(players.map((player) => [player.key, buildCell(player, row)]))
  }));
  return { ...group, rows, analysis: buildAnalysis({ ...group, rows }) };
});

function methodologySources() {
  return players.map((player) => ({
    name: player.name,
    links: uniqueLinks(groups.flatMap((group) => group.rows.map((row) => row.cells[player.key].source)))
  })).filter((group) => group.links.length);
}

export const comparison = {
  title: 'Контур и конкуренты',
  lead: 'Где Контур дешевле, где дороже и что входит в стоимость предложения.',
  updatedAt: 'октябрь 2026',
  players,
  groups,
  methodology: {
    reading: [
      'Цены наследуются из актуальных продуктовых профилей УЦ. После изменения тарифа в профиле и пересборки страницы соответствующая ячейка сравнения обновляется автоматически.',
      'В блоках КЭП и СКЗИ разница к Контуру рассчитывается для подтверждённых сопоставимых предложений. В МЧД сравниваются опубликованные цены, включая минимально заявленные: в таблице они показаны без приставки «от», с маркером выше или ниже цены Контура. Разница относится к указанным суммам и не подтверждает одинаковый состав услуг или окончательную стоимость заказа. Для прочерков разница не рассчитывается. Базовая цена сертификата не равна полной стоимости решения.',
      'Прочерк означает, что цена или отдельная позиция не опубликована в текущем профиле УЦ. Это не означает отсутствия услуги.',
      'Прочерк означает отсутствие подтверждённой цены в текущем продуктовом профиле УЦ, а не отсутствие услуги. Для сравнения МЧД учитываются различия в сроках лицензий, составе операций, ограничениях и единицах тарификации.'
    ],
    sources: methodologySources()
  }
};
