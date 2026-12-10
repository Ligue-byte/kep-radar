import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
test('product terms can explain a device beside the title without adding an empty tooltip elsewhere',()=>{
 const source=readFileSync('src/main.js','utf8'),start=source.indexOf('function renderProductsV2('),end=source.indexOf('\nfunction ',start+10);
 const context=vm.createContext({esc:String,textWithInfo:(t,i)=>t+(i||''),info:(t)=>'<span role="tooltip">'+t+'</span>',renderPriceInfo:()=>'',inlineInfo:(t)=>t,renderRadarAnalysis:()=>'',section:(a,b,c)=>c});
 vm.runInContext(source.slice(start,end),context);
 const render=titleInfo=>context.renderProductsV2({slug:'example',productsV2:{otherOffers:[{title:'Device',titleInfo,price:'Стоимость: 10 ₽',description:'Bundle'}]}});
 assert.match(render({text:'Secure USB device',ariaLabel:'Device explanation'}),/role="tooltip">Secure USB device/);
 assert.doesNotMatch(render(undefined),/role="tooltip"/);
});
