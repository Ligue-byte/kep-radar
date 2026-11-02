import {readFile,writeFile} from 'node:fs/promises';
import {comparison} from '../../src/data/comparison.js';
const source=(href,label)=>({href,label:label+' ↗'});
const primary={
 kontur:['При действующей КЭП либо КЭП Госключа; заявление и запрос подписываются электронно, данные проходят проверку.','https://support.kontur.ru/ca/38743-vypusk_novogo_sertifikata_kep'],
 osnovanie:['По биометрии, без действующей КЭП. Нужны подтверждённая биометрия в ЕБС и учётная запись Госуслуг.','https://uc-osnovanie.ru/longread/'],
 tenzor:['По биометрии либо действующей КЭП, в том числе другого УЦ. После идентификации заявку проверяет сотрудник УЦ.','https://saby.ru/help/ep/kep/order/biometr'],
 taxcom:['Дистанционный выпуск новой КЭП не установлен; подтверждён онлайн-перевыпуск.','https://taxcom.ru/centr/obn-el-pdps/'],
 astral:['При действующей КЭП либо КЭП Госключа; заявление оформляется в Астрал Подписи.','https://astral.ru/products/astral-et/']
};
const renewals={
 kontur:['В личном кабинете с действующей КЭП либо Госключом и успешной проверкой данных.','https://support.kontur.ru/ca/38744-obnovlenie_sertifikata_kep'],
 osnovanie:['Удалённо до окончания действия ЭП; заявление подписывается действующей подписью.','https://uc-osnovanie.ru/longread/'],
 tenzor:['До окончания действия КЭП; в Saby или на сайте УЦ. Мобильная КЭП — через приложение.','https://saby.ru/help/ep/kep/prolong'],
 taxcom:['Через Мастер выпуска; для описанного сценария отчётности — при неизменных реквизитах.','https://taxcom.ru/centr/obn-el-pdps/'],
 astral:['Онлайн с действующей КЭП либо КЭП Госключа.','https://astral.ru/products/astral-et/']
};
function replaceJsonProperty(s,from,key,value){const at=s.indexOf(key+': {',from),start=s.indexOf('{',at);if(at<0)throw Error(key);let depth=0,quoted=false,escape=false,end;for(let i=start;i<s.length;i++){const c=s[i];if(quoted){if(escape)escape=false;else if(c==='\\')escape=true;else if(c==='"')quoted=false;continue}if(c==='"'){quoted=true;continue}if(c==='{')depth++;if(c==='}'&&--depth===0){end=i+1;break}}const indent=s.slice(s.lastIndexOf('\n',at)+1,at);return s.slice(0,start)+JSON.stringify(value,null,2).replace(/\n/g,'\n'+indent)+s.slice(end)}
for(const file of ['src/data/kontur.js','src/data/competitors.js']){
 let s=await readFile(file,'utf8');
 for(const p of comparison.players){
  if(file.endsWith('kontur.js')!==(p.key==='kontur'))continue;
  const f=p.profile.functionalityV2,u=f.user;
  u.personalAccount.scope='standard-client-without-corporate-solution';
  if(p.key==='kontur')u.personalAccount.sources=[source(primary.kontur[1],'Личный кабинет и получение КЭП'),source(renewals.kontur[1],'Обновление сертификата')];
  if(p.key==='astral')Object.assign(u.personalAccount,{description:'Обычный кабинет Астрал Подписи: оформление заявления, получение, установка и проверка сертификата, онлайн-продление при выполнении условий. Для отзыва инструкция предусматривает заявление в обслуживающую организацию или по электронной почте. Функции администратора КЦР сюда не относятся.',comparisonNote:'Заявление, получение и проверка сертификата; онлайн-продление с условиями.',sources:[source('https://astral.ru/help/astral-podpis/','Личный кабинет Астрал Подписи'),source(primary.astral[1],'Онлайн-выпуск и продление')]});
  for(const [key,values]of Object.entries({remoteIssuance:primary[p.key],remoteRenewal:renewals[p.key]}))u[key]={status:key==='remoteIssuance'&&p.key==='taxcom'?'unconfirmed':'conditional',description:values[0],comparisonNote:values[0],sources:[source(values[1],key==='remoteIssuance'?'Получение КЭП':'Продление КЭП')],checkedAt:'2026-11-02'};
  if(p.key==='tenzor')u.remoteIssuance.sources.push(source('https://saby.ru/help/ep/kep/order','Способы получения КЭП'));
  for(const axis of ['remoteScenarios','remoteIssuance']){
   u[axis].description=u[axis].description.replaceAll('ЕБС','Единой биометрической системе (ЕБС)');
   u[axis].comparisonNote=u[axis].comparisonNote.replaceAll('подтверждённой ЕБС','подтверждённой биометрии').replaceAll('КЭП или ЕБС','КЭП или биометрии');
  }
  // Keep only the narrow mobile scenario in this cell; cloud NEP is not mobile KEP.
  if(p.key==='taxcom'){
   const d=u.mobileWithoutToken;
   d.description='КЭП с ключом на смартфоне без токена не подтверждена. Такском-Ручка отдельно поддерживает КЭП с ключом на компьютере и облачную НЭП; это другие сценарии, не доказательство мобильной КЭП.';
   d.comparisonNote='КЭП с ключом на смартфоне не подтверждена. КЭП на компьютере и облачная НЭП — другие сценарии.';
   d.sources.push(source('https://taxcom.ru/upload/instructions/t-sign_rukovodstvo_polzovatelja_v1_2.pdf','Сценарии Такском-Ручки'));
  }
  const from=p.key==='kontur'?0:s.indexOf('  '+p.key+': {');
  s=replaceJsonProperty(s,from,'functionalityV2',f);
  const extra=[...u.personalAccount.sources,...u.remoteIssuance.sources,...u.remoteRenewal.sources,...u.mobileWithoutToken.sources];
  const all=JSON.stringify(p.profile.methodologyV2.sources);
  const links=extra.filter((v,i,a)=>!all.includes(v.href)&&a.findIndex(t=>t.href===v.href)===i);
  if(links.length){p.profile.methodologyV2.sources.push({name:'Личный кабинет и дистанционные сценарии',links});s=replaceJsonProperty(s,from,'methodologyV2',p.profile.methodologyV2);}
 }
 await writeFile(file,s);
}
let s=await readFile('src/data/comparison.js','utf8');
s=s.replace("title:'Личный кабинет',scope:'Для пользователя',help:'Сравниваются самостоятельные операции клиента: заявки, статусы, сертификаты, перевыпуск и отзыв.'","title:'Личный кабинет клиента',scope:'Для пользователя',help:'Сравнивается обычный кабинет клиента УЦ без покупки КЦР, Корпоративного УЦ или ТУС. Учитываются самостоятельные заявки, сертификаты, сроки и обновление. Функции корпоративного администратора здесь не учитываются.'");
s=s.replace(/  \{key:'remoteScenarios'.*?\},/u,"  {key:'remoteIssuance',group:'user',title:'Выпуск КЭП без визита',help:'Сравнивается получение новой КЭП без посещения УЦ, в том числе для клиента без действующей подписи. Биометрия — способ подтверждения личности при выпуске, не подписание каждого документа. ЕБС — Единая биометрическая система; для этого способа биометрия должна быть зарегистрирована заранее. КЭП Госключа оформляется отдельно.'},\n  {key:'remoteRenewal',group:'user',title:'Дистанционное продление',help:'Сравнивается обновление имеющейся КЭП. Онлайн-продление не подтверждает возможность первого получения без визита. Перевыпуск КЭП ФНС — отдельная процедура, её условия нельзя переносить на КЭП физлица.'},");
s=s.replace("help:'Сравнивается подписание со смартфона без физического токена. Наличие приложения само по себе не подтверждает способ хранения и использования ключа.'","help:'Сравнивается КЭП с ключом на смартфоне без физического токена. КЭП на компьютере, облачная НЭП и подписание через Госключ — другие сценарии. Наличие этого способа само по себе не означает превосходства продукта: важны задачи клиента и поддерживаемые приложения.'");
s=s.replace(/  capabilityAnalysis: '.*?',\n/u,"  capabilityAnalysis: 'Корпоративный выпуск и API представлены у всех пяти УЦ, поэтому сами по себе не выделяют Контур. Более существенное различие — получение подписи без визита: Основание и Тензор предлагают идентификацию по заранее зарегистрированной биометрии; Контур и Астрал описывают выпуск с действующей КЭП или КЭП Госключа, которую сначала нужно оформить отдельно. У Такскома подтверждён дистанционный перевыпуск, а получение новой КЭП без визита требует уточнения. Контур и Тензор также предлагают КЭП с ключом на смартфоне, но использовать её можно в определённых приложениях. Таким образом, преимущество для клиента определяется числом шагов до первой подписи и возможностью работать в нужной системе, а не просто наличием ЛК, API или подписания без токена.',\n");
await writeFile('src/data/comparison.js',s);
console.log('Standard personal accounts, separate issuance/renewal and practical analysis updated');
