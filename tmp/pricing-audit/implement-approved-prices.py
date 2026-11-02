from pathlib import Path
import difflib, re, sys
sys.stdout.reconfigure(encoding='utf8')
root = Path.cwd()
changes = {}

def once(s, old, new):
    assert s.count(old) == 1, (old[:100], s.count(old))
    return s.replace(old, new, 1)

def many(s, old, new, count):
    assert s.count(old) == count, (old[:100], s.count(old), count)
    return s.replace(old, new)

def at_id(s, key, extra):
    return once(s, f"comparisonId: '{key}',", f"comparisonId: '{key}', {extra}")

path = root/'src/data/competitors.js'
original = path.read_text(encoding='utf8')
s = original
prefix = """const competitorUnknownPriceInfo = (source) => ({ text: 'Регион цены не указан.', source });
const competitorUnspecifiedPriceRegion = { region: null, regionStatus: 'unspecified' };
const osnovanieTariffsSource = { label: 'Тарифы Основания ↗', href: 'https://api.uc-osnovanie.ru/api/tariffs' };
const tenzorTariffsSource = { label: 'Тарифы Тензора ↗', href: 'https://tensor.ru/uc/tariffs' };
const tenzorPriceRegion = { region: 'Москва и Московская область', regionStatus: 'moscow_mo' };
const tenzorPriceInfo = { text: 'Цена для Москвы и Московской области.', source: tenzorTariffsSource };
const sabyMchdSource = { label: 'Тарифы Saby ↗', href: 'https://saby.ru/tariffs/info' };
const taxcomMoscowSource = { label: 'Прайс Такскома для Москвы и МО ↗', href: 'https://taxcom.ru/upload/price/price_77.pdf' };
const astralCertificateSource = { label: 'Тарифы Астрала ↗', href: 'https://astral.ru/products/astral-et/' };
const astralFnsSource = { label: 'КЭП ФНС в Астрале ↗', href: 'https://astral.ru/products/kep-v-fns/' };
const astralMchdSource = { label: 'Тарифы МЧД Астрала ↗', href: 'https://astral.ru/products/astral-doverennost/' };

"""
s = prefix + s

def profile(name, fn):
    global s
    a = s.index(f'  {name}: {{')
    following = re.search(r'\n  [a-z]+: \{', s[a+1:])
    b = a+1+following.start() if following else len(s)
    s = s[:a] + fn(s[a:b]) + s[b:]

