import {readFile,writeFile} from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createXlsxBytes} from '../src/xlsx.js';
const html=await readFile('УЦ Контур — просмотр.html','utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const app={innerHTML:''};
const context=vm.createContext({location:{hash:'#kontur'},history:{replaceState(){}},document:{querySelector:()=>app,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){}},window:{scrollTo(){},addEventListener(){}},URLSearchParams,TextEncoder});
vm.runInContext(script,context);
const spec=vm.runInContext('downloadXlsx = spec => spec; downloadKonturCategories(kontur.marketComparison.categories)',context);
// The click handler does not return the spec; intercept it explicitly.
context.captured=null;
vm.runInContext('downloadXlsx = spec => { captured = spec; }; downloadKonturCategories(kontur.marketComparison.categories)',context);
const workbook=context.captured;
assert.deepEqual(Array.from(workbook.sheets,s=>s.sheetName),['По месяцам','По кварталам','По годам']);
const rows=workbook.sheets[0].rows;
assert.equal(rows.length,21);
assert.equal(rows[0].month,'Январь');
assert.equal(rows[12].individuals,56796);
assert.equal(rows[12].individualsYoy,56796/61347-1);
assert.equal(rows[20].month,'Сентябрь');
assert.equal(rows[20].fns,21152);
for(const row of rows.slice(0,12))assert.equal(row.individualsYoy,null);
for(const q of workbook.sheets[1].rows){
  const months=rows.filter(m=>m.year===q.year&&m.quarter===q.quarter);
  assert.equal(months.length,3);
  for(const key of ['individuals','fns'])assert.equal(months.reduce((s,m)=>s+m[key],0),q[key]);
}
await writeFile('outputs/Контур_КЭП_по_категориям_с_месяцами.xlsx',createXlsxBytes(workbook));
console.log('PASS: live standalone export, 21 monthly rows, seven reconciled quarters, monthly YoY and blank missing baseline.');
