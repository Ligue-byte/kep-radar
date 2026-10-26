export const kontur = {
  brandName: 'Контур',
  eventsName: 'Контура',
  asOf: '2026-10-19',
  logo: {
    src: './src/assets/competitors/kontur.png',
    alt: 'Иконка Удостоверяющего центра Контур',
    variant: 'symbol'
  },
  hero: {
    eyebrow: 'ПРОФИЛЬ УЦ',
    summary: 'Аккредитованный УЦ экосистемы Контура, объединяющий выпуск КЭП с сервисами МЧД и корпоративным управлением электронными подписями.'
  },
  profile: [
    {
      label: 'Юридическое лицо',
      pairs: [
        { value: 'АО «ПФ „СКБ Контур“»', inn: '6663003127' },
        { value: 'ООО «Сертум-Про»', inn: '6673240328' }
      ]
    },
    { label: 'Сайт', value: 'ca.kontur.ru', href: 'https://ca.kontur.ru/' },
    { label: 'Статус', value: 'Не является доверенным лицом УЦ ФНС', status: true }
  ],
  marketComparison: {
    period: 'Янв–июнь 2025 → Янв–июнь 2026',
    kpis: [
      { label: 'Выпущено КЭП', value: '423 → 459 тыс.', note: '+36 тыс. (+8,5%)' },
      { label: 'Место среди всех УЦ', value: '№ 6 → № 5', note: '+1 позиция' },
      { label: 'Доля среди коммерческих УЦ', value: '13,1% → 12,6%', note: '−0,5 п.п.' }
    ],
    growth: [
      { id: 'total', label: 'Весь рынок', value: 19.4, display: '+19,4%' },
      { id: 'commercial', label: 'Коммерческие УЦ', value: 12.7, display: '+12,7%' },
      { id: 'kontur', label: 'Контур', value: 8.5, display: '+8,5%' }
    ],
    conclusion: 'Контур увеличил выпуск КЭП на 8,5%, однако рос медленнее коммерческих УЦ (+12,7%) и рынка в целом (+19,4%). Несмотря на повышение позиции в рейтинге, доля Контура среди коммерческих УЦ сократилась с 13,1% до 12,6%.',
    categories: {
      title: 'КЭП по категориям',
      tooltip: 'Данные внутреннего продуктового учёта Контура, без НЭП и DSS. КЭП физлиц включают сертификаты сотрудников организаций. КЭП ФНС — сертификаты руководителей и ИП, оформленные с помощью Контура и выпускаемые УЦ ФНС. Показатели используются как внутренний продуктовый срез и могут отличаться от публичной рыночной статистики по периметру учёта.',
      caption: 'Поквартальная динамика 2026 · внутренние продуктовые данные Контура',
      sourceNote: 'Данные за январь–сентябрь 2026, без НЭП и DSS.',
      series: [
        { id: 'individuals', label: 'КЭП физлиц', description: 'включая сотрудников организаций', values: [216756, 226359, 339128], changes: ['—', '+4,4%', '+49,8%'] },
        { id: 'fns', label: 'КЭП ФНС', description: 'сертификаты руководителей и ИП, оформленные с помощью Контура', values: [52172, 61490, 69190], changes: ['—', '+17,9%', '+12,5%'] }
      ],
      total: { label: 'Всего', values: [268928, 287849, 408318], changes: ['—', '+7,0%', '+41,9%'] },
      periods: ['I кв. 2026', 'II кв. 2026', 'III кв. 2026'],
      conclusion: 'В III квартале основной прирост обеспечили КЭП физлиц: +112,8 тыс. (+49,8%) к предыдущему кварталу. Количество оформленных КЭП ФНС увеличилось на 7,7 тыс. (+12,5%).'
    },
    scale: [
      {
        label: 'Клиентская база',
        value: '3,1 млн+',
        note: '2026 · все клиенты экосистемы',
        infoEmbedded: {
          before: 'Клиенты всей экосистемы Контура, использующие различные продукты компании. Это не количество клиентов УЦ. Методика подсчёта не раскрыта. ',
          source: { href: 'https://kontur.ru/about' },
          linkText: 'Данные с сайта Контура'
        },
        sources: [
          { label: 'Сайт Контура ↗', href: 'https://kontur.ru/about' }
        ]
      },
      {
        label: 'Выручка компании',
        value: '44,2 млрд ₽',
        rawValue: 44.187,
        note: '2025',
        info: 'Сумма выручки двух компаний: АО «ПФ „СКБ Контур“» — около 40,3 млрд ₽; ООО «Сертум-Про» — около 3,9 млрд ₽. Общая выручка по всем продуктам и услугам, не только КЭП. Внутригрупповые расчёты не исключены.',
        source: { label: 'ГИР БО ФНС России ↗', href: 'https://bo.nalog.gov.ru/' }
      },
      {
        label: 'Сеть выдачи',
        value: '6 000+',
        note: 'центров обслуживания',
        infoEmbedded: {
          before: 'На сайте УЦ Контура заявлено более 6 000 центров обслуживания. В публикации компании за январь 2025 года аналогичный масштаб указан для офисов выдачи сертификатов ЭП. Точная актуальная структура сети не раскрыта. ',
          source: { href: 'https://ca.kontur.ru/systems/obmosreg' },
          linkText: 'Сайт УЦ Контура',
          after: '; ',
          extraSources: [
            { href: 'https://kontur.ru/press/news/54820-uc_kontura_vypustil_18_mln_sertifikatov', text: 'официальная публикация Контура', after: '.' }
          ]
        },
        sources: [
          { label: 'Сайт УЦ Контура ↗', href: 'https://ca.kontur.ru/systems/obmosreg' },
          { label: 'Официальная публикация Контура ↗', href: 'https://kontur.ru/press/news/54820-uc_kontura_vypustil_18_mln_sertifikatov' }
        ]
      }
    ]
  },
  positioningV2: {
    positioning: {
      text: 'Коммерческий УЦ для частных лиц и организаций, сочетающий выпуск электронной подписи с сопровождением её использования и корпоративными решениями для работы с КЭП и МЧД.',
      source: { href: 'https://ca.kontur.ru/' }
    },
    value: {
      text: 'Помощь с получением и настройкой КЭП, чтобы быстрее начать работать с отчётностью, торгами и ЭДО. Для организаций — сокращение ручной работы при выпуске подписей сотрудников и контроле их полномочий.',
      source: { href: 'https://ca.kontur.ru/' },
      differentiation: 'Для руководителей и ИП КЭП бесплатно выпускает УЦ ФНС, поэтому коммерческое предложение строится на сопровождении и удобстве работы с подписью. В корпоративном сегменте дополнительные возможности монетизации создают КЭП сотрудников, МЧД и сервисы управления.'
    },
    segments: [
      {
        title: 'Физлица и самозанятые',
        text: 'КЭП для госуслуг, личных документов и сделок с недвижимостью. Самозанятые выделены как аудитория, но без отдельного тарифа.',
        source: { href: 'https://ca.kontur.ru/certificate/51' }
      },
      {
        title: 'Руководители организаций и ИП',
        text: 'Помощь с КЭП УЦ ФНС для отчётности и торгов. Получение — в ФНС или через доверенное лицо «Аналитический центр».',
        sources: [
          { href: 'https://ca.kontur.ru/certificate/fns' },
          { href: 'https://ca.kontur.ru/sc-certificates-fns' }
        ]
      },
      {
        title: 'Сотрудники организаций',
        text: 'КЭП физлица для подписания от имени компании с МЧД. Тарифы для ЭДО, отчётности, торгов и мобильной подписи.',
        sources: [
          { href: 'https://ca.kontur.ru/' },
          { href: 'https://ca.kontur.ru/podpis-dlya-glavbuha' }
        ]
      },
      {
        title: 'Организации с массовым выпуском',
        text: 'КЦР для централизованного выпуска, продления и отзыва КЭП сотрудников силами организации.',
        sources: [
          { href: 'https://ca.kontur.ru/korporativnim-klientam' },
          { href: 'https://ca.kontur.ru/korporativnim-klientam/vipusk' }
        ]
      }
    ],
    scenarios: [
      {
        title: 'КЭП для логистики',
        text: 'Электронная подпись и МЧД для подписания электронных перевозочных документов.',
        sources: [
          { href: 'https://ca.kontur.ru/articles/83753-elektronnaya_podpis_i_mchd_dlya_podpisaniya_etrn' },
          { href: 'https://ca.kontur.ru/articles/84894-elektronnaya_podpis_i_mchd_dlya_gruzoperevozchika' }
        ]
      },
      {
        title: 'ЭП для торгов',
        text: 'Специализированные тарифы для электронных закупок и торгов с экспертным сопровождением.',
        sources: [
          { href: 'https://ca.kontur.ru/articles/elektronnaya-podpis-dlya-torgov' },
          { href: 'https://ca.kontur.ru/systems/onlinecontract' }
        ]
      },
      { title: 'ЭП для АлкоЕГАИС', text: 'Специализированные тарифы для работы в системе учёта оборота алкогольной продукции.', source: { href: 'https://ca.kontur.ru/systems/egais' } },
      { title: 'КЭП для кадастровых инженеров', text: 'Сертификат с отметкой о профессии для подписания межевых и технических планов и работы с Росреестром.', source: { href: 'https://ca.kontur.ru/ep-kadastrovyi-injener' } },
      { title: 'ЭП для адвокатов', text: 'КЭП для подачи судебных документов через «Мой арбитр», ГАС «Правосудие» и другие судебные системы.', source: { href: 'https://ca.kontur.ru/podpis-dlya-advokata' } },
      { title: 'КЭП для главных бухгалтеров', text: 'Предложение КЭП физлица и МЧД для сдачи отчётности и подписания документов компании.', source: { href: 'https://ca.kontur.ru/podpis-dlya-glavbuha' } }
    ],
    advantages: [
      { title: 'Продуманные сервисы', text: 'Управление сертификатами и МЧД в браузере или через API.', source: { href: 'https://ca.kontur.ru/' } },
      { title: 'Работаем быстро', text: 'Использование подписи сразу после выпуска и онлайн-перевыпуск при наличии действующего сертификата.', source: { href: 'https://ca.kontur.ru/' } },
      { title: 'Помогаем в торгах и отчётности', text: 'Экспертная поддержка при работе на электронных площадках, порталах отчётности и с МЧД.', source: { href: 'https://ca.kontur.ru/podpis-dlya-glavbuha' } },
      { title: 'Заботимся 24/7', text: 'Круглосуточная помощь в чате и по телефону, автонастройка компьютера.', source: { href: 'https://ca.kontur.ru/' } }
    ],
    trust: [
      {
        value: '20 млн',
        label: 'выданных электронных подписей',
        infoEmbedded: {
          before: 'Накопительный выпуск сертификатов ЭП. Разбивка по видам сертификатов не раскрыта. Источник: ',
          linkText: 'сайт УЦ',
          after: '.',
          source: { href: 'https://ca.kontur.ru/' }
        }
      },
      {
        value: '23 года',
        label: 'работы на рынке'
      },
      {
        value: '597',
        label: 'госпорталов, информационных систем и ЭТП',
        infoEmbedded: {
          before: 'Госпорталы, государственные информационные системы и торговые площадки, принимающие ЭП. Методика подсчёта не раскрыта. Источник: ',
          linkText: 'сайт УЦ',
          after: '.',
          source: { href: 'https://ca.kontur.ru/about' }
        }
      }
    ],
    clients: {
      label: 'НАМ ДОВЕРЯЮТ',
      items: [
        { name: 'Группа Б1', product: 'Корпоративный центр регистрации', confirmation: 'Выпуск сертификатов КЭП и централизованный контроль сроков их действия.', case: 'Сократили выпуск сертификатов до двух часов с КЦР.', period: 'не указан в источнике', source: { href: 'https://ca.kontur.ru/responses' } },
        { name: 'Hilti Russia', product: 'Корпоративный центр регистрации и API КЦР', confirmation: 'Корпоративный выпуск сертификатов и интеграция процессов с внутренними системами компании.', period: 'не указан в источнике', source: { href: 'https://ca.kontur.ru/articles/84710-sokratili_oformlenie_i_poluchenie_sertifikatov' } },
        { name: 'РЖД Бизнес Актив', product: 'Корпоративный центр регистрации', confirmation: 'Выпуск сертификатов для региональных сотрудников без посещения офиса УЦ.', period: 'не указан в источнике', source: { href: 'https://ca.kontur.ru/articles/84660-dostupen_vypusk_sertifikatov_elektronnyh_podpisey' } },
        { name: 'Солар Секьюрити', legalName: 'ООО «СОЛАР СЕКЬЮРИТИ»', product: 'Корпоративный центр регистрации', confirmation: 'Выпуск сертификатов сотрудников на рабочих местах и централизованный контроль их жизненного цикла.', period: 'не указан в источнике', source: { href: 'https://ca.kontur.ru/articles/84717-vydavali_kep_na_rabochih_mestah_za_15_minut' } },
        { name: 'Стройтранснефтегаз', product: 'Корпоративный центр регистрации', confirmation: 'Централизованный выпуск сертификатов.', case: 'В историческом кейсе описано увеличение числа сертификатов в три раза за первый год использования КЦР.', period: 'исторический кейс; календарный период не указан', source: { href: 'https://ca.kontur.ru/articles/84723-uvelichili_kolichestvo_sertifikatov_ep' } }
      ]
    }
  },
  productsV2: {
    baseNoteEmbedded: {
      before: 'Публичные цены проверены 22.10.2026. Источники: ',
      linkText: 'руководители и ИП',
      source: { href: 'https://ca.kontur.ru/certificate/fns' },
      after: ' ·',
      extraSources: [
        { text: 'сотрудники', href: 'https://ca.kontur.ru/certificate/employees', after: ' ·' },
        { text: 'физлиц', href: 'https://ca.kontur.ru/certificate/private', after: '.' }
      ]
    },
    baseOffers: [
      {
        role: 'Руководитель / ИП',
        price: '4 000 ₽',
        meta: '15 месяцев · 4 варианта',
        detailLabel: 'Вариант',
        tariffs: [
          { name: 'Для базовых задач', price: '4 000 ₽ / 15 мес.', includes: ['Сопровождение получения бесплатной КЭП УЦ ФНС', 'управление сертификатами', 'автонастройка и поддержка'] },
          { name: 'Для торгов', price: '5 900 ₽ / 15 мес.', includes: ['Базовые возможности', 'консультации по участию в торгах'] },
          { name: 'Универсальная', price: '7 900 ₽ / 15 мес.', includes: ['Расширенное сопровождение', 'торги', 'отчётность', 'возможность приобретения доступов к ЭТП'] },
          { name: 'Универсальная 2.0', price: '15 500 ₽ / 30 мес.', includes: ['Два сертификата КЭП УЦ ФНС по 15 месяцев. Второй можно оформить онлайн, если первый заканчивается или требуется его замена. Повторная оплата пакета не нужна.'] }
        ]
      },
      {
        role: 'Сотрудник',
        price: '4 000 ₽',
        meta: '12 месяцев · 4 варианта',
        detailLabel: 'Вариант',
        tariffs: [
          { name: 'Для базовых задач', price: '4 000 ₽ / 12 мес.', includes: ['КЭП физлица', 'управление сертификатами организации', 'настройка и поддержка'] },
          { name: 'Для торгов', price: '6 900 ₽ / 12 мес.', includes: ['КЭП сотрудника', 'экспертное сопровождение участия в торгах'] },
          { name: 'Универсальная', price: '7 900 ₽ / 12 мес.', includes: ['Расширенный набор сценариев', 'консультации по торгам', 'три перевыпуска по условиям тарифа'] },
          { name: 'Мобильная подпись', price: '4 000 ₽ / 12 мес.', includes: ['Подписание со смартфона', 'поддерживаемые мобильные сервисы Контура'] }
        ]
      },
      {
        role: 'Физлицо',
        price: '2 400 ₽',
        meta: '12 месяцев · 2 варианта',
        detailLabel: 'Вариант',
        tariffs: [
          { name: 'Для личных целей', price: '2 400 ₽ / 12 мес.', includes: ['КЭП для личных документов', 'Росреестра и других личных задач', 'настройка и поддержка'] },
          { name: 'Подписка на 24 месяца', price: '4 400 ₽ / 24 мес.', includes: ['КЭП для личных задач', 'неограниченный перевыпуск в течение двух лет по условиям тарифа'] }
        ]
      }
    ],
    otherOffers: [
      {
        title: 'Контур.Доверенность',
        price: 'Стоимость: от 1 566 ₽',
        description: 'Создание и управление МЧД с пакетной оплатой по количеству доверенностей. Для интеграции предусмотрены отдельные API-лицензии.',
        meta: '6 пакетов + API',
        detailLabel: 'Пакет / тариф',
        tariffs: [
          { name: '1 МЧД', price: '1 566 ₽', includes: ['Одна доверенность'] },
          { name: '2 МЧД', price: '2 610 ₽', includes: ['Две доверенности в пакете'] },
          { name: '3 МЧД', price: '3 298 ₽', includes: ['Пакет из трёх МЧД'] },
          { name: '5 МЧД', price: '4 698 ₽', includes: ['Пакет из пяти МЧД'] },
          { name: '10 МЧД', price: '7 925 ₽', includes: ['Пакет из десяти МЧД'] },
          { name: 'Безлимит', price: '49 851 ₽', includes: ['Выпуск МЧД без ограничения количества по условиям тарифа'] },
          { name: 'API — Основной', price: '155 000 ₽ / год', includes: ['Интеграция операций с МЧД в информационную систему'] },
          { name: 'API + SDK — Расширенный', price: '191 000 ₽ / год', includes: ['API и инструменты интеграции, включая SDK'] }
        ]
      },
      {
        title: 'Корпоративный центр регистрации',
        price: 'Стоимость: от 20 000 ₽/год',
        description: 'Корпоративный выпуск и централизованное управление сертификатами сотрудников. Возможности зависят от выбранного тарифа.',
        meta: '4 тарифа + модификатор МЧД',
        detailLabel: 'Тариф',
        tariffs: [
          { name: 'Стартовый', price: '20 000 ₽ / год', includes: ['1 приглашённый пользователь для работы с сертификатами; доступ администратора'] },
          { name: 'Стандартный', price: '34 000 ₽ / год', includes: ['2 приглашённых пользователя; доступ администратора'] },
          { name: 'Корпоративный', price: '54 000 ₽ / год', includes: ['Без ограничений по числу приглашённых пользователей; настройка прав и доступа к организациям'] },
          { name: 'Корпоративный +', price: '80 000 ₽ / год', includes: ['Возможности Корпоративного тарифа и управление МЧД: проверка полномочий и контроль сроков доверенностей'] },
          { name: 'Модификатор «Управление МЧД»', price: '+16 000 ₽', includes: ['Добавляет работу с МЧД к Стартовому, Стандартному и Корпоративному тарифам'] }
        ]
      },
      {
        title: 'Контур.Крипто',
        price: 'Стоимость: платные тарифы от 2 499 ₽/год',
        description: 'Подписание и проверка документов с ЭП в браузере. Предусмотрены бесплатный тариф, индивидуальная подписка и командная работа.',
        meta: '3 тарифа',
        detailLabel: 'Тариф',
        tariffs: [
          { name: 'Бесплатный', price: 'Бесплатно', includes: ['29 операций за 90 дней', 'базовое подписание и проверка'] },
          { name: 'Премиум', price: '2 499 ₽ / год', includes: ['Безлимит операций для одного пользователя'] },
          { name: 'Командный', price: 'от 7 999 ₽ / год', includes: ['Возможности Премиума для команды', 'централизованное управление пользователями'] }
        ]
      }
    ],
    addons: [],
    promotions: [
      {
        label: 'СПЕЦПРЕДЛОЖЕНИЕ',
        title: 'Универсальная КЭП + сервисы Контура в подарок',
        value: '7 900 ₽',
        description: 'Для ИП и ООО младше года: сопровождение получения КЭП ФНС и 3 месяца доступа к сервисам Контура в подарок. Срок окончания предложения не указан.'
      },
      {
        label: 'СПЕЦПРЕДЛОЖЕНИЕ',
        title: 'КЭП + МЧД',
        value: 'от 4 624 ₽',
        valueInfo: {
          before: 'Обнаружены расхождения цен на «КЭП + МЧД»: ',
          linkText: 'для главбухов',
          source: { href: 'https://ca.kontur.ru/podpis-dlya-glavbuha' },
          after: ' — от 4 624 ₽,',
          extraSources: [
            { text: 'для сотрудников', href: 'https://ca.kontur.ru/certificate/employees', after: ' — 7 900 ₽, а при переходе по' },
            {
              text: 'Подробнее',
              href: 'https://kontur-ep.ru/kep-mchd',
              after: ' — от 5 566 ₽. Причины различий в ценах и комплектациях не поясняются.',
              observedAt: '2026-10-22',
              observation: 'Цена обнаружена при переходе пользователя 22.10.2026; временный hashtoken из пользовательской ссылки не используется.'
            }
          ]
        },
        description: 'Базовый комплект на 12 месяцев: КЭП сотрудника и МЧД для подписания документов от имени организации.'
      }
    ],
    analysis: 'Несколько уровней монетизации — сопровождение КЭП, расширенные тарифы, пакеты МЧД и корпоративные лицензии — создают возможности для дополнительных продаж. Широкая линейка охватывает задачи от разового подписания до массового выпуска, но пересечения тарифов и опций могут усложнять выбор и оценку итоговой стоимости.'
  },
  salesV2: {
    purchaseModel: [
      {
        label: 'Первичный выпуск',
        value: 'Гибридный',
        note: 'Клиент самостоятельно оформляет заказ онлайн или через менеджера. КЭП физлица можно выпустить без посещения офиса, если заявление подписано подходящей действующей КЭП и данные успешно прошли проверку в госсистемах. В остальных случаях может потребоваться очная идентификация.'
      },
      {
        label: 'Продление',
        value: 'Онлайн',
        note: 'КЭП физлица можно продлить в личном кабинете при наличии действующего сертификата и неизменности персональных данных. Руководители и ИП могут дистанционно перевыпустить КЭП ФНС при выполнении требований ФНС. Для сотрудников предусмотрена заявка на продление.'
      },
      {
        label: 'Оплата',
        value: 'Онлайн · по счёту',
        note: 'После самостоятельного оформления заказа доступны оплата картой, через СБП, интернет-банк или по выставленному счёту. Участие менеджера для выставления счёта не требуется.'
      }
    ],
    channels: [
      'Прямые продажи',
      'Самостоятельная онлайн-покупка',
      'Партнёрский канал',
      'Реферальное привлечение'
    ],
    partnerModel: {
      label: 'Партнерская модель',
      value: 'Официальные представители · реферальная программа',
      note: 'Официальные представители привлекают клиентов и продают продукты Контура; сервисные центры участвуют в выдаче КЭП. Реферальные партнёры привлекают новых клиентов по ссылке или через счёт в партнёрском кабинете. Вознаграждение за КЭП — 10% от суммы без НДС.'
    },
    analysis: 'Контур снижает зависимость продажи КЭП от менеджера и очного обслуживания: заказ оформляется онлайн, а для части клиентов доступен выпуск без посещения офиса. Партнёрская и реферальная модели расширяют дистрибуцию за пределы собственных каналов продаж.'
  },
  journeyV2: {
    researchContext: {
      contextLabel: 'Консультация и контрольная покупка не проводились',
      status: 'Контрольная покупка не проводилась',
      statusLabel: 'Путь не проверен',
      statusTone: 'unverified',
      source: 'Внутренняя проверка онлайн-заказа КЭП физлица, 26.10.2026'
    },
    journeyStages: []
  },
  functionalityV2: {
    user: {
      personalAccount: {
        status: 'available',
        description: 'Заполнение и отслеживание заявок, просмотр действующих и архивных сертификатов и сроков их действия, запуск перевыпуска.',
        sources: [
          { label: 'Работа с сертификатами организации ↗', href: 'https://support.kontur.ru/ca/80916-rabota_s_sertifikatami_organizacii' }
        ]
      },
      remoteScenarios: {
        status: 'conditional',
        description: 'КЭП физлица можно выпустить и перевыпустить без визита, если заявление и запрос подписаны действующей КЭП с совпадающими ФИО, СНИЛС и ИНН, а данные успешно прошли проверку в государственных системах.',
        sources: [
          { label: 'Выпуск нового сертификата КЭП ↗', href: 'https://support.kontur.ru/ca/38743-vypusk_novogo_sertifikata_kep' },
          { label: 'Обновление сертификата КЭП ↗', href: 'https://support.kontur.ru/ca/38744-obnovlenie_sertifikata_kep' }
        ]
      },
      mobileSignature: {
        status: 'conditional',
        solutionName: 'Контур.Подпись',
        description: 'Подписание со смартфона без токена в поддерживаемых сервисах Контура. Альтернативный сценарий — с NFC-токеном Рутокен ЭЦП 3.0 в совместимых мобильных приложениях.',
        sources: [
          { label: 'Мобильная ЭП без токена ↗', href: 'https://kontur.ru/press/news/85817-udostoveryayushchiy_centr_pri_uchastii_kriptopro' },
          { label: 'Мобильная ЭП через NFC ↗', href: 'https://kontur.ru/press/news/86553-podpisyvat_dokumenty_na_telefone_s_pomoshchyu_nfc_tokenov' }
        ]
      }
    },
    organization: {
      certificateManagement: {
        status: 'available',
        solutionName: 'Корпоративный центр регистрации (КЦР)',
        description: 'Массовый выпуск КЭП и НЭП сотрудникам на рабочих местах, управление заявками, контроль сроков, перевыпуск и отзыв сертификатов через корпоративных администраторов.',
        sources: [
          { label: 'Корпоративный выпуск сертификатов ↗', href: 'https://ca.kontur.ru/korporativnim-klientam/vipusk' }
        ]
      },
      apiIntegrations: {
        status: 'available',
        description: 'API КЦР автоматизирует создание заявок на КЭП из корпоративных систем, отслеживание статусов, обновление и отзыв сертификатов. API Контур.Доверенности — операции с МЧД.',
        sources: [
          { label: 'API КЦР ↗', href: 'https://ca.kontur.ru/korporativnim-klientam/api' },
          { label: 'API Контур.Доверенности ↗', href: 'https://kontur.ru/mchd/api' }
        ]
      },
      mchd: {
        status: 'available',
        solutionName: 'Контур.Доверенность',
        description: 'Создание, подписание, регистрация, отзыв и проверка МЧД. В КЦР контроль доверенностей и полномочий доступен на тарифе «Корпоративный +» или с модификатором «Управление МЧД».',
        sources: [
          { label: 'Возможности Контур.Доверенности ↗', href: 'https://support.kontur.ru/mchd/38893-vozmozhnosti_mchd' },
          { label: 'Условия функций МЧД в КЦР ↗', href: 'https://ca.kontur.ru/korporativnim-klientam' }
        ]
      }
    },
    focus: 'Контур объединяет мобильное подписание без токена и через NFC с корпоративным управлением КЭП и МЧД: КЦР и API встраивают выпуск и обслуживание сертификатов в рабочие процессы организаций.'
  },
  events: [
    {
      date: 'ИЮН 2026',
      eventDate: '2026-06-26',
      tags: ['НОВЫЙ СЦЕНАРИЙ'],
      title: 'NFC-подписание для сотрудников',
      summary: 'УЦ Контура и «Актив» расширили мобильное подписание через NFC-токен на сотрудников организаций. Ранее сценарий был доступен руководителям и ИП.',
      details: 'Для подписания используются Контур.Диадок, Контур.Подпись и Рутокен ЭЦП 3.0 NFC. Сертификаты сотрудников можно оформить через УЦ Контура или Корпоративный центр регистрации.',
      whyItMatters: 'Контур расширяет мобильное подписание на корпоративный сегмент, сохраняя аппаратное хранение ключа. Усиливается связь услуг УЦ с Диадоком.',
      sources: [{ shortLabel: 'Контур', label: 'Контур — NFC-подписание для сотрудников ↗', href: 'https://kontur.ru/press/news/86553-podpisyvat_dokumenty_na_telefone_s_pomoshchyu_nfc_tokenov' }]
    },
    {
      date: 'ИЮН 2026',
      eventDate: '2026-06-03',
      tags: ['НОВЫЙ СЦЕНАРИЙ'],
      title: '«Госключ» появился в API Диадока',
      summary: 'Диадок добавил в API подписание через «Госключ». Сотрудники могут подписывать документы со смартфона без токена в интеграционных решениях.',
      details: 'С марта 2026 года подписание через «Госключ» доступно в веб-интерфейсе Диадока, с июня — через API.',
      caveat: 'Сертификат выпускается в «Госключе», а не в УЦ Контура.',
      whyItMatters: '«Госключ» расширяет сценарии мобильного подписания в Диадоке и может частично замещать спрос на платные сертификаты в поддерживаемых сценариях.',
      sources: [
        { shortLabel: 'Диадок', label: 'Диадок — «Госключ» через API ↗', href: 'https://www.diadoc.ru/articles/86081-gosklyuch_v_api_diadoka' },
        { label: 'Диадок — подписание через «Госключ» ↗', href: 'https://www.diadoc.ru/articles/84046-dokumenty_iz_diadoka' }
      ]
    },
    {
      date: 'МАЙ 2026',
      eventDate: '2026-05-21',
      tags: ['ПРОДУКТ'],
      title: 'Мобильная КЭП без токена',
      summary: 'УЦ Контура совместно с КриптоПро внедрил электронную подпись на смартфоне без физического токена через приложение Контур.Подпись.',
      details: 'Решение использует технологию «КриптоПро Ключ». На момент запуска подписание поддерживалось в мобильном Диадоке, сервисах Контур.Банка и Контур.Недвижимости.',
      whyItMatters: 'Контур развивает альтернативу КЭП на аппаратном носителе и расширяет мобильное подписание внутри собственной экосистемы.',
      sources: [{ shortLabel: 'Контур', label: 'Контур — мобильная подпись с КриптоПро ↗', href: 'https://kontur.ru/press/news/85817-udostoveryayushchiy_centr_pri_uchastii_kriptopro' }]
    },
    {
      date: 'МАЙ 2026',
      eventDate: '2026-05-08',
      tags: ['НОВЫЙ КАНАЛ'],
      title: 'Онлайн-покупка тарифа «1 МЧД»',
      summary: 'Контур.Доверенность запустила самостоятельную покупку тарифа на одну МЧД без обращения к менеджеру.',
      details: 'Партнёры могут направлять клиентов по реферальной ссылке; покупатель самостоятельно оформляет заказ.',
      whyItMatters: 'Продажа единичной МЧД переходит в self-service, сокращая необходимость участия менеджера. Реферальный механизм поддерживает партнёрское привлечение.',
      sources: [{ shortLabel: 'Контур', label: 'Контур — обновления Контур.Доверенности ↗', href: 'https://kontur.ru/press/news/86334-obnovleniya_v_servisah_kontura' }]
    }
  ],
  methodologyV2: {
    reading: [
      'События отобраны за 12 месяцев относительно 19 октября 2026 года; даты публикаций используются как рабочие даты изменения, если дата запуска отдельно не подтверждена.',
      'Выпуск КЭП, использование «Госключа» и продажи МЧД относятся к разным продуктовым сценариям и не суммируются в единый показатель деятельности УЦ.'
    ],
    sources: [
      { name: 'Официальные публикации Контура и Диадока', links: [
        { label: 'NFC-подписание для сотрудников ↗', href: 'https://kontur.ru/press/news/86553-podpisyvat_dokumenty_na_telefone_s_pomoshchyu_nfc_tokenov' },
        { label: '«Госключ» через API Диадока ↗', href: 'https://www.diadoc.ru/articles/86081-gosklyuch_v_api_diadoka' },
        { label: 'Подписание через «Госключ» ↗', href: 'https://www.diadoc.ru/articles/84046-dokumenty_iz_diadoka' },
        { label: 'Мобильная подпись с КриптоПро ↗', href: 'https://kontur.ru/press/news/85817-udostoveryayushchiy_centr_pri_uchastii_kriptopro' },
        { label: 'Обновления Контур.Доверенности ↗', href: 'https://kontur.ru/press/news/86334-obnovleniya_v_servisah_kontura' }
      ] },
      { name: 'Масштаб Контура', links: [
        { label: 'Сайт Контура ↗', href: 'https://kontur.ru/about' },
        { label: 'Сайт УЦ Контура ↗', href: 'https://ca.kontur.ru/systems/obmosreg' },
        { label: 'Публикация о сети выдачи ↗', href: 'https://kontur.ru/press/news/54820-uc_kontura_vypustil_18_mln_sertifikatov' }
      ] },
      { name: 'Официальный сайт и предложение УЦ Контура', links: [
        { label: 'Главная страница УЦ ↗', href: 'https://ca.kontur.ru/' },
        { label: 'О центре УЦ ↗', href: 'https://ca.kontur.ru/about' }
      ] },
      { name: 'Предложения для клиентских сегментов', links: [
        { label: 'КЭП для физлиц ↗', href: 'https://ca.kontur.ru/certificate/51' },
        { label: 'Получение КЭП УЦ ФНС ↗', href: 'https://ca.kontur.ru/certificate/fns' },
        { label: 'Сертификаты УЦ ФНС ↗', href: 'https://ca.kontur.ru/sc-certificates-fns' }
      ] },
      { name: 'Специализированные применения электронной подписи', links: [
        { label: 'КЭП и МЧД для ЭПД ↗', href: 'https://ca.kontur.ru/articles/83753-elektronnaya_podpis_i_mchd_dlya_podpisaniya_etrn' },
        { label: 'КЭП и МЧД для грузоперевозчика ↗', href: 'https://ca.kontur.ru/articles/84894-elektronnaya_podpis_i_mchd_dlya_gruzoperevozchika' },
        { label: 'ЭП для торгов ↗', href: 'https://ca.kontur.ru/articles/elektronnaya-podpis-dlya-torgov' },
        { label: 'Онлайн-контракт ↗', href: 'https://ca.kontur.ru/systems/onlinecontract' },
        { label: 'АлкоЕГАИС ↗', href: 'https://ca.kontur.ru/systems/egais' },
        { label: 'КЭП для кадастровых инженеров ↗', href: 'https://ca.kontur.ru/ep-kadastrovyi-injener' },
        { label: 'ЭП для адвокатов ↗', href: 'https://ca.kontur.ru/podpis-dlya-advokata' },
        { label: 'КЭП для главных бухгалтеров ↗', href: 'https://ca.kontur.ru/podpis-dlya-glavbuha' }
      ] },
      { name: 'Корпоративный центр регистрации', links: [
        { label: 'Решения для корпоративных клиентов ↗', href: 'https://ca.kontur.ru/korporativnim-klientam' },
        { label: 'Выпуск сертификатов сотрудникам ↗', href: 'https://ca.kontur.ru/korporativnim-klientam/vipusk' }
      ] },
      { name: 'Функциональность и корпоративный контур', links: [
        { label: 'Работа с сертификатами организации ↗', href: 'https://support.kontur.ru/ca/80916-rabota_s_sertifikatami_organizacii' },
        { label: 'Выпуск нового сертификата КЭП ↗', href: 'https://support.kontur.ru/ca/38743-vypusk_novogo_sertifikata_kep' },
        { label: 'Обновление сертификата КЭП ↗', href: 'https://support.kontur.ru/ca/38744-obnovlenie_sertifikata_kep' },
        { label: 'API КЦР ↗', href: 'https://ca.kontur.ru/korporativnim-klientam/api' },
        { label: 'API Контур.Доверенности ↗', href: 'https://kontur.ru/mchd/api' },
        { label: 'Возможности Контур.Доверенности ↗', href: 'https://support.kontur.ru/mchd/38893-vozmozhnosti_mchd' }
      ] },
      { name: 'Клиентские кейсы КЦР', links: [
        { label: 'Кейсы УЦ Контура ↗', href: 'https://ca.kontur.ru/responses' },
        { label: 'Hilti Russia ↗', href: 'https://ca.kontur.ru/articles/84710-sokratili_oformlenie_i_poluchenie_sertifikatov' },
        { label: 'РЖД Бизнес Актив ↗', href: 'https://ca.kontur.ru/articles/84660-dostupen_vypusk_sertifikatov_elektronnyh_podpisey' },
        { label: 'ООО «СОЛАР СЕКЬЮРИТИ» ↗', href: 'https://ca.kontur.ru/articles/84717-vydavali_kep_na_rabochih_mestah_za_15_minut' },
        { label: 'Стройтранснефтегаз ↗', href: 'https://ca.kontur.ru/articles/84723-uvelichili_kolichestvo_sertifikatov_ep' }
      ] },
      { name: 'Официальные тарифы КЭП Контура', links: [
        { label: 'КЭП для руководителей и ИП ↗', href: 'https://ca.kontur.ru/certificate/fns' },
        { label: 'КЭП для сотрудников ↗', href: 'https://ca.kontur.ru/certificate/employees' },
        { label: 'КЭП для физлиц ↗', href: 'https://ca.kontur.ru/certificate/private' }
      ] },
      { name: 'Контур.Доверенность и API', links: [
        { label: 'Пакеты МЧД ↗', href: 'https://kontur.ru/mchd/price?p=1210' },
        { label: 'API Контур.Доверенности ↗', href: 'https://kontur.ru/mchd/api' }
      ] },
      { name: 'Корпоративный центр регистрации', links: [
        { label: 'Тарифы и возможности КЦР ↗', href: 'https://ca.kontur.ru/korporativnim-klientam' }
      ] },
      { name: 'Контур.Крипто', links: [
        { label: 'Тарифы Контур.Крипто ↗', href: 'https://crypto.kontur.ru/' }
      ] },
      { name: 'Специальные предложения УЦ', links: [
        { label: 'Универсальная КЭП и сервисы в подарок ↗', href: 'https://ca.kontur.ru/certificate/158' },
        { label: 'КЭП + МЧД для главного бухгалтера ↗', href: 'https://ca.kontur.ru/podpis-dlya-glavbuha' },
        { label: 'КЭП + МЧД: предложение после перехода ↗', href: 'https://kontur-ep.ru/kep-mchd' }
      ] },
      { name: 'Покупка и продление КЭП', links: [
        { label: 'Подбор и онлайн-оформление КЭП ↗', href: 'https://support.kontur.ru/ca/86928-podbor_tarifa' },
        { label: 'Обновление КЭП физлица ↗', href: 'https://support.kontur.ru/ca/38744-obnovlenie_sertifikata_kep' },
        { label: 'Перевыпуск КЭП ФНС ↗', href: 'https://support.kontur.ru/ca/45132-perevypusk_sertifikata_kep_v_fns' }
      ] },
      { name: 'Партнёрские и реферальные продажи', links: [
        { label: 'Партнёрская программа УЦ ↗', href: 'https://kontur.ru/partnership/online/ca' },
        { label: 'Официальные представители ↗', href: 'https://kontur.ru/partnership/sclegal' },
        { label: 'Сервисные центры ↗', href: 'https://support.kontur.ru/partner/38979-etap_2_prisvoenie_koda_partnera' },
        { label: 'Расчёт реферального вознаграждения в 2026 году ↗', href: 'https://kontur.ru/partnership/blog/85723-pravila_rascheta_voznagrazhdeniya_referalnoy_programmy' }
      ] },
      { name: 'Внутренняя проверка онлайн-заказа КЭП физлица, 26.10.2026', internal: true },
      { name: 'Официальные прайс-листы дополнительных услуг', links: [
        { label: 'Документы и прайс-листы УЦ ↗', href: 'https://ca.kontur.ru/about/documents' }
      ] }
    ]
  }
};
