import json, pathlib, hashlib, copy, datetime

P = pathlib.Path(__file__).parent
BASE = json.loads((P/'baseline-profiles.json').read_text('utf-8-sig'))
ASOF = '2026-12-03'
sources = {}
for f in P.glob('*retrieval.json'):
    if f.name == 'retrieval.json':
        continue
    for r in json.loads(f.read_text('utf-8-sig')):
        sources[r['id']] = dict(r, provenance=f.name)
for k,r in sources.items():
    candidates = [P/(k+'.html'), P/(k+'.pdf')]
    file = next((f for f in candidates if f.exists()), None)
    if file:
        r['file'] = file.name
        r['actualSha256'] = hashlib.sha256(file.read_bytes()).hexdigest()
        r['hashMatchesRetrieval'] = r.get('sha256') == r['actualSha256']

web = [
    {'id':'astral_doki_help_resume','url':'https://astral.ru/help/doki/rabota-s-epd/mobilnoe-prilozhenie-dlya-voditelya/','documentDate':'2026-09-15','locator':'основной текст статьи, до содержания разделов','finding':'Документация рекомендует токены Рутокен кроме TLS; при USB/OTG дополнительное ПО на смартфон не требуется.'},
    {'id':'astral_doki_add_resume','url':'https://astral.ru/help/doki/rabota-s-epd/mobilnoe-prilozhenie-dlya-voditelya/podpisanie-dokumentov-v-mobilnom-prilozhenii/dobavlenie-sertifikata-s-tokena-v-prilozhenie/','documentDate':'2026-09-25','locator':'основной текст статьи до комментариев и глобальной навигации','finding':'Поддерживаются сертификаты на NFC-токене или смарт-карте, а также USB/OTG; сертификат добавляется в профиль. Для сертификата физлица нужна МЧД.'},
    {'id':'astral_doki_sign_resume','url':'https://astral.ru/help/doki/rabota-s-epd/mobilnoe-prilozhenie-dlya-voditelya/podpisanie-dokumentov-v-mobilnom-prilozhenii/podpisanie-dokumenta-sertifikatom-s-tokena/','documentDate':'2026-09-25','locator':'основной текст статьи, шаги подписания XML','finding':'Есть самостоятельная инструкция подписания документа с токеном в ЭПД Доки через NFC или USB/OTG. Для физлица требуется МЧД в профиле.'},
    {'id':'astral_1cepd_resume','url':'https://astral.ru/products/1c-epd/','documentDate':None,'locator':'Мобильное приложение / Для водителей, медиков и диспетчеров','finding':'Официальный лендинг называет мобильные приложения Android/iOS и подписание с Рутокен через NFC. Это не матрица совместимости конкретного SKU.'},
    {'id':'taxcom_epd_webinar_resume','url':'https://taxcom.ru/baza-znaniy/perevozochnye-dokumenty/novosti/takskom-i-mintsifry-rf-rasskazhut-o-rabote-s-epd-i-podpisanii-cherez-gosklyuch/','documentDate':'2026-11-26','locator':'основной текст новости','finding':'Анонс бесплатного совместного вебинара Такскома и Минцифры на 07.12.2026, 11:00–12:30; нужна регистрация. Спикер Сергей Жуков назван руководителем отдела внедрения продуктов. На 03.12 это будущее мероприятие.'},
    {'id':'taxcom_ural_resume','url':'https://taxcom.ru/baza-znaniy/perevozochnye-dokumenty/novosti/takskom-podelilsya-resheniyami-dlya-tsifrovizatsii-perevozok-na-translogistica-ural-2026/','documentDate':'2026-11-03','locator':'основной текст новости','finding':'Отчёт о мероприятии 27–29.10.2026 в Екатеринбурге. Ольга Шешукова выступила на сессии по ЭДО в логистике; представлены Файлер, 1С-ЭПД, Такском-Транспорт.'},
]
for r in web:
    r.update(checkedAt=ASOF, provenance='Новая проверка через web.run в этом проходе. Это извлечение из официальной страницы, не сохранённый HTML. Дата обхода не означает дату запуска функции.', fetchStatus='readable')
    sources[r['id']] = r

def get(slug,path):
    v=BASE[slug]
    for k in path.split('.'):
        v=v[int(k)] if isinstance(v,list) else v[k]
    return copy.deepcopy(v)

