import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createMarketMchd} from '../src/market-mchd.js';

const source=JSON.parse(readFileSync(new URL('../research/market/mchd/verified-snapshots-2026-11-05.json',import.meta.url),'utf8'));
const data={...source,snapshots:source.snapshots.filter(item=>item.asOf.startsWith('2026'))};
function fixture(){
  const listeners={},downloads=[];
  let bindings=0;
  const root={innerHTML:'',classList:{add(){}},querySelector:()=>null,addEventListener(name,fn){listeners[name]=fn;bindings++;}};
  const controller=createMarketMchd(data,{info:(text,label)=>`<span aria-label="${label}">${text}</span>`,infoTip:(text,label)=>`<span aria-label="${label}">${text}</span>`,inlineInfo:(text,tip)=>text+tip,nodes:[],download:value=>downloads.push(value)});
  controller.mount(root);
  return {root,controller,downloads,bindings:()=>bindings,select:value=>listeners.change({target:{matches:selector=>selector==='[data-mchd-snapshot]',value}}),download:()=>listeners.click({target:{closest:selector=>selector==='[data-mchd-download]'?{}:null}})};
}
test('Market defaults to June, groups Kontur once and retains actual source dates',()=>{
  const {root}=fixture();
  assert.match(root.innerHTML,/Последние опубликованные данные — июнь 2026/);
  assert.match(root.innerHTML,/Май 2026.*Июнь 2026/s);
  assert.match(root.innerHTML,/Динамика май–июнь 2026/);
  assert.match(root.innerHTML,/1\s506\s856/);
  assert.match(root.innerHTML,/2\s144\s830/);
  assert.match(root.innerHTML,/21\.06\.2026.*22\.07\.2026/s);
  assert.equal((root.innerHTML.match(/<tr class=/g)||[]).length,9);
  assert.doesNotMatch(root.innerHTML,/<option[^>]*>.*2025|mchd-freshness|class="section-note"/);
});
test('May has no invented previous period and leaves delta cells empty',()=>{
  const {root,select,download,downloads}=fixture();
  select('2026-05-04');
  assert.match(root.innerHTML,/Сравнение:.*нет данных за предыдущий период/s);
  assert.match(root.innerHTML,/1\s384\s925/);
  assert.doesNotMatch(root.innerHTML,/Динамика май–июнь/);
  download();
  assert.ok(downloads[0].rows.every(row=>row.previous===''&&row.delta===''&&row.growth===''));
});
test('XLSX comparison follows share and preserves the unchanged FTS source value',()=>{
  const {download,downloads}=fixture();download();
  const workbook=downloads[0];
  assert.deepEqual(workbook.columns.slice(0,4).map(item=>item.key),['name','value','share','previous']);
  const kontur=workbook.rows.find(item=>item.name==='Контур');
  assert.equal(kontur.value,1506856);assert.equal(kontur.previous,1384925);assert.equal(kontur.delta,121931);
  const fts=workbook.rows.find(item=>item.name==='ФТС России');
  assert.equal(fts.value,49845);assert.equal(fts.previous,49845);assert.equal(fts.delta,0);assert.equal(fts.growth,0);
});
test('remount keeps one pair of local listeners and resets to the latest period',()=>{
  const f=fixture();f.select('2026-05-04');f.controller.mount(f.root);
  assert.equal(f.bindings(),2);
  assert.match(f.root.innerHTML,/value="2026-06-21" selected/);
  assert.doesNotMatch(f.root.innerHTML,/<h2>/);
});
