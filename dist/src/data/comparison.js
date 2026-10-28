const source = (label, href) => ({ label, href });

const confirmed = (price, details = {}) => ({
  status: 'confirmed',
  price,
  offerType: details.offerType ?? 'Публичный тариф',
  included: details.included ?? '',
  term: details.term ?? '',
  region: details.region ?? '',
  source: details.source,
  checkedAt: details.checkedAt,
  comparable: details.comparable === true,
  comparabilityNote: details.comparabilityNote ?? ''
});

const status = (label, reason, details = {}) => ({
  status: label,
  reason,
  offerType: details.offerType ?? '',
  source: details.source,
  checkedAt: details.checkedAt
});

const konturSource = source('УЦ Контур ↗', 'https://ca.kontur.ru/');
const konturPriceSource = source('Прайс-лист ООО «Сертум-Про» от 21.04.2026 ↗', 'https://ca.kontur.ru/Files/userfiles/file/instruction/kontur_price.pdf');
const konturMchdSource = source('Тарифы Контур.Доверенности ↗', 'https://kontur.ru/mchd/price?p=1210');
const tenzorSource = source('Публичные тарифы Тензора ↗', 'https://tensor.ru/uc');
const taxcomSource = source('Прейскурант УЦ Такском от 03.08.2026 ↗', 'https://taxcom.ru/upload/price/price_all.pdf');
const astralKepSource = source('Астрал Подпись ↗', 'https://astral.ru/products/astral-et/');
const astralCryptoSource = source('КриптоПро CSP 5.0 в Астрале ↗', 'https://astral.ru/products/cryptopro/');
const astralTokenSource = source('Рутокен ЭЦП 3.0 в Астрале ↗', 'https://astral.ru/products/rutoken-etsp-3-0/');

const notConfirmed = (reason = 'Последняя публичная цена не подтверждена.') => status('Не подтверждено', reason);
const notPublished = (reason = 'Текущая цена на официальной витрине не опубликована.') => status('Не опубликована', reason);
const notResearched = () => status('Не исследовано', 'Услуга не исследовалась как отдельная сопоставимая позиция.');