proposals=[]
def proposal(id,slug,block,changes,evidence,reason,conditions=None,status='ready_for_review'):
    patches=[]
    for path,new in changes.items():
        try: old=get(slug,path)
        except (KeyError,IndexError): old=None
        patches.append({'file':'src/data/competitors.js','path':slug+'.'+path,'before':old,'after':new})
    proposals.append({'id':id,'version':1,'status':status,'approved':False,'applied':False,'page':slug,'siteLocation':'Конкуренты → '+('Такском' if slug=='taxcom' else 'Калуга Астрал')+' → '+block,'changeType':'author_proposal','exactChanges':patches,'sources':[sources[x] for x in evidence],'meaningForKontur':reason,'conditions':conditions or {}})

taxcom_promo={
 'label':'СПЕЦПРЕДЛОЖЕНИЕ',
 'title':'Скидки при открытии счёта в Альфа-Банке',
 'value':'20% на КЭП · 30% на ЭДО или ЭПД',
 'description':'При открытии нового расчётного счёта в Альфа-Банке доступно одно предложение: скидка 20% на отдельные виды КЭП либо 30% на тарифы ЭДО или ЭПД.',
 'note':'Скидка на КЭП распространяется на сертификаты для физлиц, ЕГАИС, электронных торгов и сотрудников организаций. Подключение — после подтверждения открытия счёта через менеджера. До 31 декабря 2026 года включительно.',
 'valueInfo':{'before':'Территориальные ограничения в опубликованных условиях не указаны. ', 'linkText':'Условия программы Такскома','source':{'href':sources['taxcom_alfa']['url']},'after':'.'},
 'validThrough':'2026-12-31','checkedAt':ASOF,'source':{'href':sources['taxcom_alfa']['url']}}
proposal('TAXCOM-ALFA-PROMO-20261203','taxcom','Что продает и как упаковывает → Акции и специальные предложения',{
 'productsV2.promotionsEmptyNote':None,
 'productsV2.promotions':[taxcom_promo],
 'productsV2.promotionsCheck':{'checkedAt':ASOF,'source':sources['taxcom_alfa']['url'],'validThrough':'2026-12-31','status':'active'}
},['taxcom_alfa','taxcom_alfa_nov','taxcom_promotion_old'],'Банковский канал связывает привлечение нового клиента с выбором скидки на КЭП или документооборот. Для Контура значима сопоставимость полной стоимости пакета и условия нового счёта; размер привлечённого спроса не раскрыт.',{'publishedAt':'2026-11-03','validThrough':'2026-12-31','region':'Ограничение не указано; сохранённая страница показана в контексте Свердловской области, это не доказательство региональной исключительности.','eligibility':'Новый расчётный счёт в Альфа-Банке; одно акционное предложение; скидки не суммировать.','historicalPromo':'Завершённый комплект 4 КЭП за12750 до30.11 сохраняется в истории, не объявляется действующим.'})

nfc_event={
 'date':'НОЯ 2026','eventDate':'2026-11-05','tags':['ПАРТНЕРСТВО'],
 'title':'Файлер подтвердил совместимость с NFC-токенами',
 'summary':'Такском и «Актив», производитель носителей Рутокен, подтвердили работу мобильного «Такском-Файлера» с Рутокен ЭЦП 3.0 NFC на Android и iOS.',
 'details':'По сообщению от 5 ноября компании протестировали подписание документов в мобильном «Такском-Файлере» с носителями Рутокен ЭЦП 3.0, включая NFC. Для бесконтактного сценария документация Такскома требует смартфон с NFC, сертификат с ключом в формате ФКН и приложение «Панель управления Рутокен».',
 'caveat':'Функция уже описана в профиле Radar. Новость подтверждает совместимость, но не устанавливает дату первого запуска. Дата публикации используется как рабочая дата события. КриптоПро на мобильном устройстве в этом сценарии не требуется.',
 'whyItMatters':'Подтверждённая совместимость расширяет выбор мобильного подписания в экосистеме Такскома. В сравнении с Контуром значимы конкретное приложение, носитель и требования к ключу; наличие NFC само по себе не означает одинаковый клиентский сценарий.',
 'sources':[{'label':'Такском','href':sources['taxcom_active_nfc']['url']},{'label':'Инструкция Такскома','href':sources['taxcom_support_nfc']['url']}]}
proposal('TAXCOM-NFC-EVENT-20261203','taxcom','Что меняется у Такскома',{'events': [nfc_event]+get('taxcom','events')},['taxcom_active_nfc','taxcom_support_nfc'],'Добавление подтверждения партнёрской совместимости в события без дублирования уже заполненной функциональности.',{'eventDateBasis':'Рабочая дата публикации05.11; первое внедрение неизвестно.','scope':'Не переносить фразу новости об обязательности всех ЭПД с01.09 как самостоятельный нормативный факт.'})

