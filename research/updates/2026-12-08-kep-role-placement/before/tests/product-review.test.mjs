import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {kontur} from '../src/data/kontur.js';

test('Kontur has a stable profile key for product cards and addon disclosure', () => {
  assert.equal(kontur.slug,'kontur');
});

test('ESMART explains confirmed scenario differences and the limit of public technical detail', () => {
  const tariffs=kontur.productsV2.baseOffers.flatMap(o=>o.tariffs).filter(t=>t.productGroup==='esmart');
  assert.deepEqual(tariffs.map(t=>t.price),['6 800 ₽ / 12 мес.','4 000 ₽ / 12 мес.','5 200 ₽ / 12 мес.']);
  assert.equal(new Set(tariffs.map(t=>t.includes.join(' '))).size,3);
  assert.match(tariffs[0].includes.join(' '),/ЭПД/);
  assert.match(tariffs[1].includes.join(' '),/медицинских/);
  assert.match(tariffs[2].includes.join(' '),/недвижимост/);
  for(const tariff of tariffs){
    assert.match(tariff.priceInfo.text,/Комплектация трёх вариантов ESMART одинакова/);
    assert.match(tariff.priceInfo.text,/технические различия.*не раскрыты/);
    assert.equal(tariff.priceSource.href,'https://ca.kontur.ru/certificate/esmart');
  }
});

const source = fs.readFileSync('src/main.js', 'utf8');
test('a product detail belongs immediately after its selected visual row on desktop and narrow', () => {
  const start=source.indexOf('function positionProductPanel(');
  assert.ok(start>=0,'Row-position helper must exist');
  const end=source.indexOf('\nfunction ',start+10);
  for(const tops of [[0,0,500,500],[0,300,600,900]]){
    let insertedAfter;
    const cards=tops.map((top,index)=>({getBoundingClientRect:()=>({top}),insertAdjacentElement:(where,panel)=>{assert.equal(where,'afterend');insertedAfter=index;},closest:()=>grid}));
    const grid={querySelectorAll:()=>cards};
    const panel={hidden:false,classList:{add(){}}};
    const context=vm.createContext({});
    vm.runInContext(source.slice(start,end),context);
    context.positionProductPanel(cards[0],panel);
    assert.equal(insertedAfter,tops[1]===0?1:0);
    assert.equal(panel.hidden,false,'repositioning preserves open state');
    context.positionProductPanel(cards[2],panel);
    assert.equal(insertedAfter,tops[3]===tops[2]?3:2);
  }
});
test('four other products form two columns and disclosure keys belong to their profile', () => {
  const start = source.indexOf('function renderProductsV2(');
  const end = source.indexOf('\nfunction ', start + 10);
  const context = vm.createContext({esc:String,textWithInfo:t=>t,info:()=>'',renderPriceInfo:()=>'',inlineInfo:t=>t,renderRadarAnalysis:()=>'',section:(a,b,c)=>c,renderTariffPanel:(o,k)=>`<panel key="${k}">`});
  vm.runInContext(source.slice(start,end),context);
  const render = slug => context.renderProductsV2({slug,productsV2:{otherOffers:Array.from({length:4},(_,i)=>({title:`Product ${i}`,price:'Стоимость: 10 ₽',description:'Bundle',tariffs:[{}]}))}});
  assert.match(render('kontur'),/product-card-grid-2/);
  assert.match(render('kontur'),/data-product-index="other-kontur-0"/);
  assert.match(render('kontur'),/<panel key="other-kontur-0">/);
  assert.doesNotMatch(render('other'),/other-kontur-0/);
});

test('СКЗИ disclosure opens and closes its own table and exposes the state', () => {
  const start = source.indexOf("  const addonsToggle = event.target.closest('[data-product-addons-toggle]');");
  const end = source.indexOf('\n  const productClose', start);
  const panel = {hidden:true};
  const attributes = {};
  const button = {dataset:{productAddonsToggle:'kontur-addons'},setAttribute:(k,v)=>attributes[k]=v};
  const context = vm.createContext({event:{target:{closest:()=>button}},document:{querySelector:selector=>selector==='[data-product-addons-panel="kontur-addons"]'?panel:null}});
  const handler = `(()=>{${source.slice(start,end)}})()`;
  vm.runInContext(handler,context);
  assert.equal(panel.hidden,false);
  assert.equal(button.textContent,'Скрыть ↑');
  assert.equal(attributes['aria-expanded'],'true');
  vm.runInContext(handler,context);
  assert.equal(panel.hidden,true);
  assert.equal(button.textContent,'Подробнее ↓');
  assert.equal(attributes['aria-expanded'],'false');
  assert.match(source,/aria-controls="\$\{esc\(addonsKey\)\}-panel"/);
});
