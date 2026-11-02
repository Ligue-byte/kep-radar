import {readFile,writeFile} from 'node:fs/promises';
import {comparison} from '../../src/data/comparison.js';
const byKey=Object.fromEntries(comparison.players.map(p=>[p.key,p.profile]));
const source=(href,label='Официальная документация')=>({href,label:label+' ↗'});
const set=(key,group,axis,description,note,urls,status,name)=>{
 const d=byKey[key].functionalityV2[group][axis]??={};
 Object.assign(d,{description,comparisonNote:note,checkedAt:'2026-11-02',sources:urls.map(u=>source(u))});
 if(status)d.status=status;if(name!==undefined)d.solutionName=name;
 delete d.tooltip;
};
const mobile=(key,axis,status,name,description,urls)=>set(key,'user',axis,description,description,urls,status,name);
const k='https://ca.kontur.ru/ep-na-mobilnom-telefone';
set('kontur','user','remoteScenarios','КЭП физлица можно выпустить и обновить без визита при электронном подписании заявления и запроса действующей КЭП либо Госключом и успешной проверке данных. Для имеющегося сертификата должны совпадать ФИО, СНИЛС и ИНН с заявкой.','Физлица: действующая КЭП либо Госключ, электронное подписание и проверка данных.',['https://support.kontur.ru/ca/38743-vypusk_novogo_sertifikata_kep','https://support.kontur.ru/ca/38744-obnovlenie_sertifikata_kep']);
mobile('kontur','mobileWithoutToken','conditional','Контур.Подпись','Ключ на смартфоне; Диадок, регистрация бизнеса Контур.Банка и «Электронная сделка».',[k]);
mobile('kontur','nfc','conditional','Контур.Подпись + Рутокен ЭЦП 3.0 NFC','Подписание в Диадоке и Логистике; ключ на токене. Нужен смартфон с NFC.',[k]);
set('kontur','user','mobileSignature','Без токена — КЭП в Контур.Подписи для Диадока, регистрации бизнеса Контур.Банка и «Электронной сделки». Через Рутокен ЭЦП 3.0 NFC — подписание в Диадоке и Логистике; ключ остаётся на токене.','',[k],'conditional','Контур.Подпись');
const os='https://uc-osnovanie.ru/longread/',oc='https://uc-osnovanie.ru/uslugi/poluchit-ep/korporativnym-klientam/',om='https://uc-osnovanie.ru/docs/Rukovodstvo_Moj_klyuch_V_00.02.pdf';
set('osnovanie','user','personalAccount','Заявки и сертификаты; подача заявления на отзыв сертификата АО «Аналитический Центр» через кабинет. При утрате или неисправности носителя инструкция предусматривает очное обращение.','Заявки, сертификаты и заявление на отзыв сертификата своего УЦ.',[os]);
set('osnovanie','user','remoteScenarios','Физлицам доступен дистанционный выпуск через ЕБС при подтверждённых биометрии и учётной записи Госуслуг. До окончания действия ЭП можно дистанционно подать заявление на перевыпуск.','Физлица: выпуск по подтверждённой ЕБС; удалённое продление до окончания действия ЭП.',[os]);
mobile('osnovanie','mobileWithoutToken','unconfirmed','Мой ключ','Подтверждена работа с внешним носителем; КЭП без токена не установлена.',[om]);
mobile('osnovanie','nfc','conditional','Мой ключ','Подписание с NFC-токеном на Android 7+; устройство должно поддерживать NFC.',[om,'https://www.rutoken.ru/partners/tech/osnovanie.html']);
set('osnovanie','user','mobileSignature','Приложение «Мой ключ» поддерживает подписание с NFC-токеном на Android 7+ и другие способы подключения носителя. Мобильная КЭП без физического токена не подтверждена.','',[om],'conditional','Мой ключ');
set('osnovanie','organization','certificateManagement','Массовый выпуск КЭП и НЭП сотрудникам с получением сертификатов на рабочих местах.','Массовый выпуск КЭП и НЭП на рабочих местах.',[oc]);
set('osnovanie','organization','apiIntegrations','Интеграция КЦР с системами организации для автоматизации выпуска, обновления и отзыва ЭП.','Выпуск, обновление и отзыв ЭП из корпоративных систем.',[oc],'available','API КЦР');
set('osnovanie','organization','mchd','УЦ заявлял сервис оформления и управления «Основание.МЧД». Текущая доступность интерфейса и подробный состав операций не проверены; официальный анонс относится к 2024 году.','Сервис заявлен УЦ; текущая доступность и состав операций требуют уточнения.',['https://t.me/ucosnovanie/797'],'available','Основание.МЧД');
byKey.osnovanie.functionalityV2.organization.mchd.verificationScope='official-announcement-2024; current-interface-unverified';
const sm='https://saby.ru/help/ep/mep',sn=sm+'/nfc';
set('tenzor','user','personalAccount','Заявки на выпуск и продление, просмотр сертификатов и сроков, самостоятельная заявка на отзыв с дальнейшей обработкой УЦ.','Заявки на выпуск и продление, сертификаты, заявление на отзыв.',['https://saby.ru/help/ep/kep/order','https://saby.ru/help/ep/kep/del']);
set('tenzor','user','remoteScenarios','Выпуск по действующей КЭП, включая сертификат другого УЦ, либо по подтверждённой биометрии ЕБС. Продление выполняется по предусмотренному онлайн-сценарию; перевыпуск КЭП ФНС — отдельная процедура.','Выпуск по КЭП или ЕБС; онлайн-продление по предусмотренному сценарию.',['https://saby.ru/help/ep/kep/order','https://saby.ru/help/ep/kep/order/biometr']);
mobile('tenzor','mobileWithoutToken','conditional','Saby','Для сотрудников: ключ в смартфоне, выпущенная на телефон КЭП используется в Saby.',[sm]);
mobile('tenzor','nfc','conditional','Saby + Рутокен NFC','Подключение имеющейся подписи к телефону; для руководителей и ИП — основной мобильный вариант.',[sn,sm]);
set('tenzor','user','mobileSignature','Для сотрудников доступна КЭП с ключом в смартфоне, используемая в Saby. Имеющуюся подпись можно подключить через Рутокен NFC; для руководителей и ИП инструкция предусматривает этот мобильный вариант.','',[sm,sn],'conditional','Saby');
set('tenzor','organization','certificateManagement','Выпуск, продление и отзыв КЭП и НЭП через администраторов организации на инфраструктуре УЦ Тензора.','Выпуск, продление и отзыв ЭП через администраторов.',['https://saby.ru/help/ep/kuc']);
set('tenzor','organization','apiIntegrations','API SabyTrust формирует заявки на КЭП и требует тарифа «Корпоративный УЦ». Регистрация, получение и отзыв МЧД доступны отдельными методами API ЭДО; условия SabyTrust не переносятся автоматически на эти методы.','SabyTrust — заявки на КЭП; операции с МЧД — отдельные методы API.',['https://saby.ru/help/integration/api/trust','https://saby.ru/help/integration/api/powers'],'available','API SabyTrust и МЧД');
set('tenzor','organization','mchd','Создание, регистрация, проверка, передоверие, отзыв и реестр МЧД.','Создание, регистрация, проверка, передоверие и отзыв МЧД.',['https://saby.ru/help/ep/mchd','https://saby.ru/edo/mchd']);
const tx='https://taxcom.ru/support/etoken/';
set('taxcom','user','personalAccount','Список действующих и истёкших сертификатов, предупреждения о сроках и переход к выпуску или перевыпуску через Мастер выпуска. Самостоятельный отзыв в обычном кабинете не подтверждён.','Сертификаты, сроки действия и переход к выпуску или перевыпуску.',['https://lk.taxcom.ru/Content/Instruct/5__aboncert_list_export__.htm','https://lk.taxcom.ru/Content/Instruct/2_1_1_4___priv_cert_________print.htm'],'available');
set('taxcom','user','remoteScenarios','Подтверждён дистанционный перевыпуск; для КЭП ФНС предлагается отдельная услуга. Полностью дистанционный первичный выпуск КЭП без действующей подписи не установлен.','Подтверждён перевыпуск; дистанционный первичный выпуск требует подтверждения.',['https://taxcom.ru/centr/obn-el-pdps/','https://taxcom.ru/centr/prodlenie-ecp-fns-bez-poseshcheniya-nalogovoj/']);
mobile('taxcom','mobileWithoutToken','unconfirmed','','Мобильная КЭП без токена не установлена; подтверждён NFC-сценарий.',['https://taxcom.ru/support/mobilniy-fayler/',tx]);
mobile('taxcom','nfc','conditional','Такском-Файлер + Рутокен ЭЦП 3.0 NFC','Нужны NFC и ключ в формате ФКН; среди приложений Такскома подтверждён Файлер.',[tx]);
set('taxcom','user','mobileSignature','Подписание в мобильном Такском-Файлере с Рутокен ЭЦП 3.0 NFC и ключом в формате ФКН. Это подтверждённое приложение в периметре ПО Такскома; общая совместимость носителя со сторонним ПО шире. Безтокенная мобильная КЭП не установлена.','',[tx],'conditional','Такском-Файлер');
set('taxcom','organization','certificateManagement','Выпуск сотрудникам, учёт сертификатов, контроль сроков и отзыв. ТУС рекомендован компаниям от 50 сотрудников; обязательный минимум подключения не подтверждён.','Выпуск, учёт и отзыв ЭП; рекомендован компаниям от 50 сотрудников.',['https://taxcom.ru/centr/upravlenie-elektronnymi-podpisyami/','https://taxcom.ru/centr/korporativnye-resheniya-taxcom/'],'available','ТУС');
set('taxcom','organization','apiIntegrations','Интеграция выпуска и управления ЭП с корпоративной системой. API УЦ рекомендован компаниям от 200 сотрудников с кастомизированной учётной системой; обязательный минимум подключения не установлен.','Интеграция с корпоративной системой; рекомендован компаниям от 200 сотрудников.',['https://taxcom.ru/centr/korporativnye-resheniya-taxcom/'],'available');
set('taxcom','organization','mchd','Создание, подписание, регистрация, отзыв и хранение МЧД, контроль сроков и статусов.','Создание, регистрация, отзыв и контроль статусов МЧД.',['https://taxcom.ru/baza-znaniy/elektronnaya-podpis/video/takskom-upravlenie-doverennostyami/']);
const ae='https://astral.ru/products/astral-et/',ac='https://astral.ru/products/kcr/';
set('astral','user','personalAccount','В Астрал Подписи доступны заявления и получение сертификата. В КЦР сотрудник работает со своей заявкой и сертификатом, администратор — со статусами, сроками и отзывом. Корпоративные права не относятся ко всем пользователям.','Астрал Подпись — заявления и сертификат; КЦР — статусы, сроки и отзыв.',[ae,ac],'available');
mobile('astral','mobileWithoutToken','unconfirmed','','КЭП без токена не установлена; мобильная УНЭП — отдельный сценарий.',['https://platform.astral.ru/news']);
mobile('astral','nfc','unconfirmed','Рутокен ЭЦП 3.0 NFC','Носитель продаётся; приложение и сценарий мобильного подписания КЭП Астрала не установлены.',['https://astral.ru/products/rutoken-etsp-3-0/']);
set('astral','user','mobileSignature','Мобильная КЭП собственного УЦ без токена и конкретная NFC-интеграция не подтверждены. Продажа NFC-носителя не доказывает интеграцию приложения. Астрал отдельно описывает мобильную УНЭП, которую нельзя смешивать с КЭП.','',['https://astral.ru/products/rutoken-etsp-3-0/','https://platform.astral.ru/news'],'unconfirmed');
set('astral','organization','certificateManagement','Выпуск КЭП и НЭП внутри компании, единый учёт, контроль сроков и отзыв сертификатов через КЦР.','Выпуск внутри компании, учёт, сроки и отзыв сертификатов.',[ac]);
set('astral','organization','apiIntegrations','API Астрал.Платформы для заявок на УКЭП и интеграции подписания. Подтверждена блокировка сертификата; полный набор методов требует документации. Операции с МЧД доступны через отдельный API.','Заявки на УКЭП и интеграция подписания; отдельный API МЧД.',['https://platform.astral.ru/service/signingDocuments','https://platform.astral.ru/service/dov'],'available','API Астрал.Платформы');
set('astral','organization','mchd','Создание, подписание, регистрация и отзыв МЧД, контроль сроков и статусов, выбор полномочий. Автоматическая проверка полномочий подписанта отдельно подтверждена для API, но не для этого веб-интерфейса.','Создание, регистрация и отзыв МЧД; сроки, статусы и выбор полномочий.',['https://astral.ru/products/astral-doverennost/'],'available','Астрал Доверенность');
// Short projections belong to the profile, never to the comparison renderer.
for(const [key,p] of Object.entries(byKey)){
 const f=p.functionalityV2;
 for(const group of ['user','organization']) for(const d of Object.values(f[group])){
  if(!d.comparisonNote)d.comparisonNote=d.description;
 }
 if(key==='taxcom')for(const o of p.productsV2.otherOffers??[])o.description=o.description?.replace('Для компаний со штатом от 50 человек.','Рекомендован компаниям со штатом от 50 человек; обязательный минимум подключения не подтверждён.');
 const existing=new Set(JSON.stringify(p.methodologyV2.sources).match(/https[^"\s]+/g));
 const urls=[...new Set(Object.values(f).flatMap(g=>typeof g==='object'?Object.values(g).flatMap(d=>d.sources?.map(s=>s.href)??[]):[]))].filter(u=>!existing.has(u));
 if(urls.length)p.methodologyV2.sources.push({name:'Функциональность — проверка 02.11.2026',links:urls.map(u=>source(u))});
}
function endOfObject(s,start){let depth=0,quote='',escape=false;for(let i=start;i<s.length;i++){const c=s[i];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote='';continue}if(c==="'"||c==='"'||c==='`'){quote=c;continue}if(c==='{')depth++;if(c==='}'&&--depth===0)return i+1;}throw Error('Unclosed object')}
function replaceProperty(s,from,key,value){const at=s.indexOf(key+': {',from);if(at<0)throw Error(key);const start=s.indexOf('{',at),end=endOfObject(s,start);const indent=s.slice(s.lastIndexOf('\n',at)+1,at);return s.slice(0,start)+JSON.stringify(value,null,2).replace(/\n/g,'\n'+indent)+s.slice(end)}
for(const path of ['src/data/kontur.js','src/data/competitors.js']){
 let s=await readFile(path,'utf8');
 for(const [key,p] of Object.entries(byKey)){
  if((path.includes('kontur.js'))!==(key==='kontur'))continue;
  let from=key==='kontur'?0:s.indexOf('  '+key+': {');
  s=replaceProperty(s,from,'functionalityV2',p.functionalityV2);
  s=replaceProperty(s,from,'methodologyV2',p.methodologyV2);
  if(key==='taxcom')s=replaceProperty(s,from,'productsV2',p.productsV2);
 }
 await writeFile(path,s);
}
console.log('Profile functionality, scenario details and sources updated');