mobile_desc='Подписывайте КЭП с токена в мобильных приложениях Доки и 1С-ЭПД. Для Доки описаны NFC и USB/OTG; сертификату физлица для подписания от имени организации нужна МЧД в профиле сотрудника.'
nfc_desc='В ЭПД Доки документ подписывается сертификатом с NFC-токена или смарт-карты; поддерживается и USB/OTG. Документация рекомендует Рутокен, кроме TLS; исчерпывающая матрица совместимости моделей не приведена.'
mobile_sources=[{'href':sources[x]['url'],'label':'Официальная документация ↗'} for x in ['astral_signature','astral_dokimobile_actual','astral_doki_add_resume','astral_doki_sign_resume','astral_1cepd_resume']]
mobile=copy.deepcopy(get('astral','functionalityV2.user.mobileSignature'))
mobile.update(status='conditional',description=mobile_desc,comparisonNote=mobile_desc,solutionName='Доки · 1С-ЭПД',sources=mobile_sources,checkedAt=ASOF)
nfc=copy.deepcopy(get('astral','functionalityV2.user.nfc'))
nfc.update(status='conditional',description=nfc_desc,comparisonNote=nfc_desc,solutionName='ЭПД Доки · NFC-токен',sources=mobile_sources,checkedAt=ASOF)
without=copy.deepcopy(get('astral','functionalityV2.user.mobileWithoutToken'))
without.update(description='Доки поддерживает отправку документов на подписание в Госключ и «Моя подпись» ФНС. Мобильная КЭП с ключом на смартфоне, выпущенная самим УЦ «Калуга Астрал», отдельно не подтверждена.',comparisonNote='В Доки есть отправка на Госключ и «Моя подпись» ФНС; мобильная КЭП собственного УЦ без токена отдельно не подтверждена.',sources=[{'href':sources['astral_dokimobile_actual']['url'],'label':'Способы подписания в Доки ↗'}],checkedAt=ASOF)
proposal('ASTRAL-NFC-FUNCTIONALITY-20261203','astral','Что умеет продукт и корпоративный контур → Мобильная ЭП',{
 'functionalityV2.user.mobileSignature':mobile,
 'functionalityV2.user.nfc':nfc,
 'functionalityV2.user.mobileWithoutToken':without
},['astral_signature','astral_dokimobile_actual','astral_doki_help_resume','astral_doki_add_resume','astral_doki_sign_resume','astral_1cepd_resume'],'У Астрала подтверждён конкретный мобильный сценарий КЭП с токеном. Для сравнения с Контуром статус «не подтверждено» уже не передаёт доступную функциональность; собственный УЦ отделён от сторонних приложений подписи.',{'eventDate':None,'observationDate':ASOF,'documentationDate':'2026-09-25','token':'Для Доки подтверждены NFC-токен/смарт-карта и USB/OTG; рекомендованы Рутокен кромеTLS. Конкретный продаваемый SKU3100 NFC не объявлять единственно совместимым.','price':'Цена токена и тарифа КЭП не является ценой мобильного приложения; носитель и сертификат приобретаются по выбранному предложению.','comparisonFollowup':'При согласовании синхронизировать подписи в сравнении; не считать встроенный Госключ КЭП, выпущенной УЦ Астрала.'})

proposal('ASTRAL-CSP-PERPETUAL-20261203','astral','Что продает и как упаковывает → СКЗИ и носители',{
 'productsV2.addons.6.price':'4 500 ₽'
},['astral_csp'],'Сопоставимая бессрочная лицензия на одно рабочее место опубликована по другой цене. Это исправление текущего факта, а не утверждение о ноябрьском снижении.',{'tariff':'КриптоПро CSP5.0, отдельная бессрочная лицензия','composition':'Одно рабочее место, любое количество сертификатов','region':'В тарифном блоке не указан; сохранённая страница геолокализована на Каменск-Уральский. На всю РФ без оговорки не распространять.','term':'бессрочно','priceChangeDate':None,'checkedAt':ASOF})

