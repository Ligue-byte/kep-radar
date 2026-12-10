import assert from 'node:assert/strict';

export function recountKepVariants(offer){
  const count=offer.tariffs?.length??0;
  const tariff=/\d+\s+тариф/.test(offer.meta??'');
  const last=count%10,lastTwo=count%100;
  const ending=lastTwo>=11&&lastTwo<=14?'ов':last===1?'':last>=2&&last<=4?'а':'ов';
  offer.meta=(offer.meta??'').replace(/\d+\s+(?:тариф|вариант)(?:а|ов)?/,`${count} ${tariff?'тариф':'вариант'}${ending}`);
}

export function moveEsmartToBaseRoles(profile){
  const products=profile.productsV2;
  const index=products.otherOffers.findIndex(o=>o.title.includes('ESMART'));
  if(index<0)return profile;
  const offer=products.otherOffers[index];
  const destinations={
    'Сотруднику':{role:'Сотрудник',name:'КЭП с ESMART',description:'Носитель ESMART и встроенная КриптоПро CSP; для отчётности, ЭПД и ЭДО.'},
    'Для личных целей':{role:'Физлицо',name:'КЭП с ESMART',description:'Носитель ESMART и встроенная КриптоПро CSP; личные документы, Госуслуги и недвижимость.'},
    'Медработнику':{role:'Сотрудник',name:'КЭП с ESMART для медработников',description:'Носитель ESMART и встроенная КриптоПро CSP; для медицинских документов.'}
  };
  for(const tariff of offer.tariffs){
    const target=destinations[tariff.name];assert.ok(target,`Unverified ESMART role: ${tariff.name}`);
    const base=products.baseOffers.find(o=>o.role===target.role);assert.ok(base);
    if(!base.tariffs.some(t=>t.productGroup==='esmart'&&t.sourceTariffName===tariff.name))base.tariffs.push({...structuredClone(tariff),name:target.name,includes:[target.description],productGroup:'esmart',sourceTariffName:tariff.name,recipientRole:target.role,priceSource:structuredClone(offer.priceSource),priceCheckedAt:'08.12.2026',region:offer.region,regionStatus:offer.regionStatus,priceInfo:{text:`${tariff.includes.join(' · ')} Комплектация трёх вариантов ESMART одинакова: КЭП, носитель, встроенная КриптоПро CSP, кабинет, поддержка и настройка. Публично различаются назначение и цена; технические различия не раскрыты. Регион цены не указан.`,source:structuredClone(offer.priceSource)}});
    recountKepVariants(base);
  }
  products.otherOffers.splice(index,1);
  return profile;
}

export function moveEgaisToBaseRole(profile,verifiedOffer){
  const products=profile.productsV2;
  const index=products.otherOffers.findIndex(o=>o.sourceTariffId===1059||o.title==='КЭП для ЕГАИС');
  const offer=index>=0?products.otherOffers[index]:verifiedOffer;
  if(!offer)return profile;
  const role=products.baseOffers.find(o=>o.role==='Сотрудник');assert.ok(role);
  if(!role.tariffs.some(t=>t.sourceTariffId===1059))role.tariffs.push({name:'КЭП для ЕГАИС',price:offer.price.replace(/^Стоимость:\s*/,''),includes:[offer.description],sourceTariffId:1059,recipientRole:'Сотрудник',priceSource:structuredClone(offer.priceSource),priceInfo:structuredClone(offer.priceInfo),priceCheckedAt:'08.12.2026',region:offer.region,regionStatus:offer.regionStatus});
  if(index>=0)products.otherOffers.splice(index,1);
  recountKepVariants(role);
  return profile;
}
