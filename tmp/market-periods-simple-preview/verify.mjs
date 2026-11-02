// Focused checks for the throwaway preview, using its real embedded research facts.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=fs.readFileSync('Превью — периоды Market — простой вариант.html','utf8');
const data=html.match(/<script id="period-data" type="application\/json">(.*?)<\/script>/s)[1];
const handlers={};
const root={innerHTML:'',querySelectorAll:()=>[],addEventListener:(name,fn)=>handlers[name]=fn};
const context=vm.createContext({document:{getElementById:id=>id==='period-data'?{textContent:data}:id==='period-app'?root:null,addEventListener:()=>{}},downloadXlsx:()=>{}});
vm.runInContext(fs.readFileSync('tmp/market-periods-simple-preview/app.js','utf8'),context);
const run=code=>vm.runInContext(code,context);
assert.equal(run('periodState.year'),2026);
assert.equal(run('periodState.months.length'),9);
assert.equal(run('expandedPeriodYears.size'),0);
assert.equal(run('expandedPeriodQuarters.size'),0);
assert.equal(run('viewData().current.denominator'),15920000);
assert.equal(run('viewData().base.denominator'),13200000);
assert.equal(run('tableRows(viewData()).some(r=>r.id==="atlas-kart")'),false);
assert.equal(run('tableRows(viewData()).some(r=>r.id==="modum")'),true);
assert.equal(run('tableRows(viewData()).find(r=>r.id==="modum").previous'),null);
assert.equal(run('rankingCoverage(viewData()).share'),14630000/15920000);
assert.equal((root.innerHTML.match(/scope="col"/g)??[]).length,5);
assert.doesNotMatch(root.innerHTML,/<th[^>]*>Январь–сентябрь 2025<\/th>/);
assert.match(root.innerHTML,/Динамика · <span>Январь–сентябрь 2025<\/span>/);
assert.match(root.innerHTML,/91,9% рынка/);
assert.match(root.innerHTML,/Как рассчитаны Другие УЦ/);
assert.match(run('otherUcTooltip(viewData())'),/Январь–сентябрь 2026/);
assert.match(run('otherUcTooltip(viewData())'),/Состав группы/);
run("periodState.slice='state';periodRender()");
assert.equal(run('viewData().current.other'),null);
assert.equal(run('tableRows(viewData()).map(r=>r.id).join()'),'fns,iit,treasury,total');
assert.ok(run('periodExportSpec()').sheets.every(sheet=>sheet.rows.every(r=>r.player!=='Другие УЦ')));
run("periodState.slice='commercial';periodRender()");
assert.equal(run('tableRows(viewData()).some(r=>r.id==="other")'),true);
assert.match(root.innerHTML,/Как рассчитаны Другие УЦ/);
run("periodState.slice='all';periodRender()");
const defaultSpec=run('periodExportSpec()');
assert.equal(defaultSpec.sheets[0].columns.map(c=>c.key).join(','),'period,player,current,share,basePeriod,previous,growth,change,note,sources');
const defaultKontur=defaultSpec.sheets[0].rows.find(r=>r.player==='Контур'&&r.period==='Январь–сентябрь 2026');
assert.equal(defaultKontur.previous,665000);
assert.equal(defaultKontur.current,808000);
assert.equal(defaultKontur.basePeriod,'Январь–сентябрь 2025');
assert.ok(!defaultSpec.sheets[0].rows.some(r=>r.player==='АТЛАС-КАРТ'&&r.period==='Январь–сентябрь 2026'));
function change(kind,year,value,checked){
  const key={year:'selectYear',quarter:'selectQuarter',month:'selectMonth'}[kind];
  const input={id:'',checked,dataset:{[key]:String(kind==='year'?year:value),year:String(year)},matches:selector=>selector===`[data-${kind==='year'?'select-year':kind==='quarter'?'select-quarter':'select-month'}]`};
  handlers.change({target:input});
}
change('year',2026,null,false);
assert.equal(run('periodState.year'),null);
assert.equal(run('periodState.months.length'),0);
assert.match(root.innerHTML,/Период не задан/);
assert.doesNotMatch(root.innerHTML,/<table|data-export/);
assert.equal(run('periodExportSpec()'),null);
change('year',2025,null,true);
assert.equal(run('periodState.year'),2025);
assert.equal(run('periodState.months.length'),12);
assert.equal(run('viewData().current.denominator'),18300000);
assert.equal(run('expandedPeriodYears.size'),0); // Checking a year never expands it.
change('year',2026,null,true);
assert.equal(run('periodState.year'),2026);
assert.equal(run('periodState.months.length'),9);
change('quarter',2026,3,false);
assert.equal(run('viewData().current.denominator'),9910000); // Published H1, not summed months.
assert.equal(run('viewData().current.other'),835000);
assert.equal(run('rankingCoverage(viewData()).share'),9075000/9910000);
assert.match(root.innerHTML,/91,6% рынка/); // Actual row sum, never the rounded printed footer.
change('quarter',2026,2,false);
assert.equal(run('monthsLabel(periodState.year,periodState.months)'),'I квартал 2026');
assert.equal(run('viewData().current.denominator'),4700000);
assert.equal(run('viewData().base.denominator'),3900000);
change('quarter',2026,1,false);
assert.equal(run('periodState.year'),null); // Last checked quarter can be cleared.
change('month',2026,6,true);
assert.equal(run('viewData().currentRaw.values.fns'),464000);
assert.equal(run('viewData().current.denominator'),1730000);
assert.equal(run('baseline().months.join()'),'6');
let spec=run('periodExportSpec()');
assert.equal(spec.sheets.length,2);
assert.ok(spec.sheets[1].rows.every(r=>r.period==='Июнь 2026'&&r.basePeriod==='Июнь 2025'));
change('month',2026,6,false);
assert.equal(run('periodState.year'),null); // Last checked month can be cleared.
change('month',2025,10,true);
change('month',2026,1,true);
assert.equal(run('periodState.year'),2026);
assert.equal(run('periodState.months.join()'),'1'); // Year switch replaces the old selection.
let checks=0;
for(const year of [2025,2026])for(const ms of [[1],[6],[7],[9],[1,2],[1,2,3],[1,2,3,4,5,6],[1,2,3,4,5,6,7,8,9],[4,5,6],[7,8,9],[1,3],[1,2,3,7,8,9]])for(const slice of ['all','commercial','state']){
  run(`periodState.year=${year};periodState.months=${JSON.stringify(ms)};periodState.slice='${slice}';periodRender();`);
  assert.equal(run('baseline().year'),year-1);
  assert.equal(run('baseline().months.join()'),ms.join());
  assert.doesNotMatch(root.innerHTML,/NaN|undefined/);
  spec=run('periodExportSpec()');
  assert.ok(spec.sheets[1].rows.every(r=>ms.includes(['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'].indexOf(r.period.split(' ')[0])+1)));
  checks++;
}
assert.equal(html,fs.readFileSync('tmp/market-periods-simple-preview/dist/index.html','utf8'));
fs.writeFileSync('tmp/market-periods-simple-preview/export-spec-check.json',JSON.stringify(defaultSpec,null,2));
console.log(`Passed ${checks} real-data combinations; five-column table, current-period players, real top-10 coverage, comparison columns after share in XLSX, selectors and H1 calculations.`);