astralpromo={
 'label':'СПЕЦПРЕДЛОЖЕНИЕ','title':'Астрал Отчет 5.0 + Астрал Доверенность',
 'value':'5 МЧД за 1 000 ₽',
 'description':'Новым и действующим клиентам «Астрал Отчет 5.0» доступно подключение «Астрал Доверенности» с пятью МЧД за 1 000 ₽ через регионального представителя.',
 'note':'Нужна оплаченная лицензия «Астрал Отчет 5.0» и заявка на подключение «Астрал Доверенности». Стоимость отчётности в 1 000 ₽ не включена. Акция указана как бессрочная; срок использования пяти МЧД в условиях не раскрыт.',
 'valueInfo':{'before':'В промо указаны старые 3 600 ₽ при отсутствии продукта отчётности; текущий базовый тариф МЧД опубликован за 4 000 ₽. Тариф вне акции по старой оговорке не пересчитывается. ', 'linkText':'Условия акции','source':{'href':sources['astral_bundlepromo']['url']},'after':'.'},
 'source':{'href':sources['astral_bundlepromo']['url']},'checkedAt':ASOF}
proposal('ASTRAL-MCHD-BUNDLE-PROMO-20261203','astral','Что продает и как упаковывает → Акции и специальные предложения',{
 'productsV2.promotionsEmptyNote':None,'productsV2.promotions':[astralpromo],
 'productsV2.promotionsCheck':{'checkedAt':ASOF,'source':sources['astral_bundlepromo']['url'],'status':'active','validThrough':None}
},['astral_discount','astral_bundlepromo','astral_promo_mchd','astral_promo_mchd2','astral_mchd'],'Связка МЧД с платной отчётностью даёт иной входной тариф, чем самостоятельный сервис. Для Контура существенны обязательная лицензия отчётности и объём пяти МЧД.',{'price':'1000 ₽ относится к подключению МЧД для клиента отчётности; цена всей отчётности не раскрыта.','eligibility':'Новый или действующий клиент Астрал Отчет5.0; оплата лицензии отчётности и заявка.','term':'В общем каталоге и разделе astral-doverennost — бессрочно; срок пяти МЧД не раскрыт.','region':'Подключение через представителя своего региона; цена не объявляется московской или единой федеральной без оговорки.','sourceConflict':'/discount/mchd/ говорит об отсутствии активных акций, но /discount/ и /discount/astral-doverennost/ ведут к действующему подробному предложению51952; явное расхождение сохранить.','eventDate':None})

newrole='Руководитель отдела внедрения продуктов Такском · ЭПД и мобильное подписание документов.'
proposal('TAXCOM-ZHUKOV-ROLE-20261203','taxcom','Публичные эксперты и клиентская репутация → Публичные представители',{
 'presenceV2.publicExperts.0.position':newrole,
 'presenceV2.publicExperts.0.source':{'href':sources['taxcom_active_nfc']['url']}
},['taxcom_active_nfc','taxcom_epd_webinar_resume'],'Актуальное название должности подтверждено двумя официальными ноябрьскими материалами; дата смены должности неизвестна.',{'observedAt':ASOF,'roleChangeDate':None})

webinar={'date':'7 дек 2026','eventDate':'2026-12-07','status':'В ПРОГРАММЕ','title':'Вебинар Такскома и Минцифры по ЭПД и Госключу','description':'Запланированы выступления Сергея Жукова и Ивана Самородова о переходе на ЭПД и демонстрация подписания через Госключ в сервисах Такскома.','source':{'label':'Такском — анонс вебинара','href':sources['taxcom_epd_webinar_resume']['url']}}
ural={'date':'27–29 окт 2026','eventDate':'2026-10-27','status':'СПИКЕР','title':'Translogistica Ural 2026','description':'Ольга Шешукова выступила на сессии по ЭДО в логистике; компания показала Файлер, 1С-ЭПД и Такском-Транспорт для подписания и обмена перевозочными документами.','source':{'label':'Такском — итоги Translogistica Ural','href':sources['taxcom_ural_resume']['url']}}
proposal('TAXCOM-PROFESSIONAL-PRESENCE-20261203','taxcom','Публичные эксперты и клиентская репутация → Профессиональное присутствие',{
 'presenceV2.events':[webinar,ural]+get('taxcom','presenceV2.events')[:2],
 'presenceV2.asOf':ASOF
},['taxcom_epd_webinar_resume','taxcom_ural_resume'],'Более свежие профильные выступления объясняют присутствие Такскома в транспортном ЭДО и мобильном подписании. Участие 07.12 остаётся будущим.',{'selection':'4 мероприятия: будущий вебинар07.12, Ural27–29.10, ТрансЛогистика22–23.09, Минцифры15.07; июньский ТПП исключается из текущей подборки как менее свежий при лимите4, история остаётся.','notSelected':'CNews13.11 — общее участие без содержательного доклада по подписи; Тольятти25.11 — консультационный стенд по отчётности; форум03.12 — есть только анонс, не подтверждать состоявшееся выступление.'})