def osnovanie(p):
    p = once(p, "baseNote: 'Цены относятся к исследовательскому срезу проекта. Полный актуальный публичный прайс этих тарифных линий не подтвержден.'", "baseNote: 'Базовые цены подтверждены по публичному каталогу сайта и форме заказа 30.10.2026. Регион цены не указан; состав вариантов раскрывается по кнопке «Подробнее».'")
    p = many(p, "priceSource: { label: 'Исследовательский срез Radar', internal: true }", 'priceSource: osnovanieTariffsSource', 3)
    p = many(p, "priceCheckedAt: '28.10.2026'", "priceCheckedAt: '30.10.2026'", 3)
    p = many(p, "          comparisonStatus: 'research',\n", '', 3)
    for key in ['kep-leader','kep-employee','kep-person']:
        p = at_id(p, key, '...competitorUnspecifiedPriceRegion, priceInfo: competitorUnknownPriceInfo(osnovanieTariffsSource),')
    p = once(p, "after: '. Цена для других регионов не подтверждена.'", "after: '. Цена для Москвы и Московской области не подтверждена.'")
    p = once(p, "region: 'Иркутский филиал',", "region: 'Иркутский филиал', regionStatus: 'regional',")
    a=p.index('      addonsPositionInfo: {');b=p.index('      promotions:',a)
    p=p[:a]+"""      addonsPriceInfo: competitorUnknownPriceInfo(osnovanieTariffsSource),
      addons: [
        { title: 'КриптоПро CSP 5.0', comparisonId: 'csp-annual', price: '1 850 ₽', condition: 'Отдельная лицензия на 1 рабочее место, 1 год', priceSource: osnovanieTariffsSource, checkedAt: '30.10.2026', ...competitorUnspecifiedPriceRegion },
        { title: 'КриптоПро CSP 5.0', comparisonId: 'csp-perpetual', price: '3 700 ₽', condition: 'Отдельная лицензия на 1 рабочее место, бессрочно', priceSource: osnovanieTariffsSource, checkedAt: '30.10.2026', ...competitorUnspecifiedPriceRegion },
        { title: 'Рутокен Lite 128 КБ', comparisonId: 'rutoken-lite', price: '2 550 ₽', condition: 'Защищённый USB-носитель, сертификат ФСТЭК', priceSource: osnovanieTariffsSource, checkedAt: '30.10.2026', ...competitorUnspecifiedPriceRegion, historicalPrice: { price: '2 050 ₽', region: 'Ивановский филиал', checkedAt: '28.10.2026', href: 'https://xn--b1aahn2beei.xn--p1ai/prays-list_uc' } },
        { title: 'Рутокен ЭЦП 3.0', comparisonId: 'rutoken-ecp3', price: '3 400 ₽', condition: 'Криптотокен со встроенным СКЗИ, сертификат ФСБ', priceSource: osnovanieTariffsSource, checkedAt: '30.10.2026', ...competitorUnspecifiedPriceRegion, historicalPrice: { price: '3 100 ₽', region: 'Ивановский филиал', checkedAt: '28.10.2026', href: 'https://xn--b1aahn2beei.xn--p1ai/prays-list_uc' } },
        { title: 'JaCarta PKI/ГОСТ', price: '5 100 ₽', condition: 'Для ЭТП Казахстана; ЭП выпускает УЦ «Гамма», доставка отдельно', priceSource: osnovanieTariffsSource, source: { label: 'Страница JaCarta PKI/ГОСТ ↗', href: 'https://uc-osnovanie.ru/uslugi/tokeny-dlya-ep/jacarta/' }, additionalSource: { label: 'Форма заказа JaCarta ↗', href: 'https://uc-osnovanie.ru/tokenPreapplication/?partnerId=1&source=uc&tariffId=929' }, checkedAt: '30.10.2026', ...competitorUnspecifiedPriceRegion }
      ],
"""+p[b:]
    p=once(p,"{ label: 'Прайс Ивановского филиала ↗', href: 'https://xn--b1aahn2beei.xn--p1ai/prays-list_uc' }",'osnovanieTariffsSource')
    return p
profile('osnovanie',osnovanie)

def tenzor(p):
    p=p.replace("{ label: 'Публичные тарифы Тензора ↗', href: 'https://tensor.ru/uc' }", 'tenzorTariffsSource')
    p=p.replace("priceCheckedAt: '15.09.2026'", "priceCheckedAt: '30.10.2026'")
    p=once(p,'Цены сверены по публичным тарифам Тензора на 15.09.2026.', 'Цены сверены по публичным тарифам Тензора 30.10.2026 для Москвы и Московской области.')
    for key in ['kep-leader','kep-employee','kep-person']:
        p=at_id(p,key,'...tenzorPriceRegion, priceInfo: tenzorPriceInfo,')
    a=p.index("          comparisonId: 'mchd',");b=p.index('          tariffs:',a)
    seg=p[a:b].replace('priceSource: tenzorTariffsSource','priceSource: sabyMchdSource')
    seg=seg.replace("comparisonId: 'mchd',", "comparisonId: 'mchd', ...competitorUnspecifiedPriceRegion, priceInfo: competitorUnknownPriceInfo(sabyMchdSource),")
    p=p[:a]+seg+p[b:]
    p=once(p,"          title: 'КЭП для торгов и бизнес-задач',", "          title: 'КЭП для торгов и бизнес-задач', ...tenzorPriceRegion, priceSource: tenzorTariffsSource, priceInfo: tenzorPriceInfo,")
    p=once(p,"{ title: 'Корпоративный УЦ',", "{ title: 'Корпоративный УЦ', ...tenzorPriceRegion, priceSource: tenzorTariffsSource, priceInfo: tenzorPriceInfo,")
    a=p.index('      addons: [');b=p.index('      promotions:',a)
    seg=p[a:b].replace('      addons: [','      addonsPriceInfo: tenzorPriceInfo,\n      addons: [',1)
    seg=seg.replace('{ title:', '{ ...tenzorPriceRegion, priceSource: tenzorTariffsSource, title:').replace("checkedAt: '15.09.2026'", "checkedAt: '30.10.2026'")
    p=p[:a]+seg+p[b:]
    return p
profile('tenzor',tenzor)

