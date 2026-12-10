import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

async function make(latest = false) {
  const {createMarketPeriods}=await import('../src/market-periods.js');
  const {marketPeriodsData}=await import('../src/data/market-periods.js');
  const c=createMarketPeriods(marketPeriodsData,{now:new Date('2026-12-02T12:00:00+05:00')}); if(!latest)c.setSelection(2026,[1,2,3,4,5,6,7,8,9]); return c;
}
test('Market mounts the approved period controller instead of its old static ranking',()=>{
  const main=fs.readFileSync('src/main.js','utf8');
  assert.match(main,/import \{ createMarketPeriods \} from '.\/market-periods.js'/);
  assert.match(main,/marketPeriodsController\.mount\(/);
  assert.doesNotMatch(main,/const ranking = `<p class="market-period ranking-period">/);
});
test('default period and preceding-year baseline share one comparable eleven-month scope',async()=>{
  const c=await make(true);
  assert.deepEqual(c.getState(),{year:2026,months:[1,2,3,4,5,6,7,8,9,10,11],slice:'all'});
  const v=c.getView();
  assert.equal(v.current.denominator,19500000);
  assert.equal(v.base.denominator,16220000);
  const rows=c.getRows();
  assert.equal(rows.find(r=>r.id==='kontur').current,978000);
  assert.equal(rows.find(r=>r.id==='kontur').previous,815000);
  assert.equal(rows.some(r=>r.id==='atlas-kart'),false);
  assert.equal(rows.find(r=>r.id==='modum').previous,null);
  assert.equal(c.getCoverage().share,17899000/19500000);
});
test('published H1 anchors are preserved and June is calculated from H1 minus January-May',async()=>{
  const c=await make();
  c.setSelection(2026,[1,2,3,4,5,6]);
  assert.equal(c.getView().current.denominator,9910000);
  assert.equal(c.getView().current.other,835000);
  assert.equal(c.getCoverage().share,9075000/9910000);
  c.setSelection(2026,[6]);
  assert.equal(c.getView().currentRaw.values.fns,464000);
});
test('empty selection, missing prior year and one active year are supported without fabricated zeros',async()=>{
  const c=await make();
  c.setSelection(null,[]);
  assert.equal(c.getView().current,null);
  assert.equal(c.getExportSpec(),null);
  c.setSelection(2025,[1,2,3]);
  assert.equal(c.getView().base,null);
  assert.equal(c.getRows().find(r=>r.id==='kontur').growth,null);
  c.setSelection(2026,[3,1,3]);
  assert.deepEqual(c.getState().months,[1,3]);
  assert.equal(c.getView().baseline.year,2025);
  assert.deepEqual(c.getView().baseline.months,[1,3]);
  assert.throws(()=>c.setSelection(2026,[12]),/unavailable/i);
});
test('state slice has exactly its three players and no Other UCs in either export sheet',async()=>{
  const c=await make();c.setSlice('state');
  assert.deepEqual(c.getRows().map(r=>r.id),['fns','iit','treasury','total']);
  assert.equal(c.getView().current.other,null);
  assert.ok(c.getExportSpec().sheets.every(s=>s.rows.every(r=>r.player!=='Другие УЦ')));
  c.setSlice('commercial');
  assert.equal(c.getRows().find(r=>r.id==='other').current,1290000);
});
test('coverage switches between top-ten, commercial and government shares with distinct contextual tooltips',async()=>{
  const c=await make();
  const all=c.getCoverage();
  assert.equal(all.share,14630000/15920000);
  assert.match(all.note,/топ-10/);
  c.setSlice('commercial');
  const commercial=c.getCoverage();
  assert.equal(commercial.share,5720000/15920000);
  assert.match(commercial.note,/коммерческих УЦ/);
  assert.match(commercial.note,/I–III кв\. 2026/);
  c.setSlice('state');
  const government=c.getCoverage();
  assert.equal(government.share,6410000/15920000);
  assert.match(government.note,/ФНС.*Казначейств/);
  assert.match(government.note,/ИИТ.*не включ/);
  assert.equal(c.getView().current.denominator,10200000,'table still includes IIT in its slice denominator');
  assert.notEqual(all.note,commercial.note);
  assert.notEqual(commercial.note,government.note);
  c.setSelection(2026,[1,2,3,4,5,6]);
  assert.equal(c.getCoverage().share,4015000/9910000);
  c.setSlice('commercial');
  assert.equal(c.getCoverage().share,3629000/9910000);
});
test('XLSX uses flat month and quarter tables with year and previous-year values after share',async()=>{
  const c=await make();const spec=c.getExportSpec();
  assert.deepEqual(spec.sheets.map(s=>s.sheetName),['По месяцам','По кварталам']);
  assert.deepEqual(spec.sheets[0].columns.map(x=>x.key),['year','quarter','month','player','current','share','previous','growth','change','sources','note']);
  assert.deepEqual(spec.sheets[1].columns.map(x=>x.key),['year','quarter','player','current','share','previous','growth','change','sources','note']);
  const row=spec.sheets[0].rows.find(r=>r.player==='ФНС России'&&r.month==='Январь');
  assert.equal(row.year,2026);assert.equal(row.quarter,'I квартал');
  c.setSelection(2026,[1]);assert.equal(row.previous,c.getRows().find(r=>r.id==='fns').previous);
  assert.equal(spec.sheets[0].rows.find(r=>r.player==='Контур'&&r.month==='Январь').current,null);
  assert.ok(spec.sheets[0].rows.every(r=>r.player!=='Итого'));
  assert.deepEqual([...new Set(spec.sheets[0].rows.map(r=>r.month))],['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь']);
  c.setSelection(2026,[6]);
  assert.ok(c.getExportSpec().sheets[0].rows.every(r=>r.period==='Июнь 2026'&&r.basePeriod==='Июнь 2025'));
  assert.match(c.getExportSpec().sheets[1].rows[0].note,/полностью выбранных кварталов/);
});

test('full calendar quarters have short labels while incomplete quarters keep month names',async()=>{
  const c=await make(),originalDocument=globalThis.document;
  globalThis.document={addEventListener:()=>{}};
  const root={innerHTML:'',isConnected:true,querySelectorAll:()=>[],addEventListener:()=>{}};
  try{
    c.mount(root);
    assert.match(root.innerHTML,/I–III кв\. 2026/);
    c.setSelection(2026,[1,2,3,7,8,9]);assert.match(root.innerHTML,/I и III кв\. 2026/);
    c.setSelection(2026,[1,2]);assert.match(root.innerHTML,/Янв–фев 2026/);
    c.setSelection(2026,[1,2,3,7,8]);assert.match(root.innerHTML,/Янв–мар, июл–авг 2026/);
    c.setSelection(2026,[1,2,3,4,5,6,7,8,9,10]);assert.match(root.innerHTML,/Янв–окт 2026/);
    c.setSelection(2026,[1,2,3,7,8]);
    assert.equal(c.getExportSpec().sheets[1].rows.every(r=>r.quarter==='I квартал'),true);
    c.mount(root,{reset:true});assert.deepEqual(c.getState().months,[1,2,3,4,5,6,7,8,9,10,11]);
  }finally{globalThis.document=originalDocument;}
});
test('mounted table keeps profile links, contextual tooltips and one set of document listeners on remount',async()=>{
  const c=await make();const originalDocument=globalThis.document;let documentListeners=0;
  globalThis.document={addEventListener:()=>documentListeners++};
  const root=()=>({innerHTML:'',isConnected:true,querySelectorAll:()=>[],addEventListener:()=>{}});
  try {
    const first=root();c.mount(first);
    assert.match(first.innerHTML,/href="#competitor\/tenzor"/);
    assert.match(first.innerHTML,/href="#kontur"/);
    assert.match(first.innerHTML,/Как рассчитаны Другие УЦ/);
    assert.match(first.innerHTML,/455[\s\u00a0]000/);
    c.setSlice('state');assert.match(first.innerHTML,/Почему ИИТ в этом срезе/);
    c.setSelection(2025,[1,2,3]);const second=root();c.mount(second);
    assert.equal(c.getState().year,2025);
    assert.equal(documentListeners,2);
    assert.match(second.innerHTML,/Нет данных|нет данных для сравнения/);
  } finally {globalThis.document=originalDocument;}
});
test('inferred June, November and February player values retain calculation provenance in coverage and XLSX',async()=>{
  const c=await make();
  for(const [year,month] of [[2026,6],[2025,11]]){
    c.setSelection(year,[month]);
    assert.equal(c.getView().currentRaw.direct,false);
    assert.match(c.getView().currentRaw.note,/расчёт/i);
    assert.doesNotMatch(c.getCoverage().note,/Доля топ-10/);
  }
  c.setSelection(2026,[2]);
  assert.equal(c.getView().currentRaw.direct,false);
  const rows=c.getExportSpec().sheets[0].rows;
  assert.ok(rows.filter(r=>r.player==='ФНС России').every(r=>/расчёт/i.test(r.note)));
  assert.ok(rows.every(r=>!r.note.includes('Исходные месячные значения')));
  c.setSelection(2026,[2,3]);
  assert.ok(c.getExportSpec().sheets[0].rows.some(r=>/АТЛАС|Atlas|аккредитац/i.test(r.note)));
});