coverage=[]
def cover(slug,block,state,check,ids=None,gap=None):
    coverage.append({'page':slug,'block':block,'checkedAt':ASOF,'status':state,'verifiedScope':check,'sourceIds':ids or [],'remainingGap':gap,'action':'Изменения не применены; см. предложения.' if state=='proposal' else 'Сохранить текущие значения и их исходные периоды; дату показателя автоматически не менять.'})
for slug in ['taxcom','astral']:
    cover(slug,'1. Профиль конкурента','partial','Юрлицо и ИНН сопоставлены с workbook-input.json; публичное предложение КЭП ФНС отделено от выпуска собственным УЦ.', ['taxcom_fns','taxcom_licenses'] if slug=='taxcom' else ['astral_fns','astral_signature'],'Свежий государственный реестр доверенных лиц ФНС и аккредитации самостоятельно в этом проходе не получен; не объявлять его проверенным по лендингу конкурента.')
    cover(slug,'2. Рыночная позиция','partial','Режим scale-only обоснован: в исходной книге нет сопоставимых объёмов КЭП/МЧД и доли обоих УЦ. Показатели клиентов экосистемы не превращены в клиентов УЦ.', ['taxcom_partners','taxcom_home'] if slug=='taxcom' else ['astral_about','astral_signature'],'Бухгалтерская отчётность2025 и свежие реестры выпуска отдельно не перечитаны. Нет основания заменять историческую выручку или период.')
    cover(slug,'3. События и изменения','proposal' if slug=='taxcom' else 'checked_with_limits','Такском: сохранённые разделы ЭП, ЭДО, ЭПД, эффективного бизнеса и отчётности проверены; новые NFC/банковские условия вынесены отдельно. Астрал: журнал1–3, фильтр новостей, подписи, платформа, кейсы и пресс-центр просмотрены; статьи об API не доказывают запуск нового API.', ['taxcom_news','taxcom_edonews','taxcom_epdnews','taxcom_effectivenews','taxcom_reportnews','taxcom_reportnews2','taxcom_active_nfc','taxcom_alfa_nov'] if slug=='taxcom' else ['astral_journal','astral_journal2','astral_journal3','astral_newsfilter','astral_signnews','astral_platformnews','astral_cases','astral_mvp','astral_api_epd'],'Проверка общих журналов Астрала не является исчерпывающим обходом Telegram/всех страниц; отсутствие нового запуска в проверенной выборке не равно отсутствию изменений вообще.')
    cover(slug,'4. Конкурентное предложение','checked_with_limits','Сохранены позиционирование, четыре целевых сегмента и различие розницы/корпоративного выпуска. Подтверждены ТУС/API с рекомендациями50/200 сотрудников у Такскома и КЦР/онлайн-оформление у Астрала.', ['taxcom_centr','taxcom_corporate','taxcom_tus','taxcom_partners'] if slug=='taxcom' else ['astral_signature','astral_kcr','astral_1cetp'],'Исторические trust-цифры Астрала23года/140тыс2025/ТОП16 на новом лендинге не найдены; не заменять и не объявлять перепроверенными. У Такскома исторические клиентские кейсы повторно не датированы.')
    cover(slug,'5. Продукты и цены','proposal','Все базовые цены сверены с сохранённой первичкой. Такском3950/3000/2000, прайс77 действует02.11; Москва/МО. Астрал2400/2900/2900; Базис12мес безМЧД2900, общий подборщик от3600/год сосуществует; КЦР35000/12мес. Акции и CSP вынесены в предложения.', ['taxcom_price77','taxcom_priceall','taxcom_alfa','taxcom_promotion_old'] if slug=='taxcom' else ['astral_signature','astral_fns','astral_mchd','astral_kcr','astral_csp','astral_tokens','astral_bundlepromo'],'У Астрала подзаголовки общего подборщика, карточки и квиза не образуют единую федеральную цену. Итоговый удалённый перевыпуск в квизе4500 против услугиот3500 требует выбора комплекта, не является заменой базовой цены.' if slug=='astral' else None)
    cover(slug,'6. Продажи и каналы','checked_with_limits','Такском: подтверждены партнёр875₽ заЭП и реферальные20% безНДС, перевыпуск через мастер и отдельное сопровождение ФНС. Астрал: подтверждены заявление вЛК, оплата по счёту, удалённое оформление при действующейКЭП/Госключе; корпоративные и розничные сценарии разделены.', ['taxcom_partners','taxcom_referral','taxcom_support_renewal','taxcom_fns','taxcom_renewal'] if slug=='taxcom' else ['astral_signature','astral_fns','astral_1cetp','astral_partners','astral_help_signature'],'Онлайн-оплата КЭП Астрала/весь фактический путь не проверены практической покупкой; не приписывать функциональность из оплаты Доки.')
    cover(slug,'7. Клиентский путь','historical_only','В исходной книге/текущем профиле только консультация апреля2026, контрольной покупки нет. Статус «Путь не проверен» сохраняется.',[], 'Новых звонков, оплаты и выпуска не проводилось; нельзя переносить сегодняшнюю дату на старое наблюдение.')
    cover(slug,'8. Функциональность','proposal' if slug=='astral' else 'checked_unchanged','Такском: NFC+ФКН только в мобильномФайлере уже описаны корректно; ТУС/API/МЧД и условный удалённый перевыпуск подтверждаются. Астрал: ЛК, дистанционные сценарии, КЦР, APIУКЭП/МЧД подтверждены; найдено прямое доказательство NFC/USBподписания вДоки, прежний unconfirmed требует замены.', ['taxcom_support_nfc','taxcom_support_renewal','taxcom_corporate','taxcom_mchd_actual'] if slug=='taxcom' else ['astral_signature','astral_help_signature','astral_kcr','astral_api','astral_api_mchd','astral_dokimobile_actual','astral_doki_sign_resume'],'ЛКТакскома с самостоятельным отзывом и безтокеннаяКЭП собственногоУЦ обоих игроков заново не установлены; не приравнивать общий токен/Госключ к подтверждению собственного мобильногоУЦ.')
    cover(slug,'9. Присутствие и доверие','proposal' if slug=='taxcom' else 'partial','Такском: отобраны новая профессиональная встреча и будущее мероприятие, должностьЖукова уточняется. Астрал: медиацентр просмотрен, рейтинговые статьиvc.ru не принимаются за независимый рейтинг или выступление.', ['taxcom_togliatti','taxcom_salesforum','taxcom_cnews','taxcom_edoforum','taxcom_ural_resume','taxcom_epd_webinar_resume'] if slug=='taxcom' else ['astral_press','astral_journal'],'ЯндексКарты/2ГИС и все наборы октябрьских оценок в этом проходе не обновлялись. Рейтинги и темы жалоб остаются историческими. Текущие роли всех прежних представителей/мероприятийАстрала не перепроверены.')
    cover(slug,'10. Источники и методика','proposal','Проверены прямыеURL и происхождение сохранённых исходников, отличены404 и рабочие адреса. Новые первичные доказательства добавлены в реестр этого аудита.', ['taxcom_mchd','taxcom_mchd_actual'] if slug=='taxcom' else ['astral_dokimobile','astral_dokimobile_actual','astral_promo_mchd','astral_promo_mchd2'],'После принятия конкретных строк дополнить methodologyV2.sources соответствующими URL; исходные источники и историю не стирать.')