def taxcom(p):
    a=p.index('    productsV2: {');b=p.index('    salesV2:',a)
    seg=p[a:b]
    seg=seg.replace("'https://taxcom.ru/upload/price/price_all.pdf'","'https://taxcom.ru/upload/price/price_77.pdf'")
    seg=seg.replace('Прейскурант УЦ Такском от 03.08.2026 ↗','Прайс Такскома для Москвы и МО от 18.09.2026 ↗')
    seg=seg.replace("priceCheckedAt: '03.08.2026'", "priceCheckedAt: '30.10.2026', priceDocumentDate: '18.09.2026'")
    seg=seg.replace("checkedAt: '03.08.2026'", "checkedAt: '30.10.2026', priceDocumentDate: '18.09.2026'")
    seg=seg.replace('Региональные офисы и представители, кроме Москвы и Московской области','Москва и Московская область')
    seg=seg.replace("region: 'Москва и Московская область',", "region: 'Москва и Московская область', regionStatus: 'moscow_mo',")
    seg=once(seg,'Цены по прейскуранту от 03.08.2026 для региональных офисов и представителей, кроме Москвы и Московской области. Данные с ', 'Цены для Москвы и Московской области по прейскуранту от 18.09.2026. Данные с ')
    seg=at_id(seg,'mchd',"region: 'Москва и Московская область', regionStatus: 'moscow_mo',")
    seg=at_id(seg,'csp-annual',"region: 'Москва и Московская область', regionStatus: 'moscow_mo',")
    seg=once(seg,"      addons: [", "      addonsPositionInfo: { before: 'Цены для Москвы и Московской области. ', linkText: 'Прайс Такскома', source: { href: 'https://taxcom.ru/upload/price/price_77.pdf' }, after: '.' },\n      addons: [")
    seg=once(seg,"comparisonId: 'rutoken-lite', price: '2 250 ₽',", "comparisonId: 'rutoken-lite', price: '2 300 ₽', priceInfoEmbedded: { before: 'Для Москвы и Московской области — 2 300 ₽; по региональному прайсу — 2 250 ₽. Итоговая стоимость уточняется при заказе. ', linkText: 'Москва и МО', source: { href: 'https://taxcom.ru/upload/price/price_77.pdf' }, after: ' ·', extraSources: [{ text: 'Региональный прайс', href: 'https://taxcom.ru/upload/price/price_all.pdf', after: '.' }] },")
    p=p[:a]+seg+p[b:]
    p=once(p,"{ name: 'Прейскурант удостоверяющего центра Такском', links: [{ label: 'Прейскурант ↗', href: 'https://taxcom.ru/upload/price/price_all.pdf' }] }", "{ name: 'Прейскуранты удостоверяющего центра Такском', links: [taxcomMoscowSource, { label: 'Региональный прайс ↗', href: 'https://taxcom.ru/upload/price/price_all.pdf' }] }")
    return p
profile('taxcom',taxcom)

def astral(p):
    p=p.replace('https://astral.ru/products/mchd/','https://astral.ru/products/astral-doverennost/')
    p=p.replace("{ label: 'КЭП ФНС в Астрале ↗', href: 'https://astral.ru/products/kep-v-fns/' }",'astralFnsSource')
    p=p.replace("{ label: 'Астрал Подпись ↗', href: 'https://astral.ru/products/astral-et/' }",'astralCertificateSource')
    for key,source in [('kep-leader','astralFnsSource'),('kep-employee','astralCertificateSource'),('kep-person','astralCertificateSource')]:
        p=at_id(p,key,f'...competitorUnspecifiedPriceRegion, priceInfo: competitorUnknownPriceInfo({source}),')
    a=p.index("          comparisonId: 'mchd',");b=p.index('          price:',a)
    p=p[:a]+"""          comparisonId: 'mchd',
          region: 'Москва', regionStatus: 'moscow',
          priceInfo: { text: 'Цена для Москвы.', source: astralMchdSource },
          priceSource: astralMchdSource,
          priceCheckedAt: '30.10.2026',
"""+p[b:]
    p=once(p,"includes: ['Одна машиночитаемая доверенность']", "includes: ['Создание и выпуск одной МЧД специалистами сервиса']")
    p=once(p,"includes: ['До 5 МЧД от одной организации']", "comparisonTerm: '1 год', includes: ['До 5 МЧД от одной организации', '1 год']")
    p=once(p,"includes: ['Безлимитный выпуск МЧД']", "comparisonTerm: '1 год', includes: ['Безлимитный выпуск МЧД от разных организаций', '1 год']")
    a=p.index('      addons: [');b=p.index('      promotionsEmptyNote:',a)
    seg=p[a:b].replace('      addons: [',"""      addonsPriceInfo: { text: 'Регион цены не указан.' },
      addonsPositionInfo: {
        before: 'Регион цены не указан. CSP — ', linkText: 'Тарифы CSP', source: { href: 'https://astral.ru/products/cryptopro/' }, after: ';',
        extraSources: [ { text: 'Lite и ЭЦП 3.0', href: 'https://astral.ru/products/astral-et/', after: ';' }, { text: 'NFC', href: 'https://astral.ru/products/rutoken-etsp-3-0/', after: '.' } ]
      },
      addons: [""",1)
    seg=seg.replace('{ title:', '{ ...competitorUnspecifiedPriceRegion, title:')
    p=p[:a]+seg+p[b:]
    return p
