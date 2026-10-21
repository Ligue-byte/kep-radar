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
      text: 'Коммерческий УЦ для частных лиц и организаций, сочетающий выпуск электронной подписи с сопровождением её использования и корпоративными сервисами управления КЭП и МЧД.',
      source: { href: 'https://ca.kontur.ru/' }
    },
    value: {
      text: 'Получение электронной подписи и помощь в её использовании: настройка компьютера, поддержка в торгах и отчётности, сервисы управления сертификатами и МЧД.',
      source: { href: 'https://ca.kontur.ru/' },
      differentiation: 'Сервисы управления КЭП и МЧД позволяют Контуру расширять продажи за пределы сертификата, а корпоративные решения — работать с потребностями всей организации.'
    },
    segments: [
      {
        title: 'Физлица и самозанятые',
        text: 'КЭП для личных документов, госуслуг, регистрации бизнеса и сделок с недвижимостью. Предложение распространяется на самозанятых.',
        source: { href: 'https://ca.kontur.ru/certificate/51' }
      },
      {
        title: 'Руководители организаций и ИП',
        text: 'Сопровождение получения КЭП УЦ ФНС через доверенное лицо «Аналитический центр» или ФНС. Кабинет организации для контроля сертификатов сотрудников и МЧД.',
        sources: [
          { href: 'https://ca.kontur.ru/certificate/fns' },
          { href: 'https://ca.kontur.ru/sc-certificates-fns' },
          { href: 'https://ca.kontur.ru/articles/81342-v_uc_novyj_lichnyj_kabinet_dlya_yurlic' }
        ]
      },
      {
        title: 'Сотрудники организаций',
        text: 'КЭП физлица для подписания документов от имени компании с МЧД. Предложения для ЭДО, отчётности и электронных торгов.',
        sources: [
          { href: 'https://ca.kontur.ru/' },
          { href: 'https://ca.kontur.ru/podpis-dlya-glavbuha' }
        ]
      },
      {
        title: 'Организации с массовым выпуском',
        text: 'Корпоративный центр регистрации для выпуска, продления и отзыва сертификатов сотрудников через администратора компании, в том числе на рабочих местах.',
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
          before: 'Накопительный показатель, заявленный УЦ Контура. Не является объёмом выпуска КЭП за один год. Разбивка по типам подписей и методика подсчёта не раскрыты. Источник: ',
          linkText: 'УЦ Контура',
          after: '.',
          source: { href: 'https://ca.kontur.ru/about' }
        }
      },
      {
        value: '23 года',
        label: 'работы на рынке',
        infoEmbedded: {
          before: 'Заявленный УЦ Контура срок работы на рынке. Источник: ',
          linkText: 'УЦ Контура',
          after: '.',
          source: { href: 'https://ca.kontur.ru/about' }
        }
      },
      {
        value: '597',
        label: 'госпорталов, информационных систем и ЭТП',
        infoEmbedded: {
          before: 'Заявленный УЦ охват систем, принимающих его сертификаты: госпорталы и государственные информационные системы, федеральные площадки госзакупок, коммерческие и банкротные торги. На странице «О центре» указано 597 площадок, на более ранней странице для адвокатов — 578. Использовано значение актуальной основной витрины. Методика подсчёта не раскрыта. Источники: ',
          linkText: 'УЦ Контура',
          after: ';',
          source: { href: 'https://ca.kontur.ru/about' },
          extraSources: [{ text: 'ЭП для адвокатов', href: 'https://ca.kontur.ru/podpis-dlya-advokata', after: '.' }]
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
        { label: 'Сертификаты УЦ ФНС ↗', href: 'https://ca.kontur.ru/sc-certificates-fns' },
        { label: 'Кабинет организации ↗', href: 'https://ca.kontur.ru/articles/81342-v_uc_novyj_lichnyj_kabinet_dlya_yurlic' }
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
      { name: 'Клиентские кейсы КЦР', links: [
        { label: 'Кейсы УЦ Контура ↗', href: 'https://ca.kontur.ru/responses' },
        { label: 'Hilti Russia ↗', href: 'https://ca.kontur.ru/articles/84710-sokratili_oformlenie_i_poluchenie_sertifikatov' },
        { label: 'РЖД Бизнес Актив ↗', href: 'https://ca.kontur.ru/articles/84660-dostupen_vypusk_sertifikatov_elektronnyh_podpisey' },
        { label: 'ООО «СОЛАР СЕКЬЮРИТИ» ↗', href: 'https://ca.kontur.ru/articles/84717-vydavali_kep_na_rabochih_mestah_za_15_minut' },
        { label: 'Стройтранснефтегаз ↗', href: 'https://ca.kontur.ru/articles/84723-uvelichili_kolichestvo_sertifikatov_ep' }
      ] }
    ]
  }
};