export const comparison = {
  title: 'Контур и конкуренты',
  lead: 'Где Контур дешевле, где дороже и что входит в стоимость предложения.',
  updatedAt: 'октябрь 2026',
  players: [
    { key: 'kontur', name: 'Контур', accent: true },
    { key: 'osnovanie', name: 'Основание' },
    { key: 'tenzor', name: 'Тензор / Saby' },
    { key: 'taxcom', name: 'Такском' },
    { key: 'astral', name: 'Калуга Астрал' }
  ],
  groups: [
    {
      title: 'БАЗОВЫЕ КЭП',
      rows: [
        {
          product: 'КЭП руководителя / ИП',
          cells: {
            kontur: confirmed(4000, { offerType: 'Сопровождение получения КЭП УЦ ФНС', included: 'Сопровождение, управление сертификатами, настройка и поддержка', term: '15 месяцев', source: source('КЭП для руководителей и ИП ↗', 'https://ca.kontur.ru/certificate/fns'), checkedAt: '22.10.2026', comparabilityNote: 'Сравнение требует совпадения срока и состава сопровождения.' }),
            osnovanie: notConfirmed('Текущая публичная тарифная линия не подтверждена.'),
            tenzor: confirmed(4000, { offerType: 'Получение подписи ФНС', included: 'Получение КЭП руководителя / ИП', source: tenzorSource, checkedAt: '15.09.2026', comparabilityNote: 'Срок и состав сопровождения не раскрыты полностью.' }),
            taxcom: confirmed(3950, { offerType: 'Сопровождение получения КЭП УЦ ФНС', included: 'Получение через доверенное лицо', source: taxcomSource, checkedAt: '03.08.2026', comparabilityNote: 'Срок и состав сопровождения отличаются от тарифа Контура.' }),
            astral: confirmed(2400, { offerType: 'Сопровождение получения КЭП УЦ ФНС', included: 'Получение через доверенное лицо', term: '15 месяцев', source: source('КЭП ФНС в Астрале ↗', 'https://astral.ru/products/kep-v-fns/'), checkedAt: 'октябрь 2026', comparable: true })
          }
        },
        {
          product: 'КЭП сотрудника',
          cells: {
            kontur: confirmed(4000, { offerType: 'Базовая КЭП сотрудника', included: 'Управление сертификатами, настройка и поддержка', term: '12 месяцев', source: source('КЭП для сотрудников ↗', 'https://ca.kontur.ru/certificate/employees'), checkedAt: '22.10.2026', comparabilityNote: 'Состав базовых тарифов различается.' }),
            osnovanie: notConfirmed('Последний исследовательский диапазон не подтверждён как актуальный прайс.'),
            tenzor: confirmed(4000, { offerType: 'Базовая КЭП сотрудника', source: tenzorSource, checkedAt: '15.09.2026', comparabilityNote: 'Срок и состав тарифа не раскрыты полностью.' }),
            taxcom: confirmed(3000, { offerType: 'Базовая КЭП сотрудника', included: 'КЭП физлица для сотрудника', source: taxcomSource, checkedAt: '03.08.2026', comparabilityNote: 'Состав тарифа отличается от Контура.' }),
            astral: confirmed(2900, { offerType: 'Базовая КЭП сотрудника', source: astralKepSource, checkedAt: 'октябрь 2026', comparabilityNote: 'Срок и состав тарифа не раскрыты полностью.' })
          }
        },
        {
          product: 'КЭП физлица',
          cells: {
            kontur: confirmed(2400, { offerType: 'КЭП для личных целей', included: 'Настройка и поддержка', term: '12 месяцев', source: source('КЭП для физлиц ↗', 'https://ca.kontur.ru/certificate/private'), checkedAt: '22.10.2026', comparabilityNote: 'Состав сервисов в тарифах различается.' }),
            osnovanie: notConfirmed('Последний исследовательский диапазон не подтверждён как актуальный прайс.'),
            tenzor: confirmed(2000, { offerType: 'Базовая КЭП физлица', source: tenzorSource, checkedAt: '15.09.2026', comparabilityNote: 'Срок и состав тарифа не раскрыты полностью.' }),
            taxcom: confirmed(2000, { offerType: 'Стандартная КЭП', term: '1 год', source: taxcomSource, checkedAt: '03.08.2026', comparabilityNote: 'Состав тарифа отличается от Контура.' }),
            astral: confirmed(2900, { offerType: 'Тариф «Базис»', source: astralKepSource, checkedAt: 'октябрь 2026', comparabilityNote: 'Состав тарифа отличается от Контура.' })
          }
        }
      ]
    },
    {
      title: 'МЧД',
      rows: [
        {
          product: '1 МЧД',
          cells: {
            kontur: confirmed(1566, { offerType: 'Контур.Доверенность', included: 'Одна доверенность', source: konturMchdSource, checkedAt: '22.10.2026', comparabilityNote: 'Срок и набор операций у разных сервисов раскрыты не одинаково.' }),
            osnovanie: notConfirmed(),
            tenzor: confirmed(1100, { offerType: 'МЧД', included: '1 регистрация МЧД', source: tenzorSource, checkedAt: '15.09.2026', comparabilityNote: 'Срок и набор операций не подтверждены как сопоставимые.' }),
            taxcom: confirmed(1500, { offerType: 'Управление доверенностями', included: 'Лицензия на 1 год', source: taxcomSource, checkedAt: '03.08.2026', comparabilityNote: 'Период и состав отличаются.' }),
            astral: confirmed(1690, { offerType: 'Астрал Доверенность', included: 'Одна машиночитаемая доверенность', source: source('Астрал Доверенность ↗', 'https://astral.ru/products/mchd/'), checkedAt: 'октябрь 2026', comparabilityNote: 'Период и состав не раскрыты как сопоставимые.' })
          }
        },
        {
          product: 'Пакет 3 МЧД',
          cells: {
            kontur: confirmed(3298, { offerType: 'Контур.Доверенность', included: 'Пакет из трёх МЧД', source: konturMchdSource, checkedAt: '22.10.2026', comparabilityNote: 'Срок и набор операций у разных сервисов раскрыты не одинаково.' }),
            osnovanie: notConfirmed(),
            tenzor: confirmed(2700, { offerType: 'МЧД', included: '3 регистрации МЧД', source: tenzorSource, checkedAt: '15.09.2026', comparabilityNote: 'Срок и набор операций не подтверждены как сопоставимые.' }),
            taxcom: notPublished('Отдельный пакет на 3 МЧД в текущем прейскуранте не опубликован.'),
            astral: notPublished('Отдельный пакет на 3 МЧД на изученной витрине не опубликован.')
          }
        },
        {
          product: 'Пакет 5 МЧД',
          cells: {
            kontur: confirmed(4698, { offerType: 'Контур.Доверенность', included: 'Пакет из пяти МЧД', source: konturMchdSource, checkedAt: '22.10.2026', comparabilityNote: 'Срок и набор операций у разных сервисов раскрыты не одинаково.' }),
            osnovanie: notConfirmed(),
            tenzor: confirmed(3800, { offerType: 'МЧД', included: '5 регистраций МЧД', source: tenzorSource, checkedAt: '15.09.2026', comparabilityNote: 'Срок и набор операций не подтверждены как сопоставимые.' }),
            taxcom: confirmed(5000, { offerType: 'Управление доверенностями', included: 'Лицензия на 1 год', source: taxcomSource, checkedAt: '03.08.2026', comparabilityNote: 'Период и состав отличаются.' }),
            astral: confirmed(4000, { offerType: 'Тариф «Базовый»', included: 'До 5 МЧД от одной организации', source: source('Астрал Доверенность ↗', 'https://astral.ru/products/mchd/'), checkedAt: 'октябрь 2026', comparabilityNote: 'Период и набор операций не раскрыты как сопоставимые.' })
          }
        },
        {
          product: 'Пакет 10 МЧД',
          cells: {
            kontur: confirmed(7925, { offerType: 'Контур.Доверенность', included: 'Пакет из десяти МЧД', source: konturMchdSource, checkedAt: '22.10.2026', comparabilityNote: 'Срок и набор операций у разных сервисов раскрыты не одинаково.' }),
            osnovanie: notConfirmed(),
            tenzor: confirmed(6500, { offerType: 'МЧД', included: '10 регистраций МЧД', source: tenzorSource, checkedAt: '15.09.2026', comparabilityNote: 'Срок и набор операций не подтверждены как сопоставимые.' }),
            taxcom: confirmed(8000, { offerType: 'Управление доверенностями', included: 'Лицензия на 1 год', source: taxcomSource, checkedAt: '03.08.2026', comparabilityNote: 'Период и состав отличаются.' }),
            astral: notPublished('Отдельный пакет на 10 МЧД на изученной витрине не опубликован.')
          }
        },
        {
          product: 'Безлимитный тариф',
          cells: {
            kontur: confirmed(49851, { offerType: 'Контур.Доверенность', included: 'Выпуск МЧД без ограничения количества по условиям тарифа', source: konturMchdSource, checkedAt: '22.10.2026', comparabilityNote: 'Срок и набор операций у разных сервисов раскрыты не одинаково.' }),
            osnovanie: notConfirmed(),
            tenzor: confirmed(45000, { offerType: 'МЧД', included: 'Безлимитный пакет МЧД', source: tenzorSource, checkedAt: '15.09.2026', comparabilityNote: 'Период и набор операций не подтверждены как сопоставимые.' }),
            taxcom: confirmed(85000, { offerType: 'Управление доверенностями', included: 'Лицензия на 1 год', source: taxcomSource, checkedAt: '03.08.2026', comparabilityNote: 'Период и состав отличаются.' }),
            astral: confirmed(44000, { offerType: 'Тариф «Премиальный»', included: 'Безлимитный выпуск МЧД', source: source('Астрал Доверенность ↗', 'https://astral.ru/products/mchd/'), checkedAt: 'октябрь 2026', comparabilityNote: 'Цена указана «от»; состав пакета отличается.' })
          }
        }
      ]
    },
    {
      title: 'ПО И НОСИТЕЛИ',
      rows: [
        {
          product: 'КриптоПро CSP 5.0, отдельная годовая лицензия',
          cells: {
            kontur: confirmed(1850, { offerType: 'Отдельная лицензия', term: '1 год · 1 рабочее место', source: konturPriceSource, checkedAt: '21.04.2026', comparable: true }),
            osnovanie: notConfirmed(),
            tenzor: notConfirmed('Цена показана на странице конкурента, но отдельный актуальный первичный источник не сохранён.'),
            taxcom: confirmed(1850, { offerType: 'Отдельная лицензия', term: '1 год', source: taxcomSource, checkedAt: '03.08.2026', comparable: true }),
            astral: confirmed(2500, { offerType: 'Отдельная лицензия', term: '12 месяцев · 1 рабочее место', source: astralCryptoSource, checkedAt: 'октябрь 2026', comparable: true })
          }
        },
        {
          product: 'КриптоПро CSP 5.0, отдельная бессрочная лицензия',
          cells: {
            kontur: confirmed(3700, { offerType: 'Отдельная лицензия', term: 'Бессрочно · 1 рабочее место', source: konturPriceSource, checkedAt: '21.04.2026', comparable: true }),
            osnovanie: notConfirmed(),
            tenzor: notConfirmed('Цена показана на странице конкурента, но отдельный актуальный первичный источник не сохранён.'),
            taxcom: notPublished('Бессрочная отдельная лицензия в текущем прейскуранте не опубликована.'),
            astral: confirmed(4700, { offerType: 'Отдельная лицензия', term: 'Бессрочно · 1 рабочее место', source: astralCryptoSource, checkedAt: 'октябрь 2026', comparable: true })
          }
        },
        {
          product: 'КриптоПро CSP, встроенная в сертификат лицензия',
          cells: {
            kontur: confirmed(1800, { offerType: 'Опция к КЭП физлица', included: 'Лицензия встроена в сертификат', source: konturPriceSource, checkedAt: '26.10.2026', comparabilityNote: 'Базовые тарифы сертификатов различаются.' }),
            osnovanie: notConfirmed(),
            tenzor: notPublished(),
            taxcom: notPublished(),
            astral: confirmed(1000, { offerType: 'Опция к сертификату', included: 'Лицензия связана с сертификатом', source: astralCryptoSource, checkedAt: 'октябрь 2026', comparabilityNote: 'Базовые тарифы сертификатов различаются.' })
          }
        },
        {
          product: 'Рутокен Lite',
          cells: {
            kontur: confirmed(2250, { offerType: 'Защищённый USB-носитель', included: 'Для подписания нужно программное СКЗИ', region: 'Москва и МО — 2 750 ₽; остальные регионы — 2 250 ₽', source: konturPriceSource, checkedAt: '21.04.2026', comparable: true }),
            osnovanie: notConfirmed(),
            tenzor: notConfirmed('Цена показана на странице конкурента, но отдельный актуальный первичный источник не сохранён.'),
            taxcom: confirmed(2250, { offerType: 'Защищённый USB-носитель', included: 'Для подписания требуется программное СКЗИ', source: taxcomSource, checkedAt: '03.08.2026', comparable: true }),
            astral: confirmed(2450, { offerType: 'Защищённый USB-носитель', included: 'Носитель для хранения ключа электронной подписи', source: astralTokenSource, checkedAt: 'октябрь 2026', comparable: true })
          }
        },
        {
          product: 'Рутокен ЭЦП 3.0',
          cells: {
            kontur: confirmed(2950, { offerType: 'Криптотокен', included: 'Встроенное СКЗИ', source: konturPriceSource, checkedAt: '21.04.2026', comparable: true }),
            osnovanie: notConfirmed(),
            tenzor: notConfirmed('Цена показана на странице конкурента, но отдельный актуальный первичный источник не сохранён.'),
            taxcom: confirmed(3000, { offerType: 'Криптотокен', included: 'Подпись формируется на самом носителе', source: taxcomSource, checkedAt: '03.08.2026', comparable: true }),
            astral: confirmed(3200, { offerType: 'Криптотокен', included: 'Ключ создаётся и хранится в устройстве', source: astralTokenSource, checkedAt: 'октябрь 2026', comparable: true })
          }
        },
        {
          product: 'Рутокен ЭЦП 3.0 NFC',
          cells: {
            kontur: confirmed(3900, { offerType: 'Криптотокен NFC', included: 'Мобильное подписание через NFC', source: konturPriceSource, checkedAt: '21.04.2026', comparable: true }),
            osnovanie: notConfirmed(),
            tenzor: notConfirmed('Цена показана на странице конкурента, но отдельный актуальный первичный источник не сохранён.'),
            taxcom: confirmed(3900, { offerType: 'Криптотокен NFC', included: 'Поддержка мобильного подписания через NFC', source: taxcomSource, checkedAt: '03.08.2026', comparable: true }),
            astral: confirmed(4000, { offerType: 'Рутокен ЭЦП 3.0 NFC 3100', included: 'NFC-носитель, сертификат ФСБ', source: astralTokenSource, checkedAt: 'октябрь 2026', comparabilityNote: 'Указана другая модель носителя.' })
          }
        }
      ]
    },
    {
      title: 'ДОПОЛНИТЕЛЬНЫЕ УСЛУГИ',
      rows: [
        { product: 'Настройка рабочего места', cells: { kontur: status('Включено в тариф', 'Входит в отдельные базовые тарифы КЭП; отдельная цена не опубликована.', { source: konturSource, checkedAt: '22.10.2026' }), osnovanie: notConfirmed(), tenzor: notPublished(), taxcom: notPublished(), astral: notPublished() } },
        { product: 'Дистанционное продление', cells: { kontur: notPublished('Отдельная публичная цена не опубликована; возможность зависит от условий сценария.'), osnovanie: notConfirmed(), tenzor: notPublished(), taxcom: confirmed(3950, { offerType: 'Удалённый перевыпуск КЭП УЦ ФНС', source: taxcomSource, checkedAt: '03.08.2026', comparabilityNote: 'Условия услуги отличаются от базового продления Контура.' }), astral: confirmed(3500, { offerType: 'Удалённый перевыпуск КЭП УЦ ФНС', source: source('КЭП ФНС в Астрале ↗', 'https://astral.ru/products/kep-v-fns/'), checkedAt: 'октябрь 2026', comparabilityNote: 'Цена указана «от», условия услуги отличаются.' }) } },
        { product: 'Срочный выпуск', cells: { kontur: notResearched(), osnovanie: notResearched(), tenzor: notResearched(), taxcom: notResearched(), astral: notResearched() } },
        { product: 'Выездное обслуживание', cells: { kontur: notPublished(), osnovanie: notPublished(), tenzor: notPublished(), taxcom: notPublished(), astral: notPublished() } },
        { product: 'Доставка', cells: { kontur: notPublished(), osnovanie: notPublished(), tenzor: notPublished(), taxcom: notPublished(), astral: notPublished() } }
      ]
    },
    {
      title: 'СТОИМОСТЬ РЕШЕНИЯ ПОД КЛЮЧ',
      rows: [
        { product: 'КЭП сотрудника + СКЗИ + носитель + настройка', cells: { kontur: notConfirmed('Итог не рассчитан: часть компонентов зависит от выбранного сценария и может уже входить в тариф.'), osnovanie: notConfirmed(), tenzor: notConfirmed(), taxcom: notConfirmed(), astral: notConfirmed() } },
        { product: 'КЭП физлица + СКЗИ + носитель + настройка', cells: { kontur: notConfirmed('Итог не рассчитан: часть компонентов зависит от выбранного сценария и может уже входить в тариф.'), osnovanie: notConfirmed(), tenzor: notConfirmed(), taxcom: notConfirmed(), astral: notConfirmed() } }
      ]
    }
  ],
  analysis: {
    cheaper: 'По подтверждённым сопоставимым отдельным лицензиям и носителям Контур не дороже Такскома: годовая лицензия КриптоПро CSP и Рутокен Lite стоят одинаково, Рутокен ЭЦП 3.0 — на 50 ₽ дешевле. По сопоставимым отдельным лицензиям КриптоПро CSP и носителям Контур дешевле Астрала на 200–1 000 ₽.',
    higher: 'Подтверждённых сопоставимых позиций, где Контур дороже, в текущей матрице нет. Это не означает, что таких предложений не существует: по базовым КЭП, МЧД и решениям «под ключ» состав и срок тарифов часто не совпадают.'
  },
  methodology: {
    reading: [
      'Сравнение показывает цену только при подтверждённом тарифе и раскрытом источнике. Неподтверждённая цена не заменяется нулём или старым исследовательским значением.',
      'Разница к Контру рассчитывается только при совпадающих продукте, сроке, комплектации и существенных условиях. Базовая цена сертификата не равна полной стоимости решения.',
      'Регион, состав тарифа, необходимость СКЗИ и носителя могут менять итоговую стоимость. Статусы «Не опубликована», «Не подтверждено» и «Не исследовано» не означают отсутствия услуги.'
    ],
    sources: [
      { name: 'Контур и Сертум-Про', links: [konturSource, konturPriceSource, konturMchdSource] },
      { name: 'Такском', links: [taxcomSource] },
      { name: 'Тензор / Saby', links: [tenzorSource] },
      { name: 'Калуга Астрал', links: [astralKepSource, astralCryptoSource, astralTokenSource] },
      { name: 'УЦ «Основание»', links: [source('Сайт УЦ «Основание» ↗', 'https://uc-osnovanie.ru/')] }
    ]
  }
};