profile('astral',astral)
changes[path]=(original,s)

path=root/'src/data/kontur.js';original=path.read_text(encoding='utf8');s=original
s="""const konturPriceInfo = (href, text = 'Регион цены не указан.', label = 'Тарифы Контура ↗') => ({ text, source: { label, href } });
const konturUnspecifiedPriceRegion = { region: null, regionStatus: 'unspecified' };
const konturPriceListHref = 'https://ca.kontur.ru/Files/userfiles/file/instruction/kontur_price.pdf';

"""+s
for key,url in [('kep-leader','fns'),('kep-employee','employees'),('kep-person','private')]:
    s=at_id(s,key,f"...konturUnspecifiedPriceRegion, priceInfo: konturPriceInfo('https://ca.kontur.ru/certificate/{url}'),")
s=s.replace('https://kontur.ru/mchd/price?p=1210','https://kontur.ru/mchd/price')
s=at_id(s,'mchd',"...konturUnspecifiedPriceRegion, priceInfo: konturPriceInfo('https://kontur.ru/mchd/price', 'Цена онлайн-тарифа. Регион не указан.', 'Тарифы сервиса ↗'),")
s=at_id(s,'mchd-1',"priceInfo: konturPriceInfo('https://kontur.ru/mchd/price', 'Цена онлайн-тарифа. Регион не указан. Доступна только онлайн-оплата.', 'Тарифы сервиса ↗'),")
s=once(s,"    addonsTitle: 'СКЗИ и носители',", "    addonsTitle: 'СКЗИ и носители',\n    addonsPriceInfo: konturPriceInfo(konturPriceListHref, 'Для отдельных лицензий CSP, Рутокен ЭЦП 3.0 и NFC отдельная цена Москвы и МО в прайсе не выделена. Наличие и возможность покупки уточняются в сервисном центре.', 'Прайс УЦ ↗'),")
for key in ['csp-certificate','csp-annual','csp-perpetual','rutoken-ecp3','rutoken-ecp3-nfc']:
    s=at_id(s,key,'...konturUnspecifiedPriceRegion,')
s=at_id(s,'csp-certificate',"priceInfo: { text: 'Регион проверки цены не зафиксирован.', source: { label: 'Внутренняя проверка онлайн-заказа 26.10.2026', internal: true } },")
s=at_id(s,'rutoken-lite',"region: 'Москва и Московская область', regionStatus: 'moscow_mo',")
s=once(s,"price: '2 250 ₽'", "price: '2 750 ₽'")
s=once(s,"text: 'Для клиентов на территории Москвы и Московской области — 2 750 ₽. Для остальных регионов — 2 250 ₽.'", "text: 'Для Москвы и Московской области — 2 750 ₽. Для остальных регионов — 2 250 ₽.'")
s=once(s,"label: 'Прайс-лист ООО «Сертум-Про» от 21.04.2026, часть 1, стр. 24 ↗'", "label: 'Прайс УЦ ↗'")
s=s.replace("label: 'Прайс-лист УЦ от 21.04.2026, часть 1'", "label: 'Прайс-лист АО «ПФ «СКБ Контур» от 21.04.2026, часть 1'")
changes[path]=(original,s)

print('*** Begin Patch')
for path,(old,new) in changes.items():
    assert old!=new
    print('*** Update File: '+path.as_posix())
    diff=list(difflib.unified_diff(old.splitlines(),new.splitlines(),n=3))
    for line in diff[2:]:
        if line.startswith('@@'):print('@@')
        else:print(line)
print('*** End Patch')