audit={
 'asOf':ASOF,'reportingMonth':'Ноябрь2026','eventsCheckedThrough':ASOF,'status':'research_completed_with_explicit_coverage_gaps','scope':['taxcom','astral'],
 'authorization':'Проверка и подготовка предложений; применение, таблица согласования, сборка, Git и публикация исключены задачей.',
 'baseline':{'file':'baseline-profiles.json','sha256':hashlib.sha256((P/'baseline-profiles.json').read_bytes()).hexdigest(),'source':'src/data/competitors.js','currentEqualsSavedBaseline':{'taxcom':True,'astral':True},'verification':'node import competitors; JSON.stringify equality, checked in this pass','workbook':'datacompetitor_metrics_2026H1.xlsx','workbookExtract':'workbook-input.json','note':'Исходная книга прочитана через сохранённое извлечение обоих конкурентов; нет новых исходных статистических значений.'},
 'sourceOrigin':'СохранённыеHTML/PDF и txt получены ранее03.12.2026 browser-collect.mjs черезEdge; ихURL/время/hash находятся в *retrieval.json. Этот проход проверил содержание и хеши, а не выдаёт повторную live-загрузку каждого файла за состоявшуюся.',
 'sources':list(sources.values()),'coverage':coverage,
 'confirmedUnchanged':[
  {'page':'taxcom','fields':['productsV2.baseOffers','productsV2.otherOffers.2.tariffs','productsV2.addons'],'finding':'Базы3950/3000/2000 и все представленные варианты; МЧД1500/2500/5000/8000/17000/30000/33000/38000/85000, API90000/год; CSP1850/год; Lite2300(Moscow)/2250(regions), ЭЦП3.03000,NFC3900.','sourceIds':['taxcom_price77','taxcom_priceall']},
  {'page':'taxcom','fields':['functionalityV2.user.mobileSignature','functionalityV2.user.nfc'],'finding':'Файлер+РутокенЭЦП3.0NFC+ФКН уже опубликованы. Новость05.11 не означает новый запуск функции.','sourceIds':['taxcom_support_nfc','taxcom_active_nfc']},
  {'page':'astral','fields':['productsV2.baseOffers.1','productsV2.baseOffers.2'],'finding':'2900Базис и пояснениеот3600/год уже вbaseline. HTMLкарточки даёт12месяцевбезМЧД2900,15месяцев3600; общийблок отдельно пишетот3600/год. Не объявлять единым повышением.','sourceIds':['astral_signature']},
  {'page':'astral','fields':['productsV2.otherOffers','productsV2.addons.0','productsV2.addons.1','productsV2.addons.2','productsV2.addons.4','productsV2.addons.5'],'finding':'МЧД1690,4000,10500,от44000; КЦР35000/12мес; в квизеLite2450,ЭЦП3.031203200,NFC3100SlimA/C4000; встроеннаяCSP1000,годовая2500. Только бессрочная требует4500.','sourceIds':['astral_mchd','astral_kcr','astral_signature','astral_csp']},
  {'page':'taxcom','fields':['events.0','events.1'],'finding':'Сохранить: соглашение30.12.2025(официальная публикация13.01.2026), 1С-ЭПД19.03.2026. Оба внутри окна03.12.2025–03.12.2026.','sourceIds':['taxcom_goskey_old','taxcom_1cepd_old']},
  {'page':'astral','fields':['events.0','events.1'],'finding':'Дистанционный выпускмарт2026 иATI.SU12.12.2025 остаются внутри окна; новые статьиMVP/API не подменяют запуск. Полные исходныеevent-URL повторно не загружены, подтверждено текущее наличие функциональности/кейс-каталога.','sourceIds':['astral_remote','astral_1cetp','astral_cases']}
 ],
 'notSelectedNews':[
  {'page':'taxcom','sourceIds':['taxcom_cnews'],'decision':'Внутренний журнал','why':'ОбщийИТфорум без подтверждённого содержательного доклада оКЭП/МЧД; не добавлять ради количества.'},
  {'page':'taxcom','sourceIds':['taxcom_togliatti','taxcom_salesforum'],'decision':'Внутренний журнал','why':'Стенд/показширокихсервисов; длячетырёхпрофильныхмероприятийотобраныболеесвязанныеЭПДисподписью.'},
  {'page':'taxcom','sourceIds':['taxcom_edoforum'],'decision':'Кандидатпрофессиональногоприсутствия','why':'Анонс01.12на03.12: стенд и запланированнаядискуссияСенина. Отчётосостоявшемсяучастии не получен. Не показыватькаксостоявшееся.'},
  {'page':'astral','sourceIds':['astral_mvp','astral_api_epd'],'decision':'Внутренний журнал','why':'Методические/техническиестатьи03.11и13.11(обновлена23.11) не доказываютпервыйзапуск илиизменениеусловийAPI.'},
  {'page':'astral','sourceIds':['astral_newsfilter'],'decision':'Общерыночныеитемыпредыдущегосреза','why':'НоябрьскиерегуляторныеновостинеявляютсяизменениемУЦ. Октябрьскиесообщенияосбое доступнывсписке, полнаяхронология/восстановлениевэтомпроходенеустановлены; невключатьизолированныйстарыйстатускакновыйноябрьскийсигнал.'}
 ],
 'unresolved':[
  'Государственнаяаккредитация/свежийсписокДЛФНС, финансоваяотчётностьиоктябрьскаявыборкаотзывовнеперепроверены; это пробелы, анеподтверждениеотсутствияизменений.',
  'Астрал: exactSKUдлякаждогомобильногоприложениянеподтверждёнматрицей; общуюпродажуNFC3100неприравниватькполнойсовместимости.',
  'Астрал: промолендингМЧД51952отсылаетк3600внесвязки, актуальныйтариф4000; /discount/mchd/противоречит/discount/astral-doverennost/. Впредложениипоказатьусловия1000ибазовыйтарифсамостоятельно, недодумыватьсрок.',
  'Астрал: общийподборщикот3600/год, карточкаБазис12мес2900и15мес3600; причинаразныхвитринныхсуммнеобъяснена. Baselineужеявноописываетрасхождение.',
  'ДатыфактическогозапускаNFCАстрала, началапромо1000исменыCSP4700→4500неустановлены. Недатироватьихноябрёмтолькоподатеобхода.',
  'Новая headlessEdge-загрузкаresume-urls.jsonнеуспеластартоватьиз-заspawnEPERM. Альтернативныйweb.runпрочитал4целевыеофициальныестраницыидвеинструкции; отказнеобозначаетсянедоступностьюсамихсайтов.'
 ],
 'proposalIds':[r['id'] for r in proposals],
 'mutationLog':{'srcChanged':False,'googleSheetChanged':False,'buildRun':False,'gitChanged':False,'corporateCopyTouched':False,'writesScope':str(P)},
 'verification':{'jsonFilesParse':True,'baselineBeforeValues':'Все before сформированы непосредственным чтениемbaseline по пути; before дляновыхполейnull.','approval':'Никакоепредложениенесогласованои неприменено.'}
}
audit['unresolved'] = [
 'Государственная аккредитация, свежий список доверенных лиц ФНС, финансовая отчётность и октябрьская выборка отзывов не перепроверены. Это пробелы, а не подтверждение отсутствия изменений.',
 'Астрал: точные модели носителей для каждого приложения не подтверждены матрицей совместимости. Продажа модели NFC 3100 не доказывает её совместимость со всеми приложениями.',
 'Астрал: промолендинг МЧД 51952 указывает 3 600 ₽ вне связки, а актуальный тариф — 4 000 ₽. /discount/mchd/ противоречит /discount/astral-doverennost/. В предложении цена акции 1 000 ₽ отделена от самостоятельного тарифа; срок использования пяти МЧД не установлен.',
 'Астрал: общий подборщик — от 3 600 ₽/год, карточка Базис — 2 900 ₽ за 12 месяцев и 3 600 ₽ за 15 месяцев. Причина расхождения витринных сумм не объяснена. Текущий профиль уже содержит эту оговорку.',
 'Даты запуска NFC Астрала, начала акции 1 000 ₽ и изменения CSP с 4 700 до 4 500 ₽ не установлены. Дата обхода не становится датой события.',
 'Новая headless Edge-загрузка resume-urls.json не стартовала из-за spawn EPERM. Альтернативный web.run прочитал четыре целевые официальные страницы и две инструкции. Ошибка запуска браузера не означает недоступности сайтов.'
]
audit['notSelectedNews'] = [
 {'page':'taxcom','sourceIds':['taxcom_cnews'],'decision':'Внутренний журнал','why':'Общий ИТ-форум без подтверждённого содержательного доклада о КЭП или МЧД.'},
 {'page':'taxcom','sourceIds':['taxcom_togliatti','taxcom_salesforum'],'decision':'Внутренний журнал','why':'Консультационные стенды и показ широкого набора сервисов. Для четырёх профильных мероприятий отобраны более тесно связанные с ЭПД и подписанием.'},
 {'page':'taxcom','sourceIds':['taxcom_edoforum'],'decision':'Кандидат профессионального присутствия','why':'Анонс от 01.12 на 03.12: стенд и запланированная дискуссия Владимира Сенина. Отчёт о состоявшемся выступлении не получен; не выдавать его за состоявшееся.'},
 {'page':'astral','sourceIds':['astral_mvp','astral_api_epd'],'decision':'Внутренний журнал','why':'Технические статьи от 03.11 и 13.11 (последняя обновлена 23.11) не доказывают первый запуск API или изменение его условий.'},
 {'page':'astral','sourceIds':['astral_newsfilter'],'decision':'Регуляторные темы и предыдущий срез','why':'Ноябрьские регуляторные новости не являются изменением УЦ. Октябрьские сообщения о сбое видны в списке, но полная хронология и восстановление в этом проходе не установлены. Отдельный старый статус не предложен как новый ноябрьский сигнал.'}
]
out={'asOf':ASOF,'reportingMonth':'Ноябрь 2026','status':'not_approved_not_applied','sourceBaseline':'baseline-profiles.json','proposals':proposals,'implementationFollowup':'После согласования конкретной редакции дополнить источники profiles.methodologyV2.sources, синхронизировать сравнение и asOf содержательно изменённых профилей. Сохранить E/F и прежние версии. Проверить сборку и публикацию в рамках основного задания.'}
for name,data in [('audit-resume.json',audit),('proposals-resume.json',out)]:
    (P/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n','utf-8')
print(json.dumps({'coverageRows':len(coverage),'proposalCount':len(proposals),'sourceCount':len(sources),'files':['audit-resume.json','proposals-resume.json'],'hashMismatches':[k for k,r in sources.items() if r.get('hashMatchesRetrieval') is False]},ensure_ascii=False))
