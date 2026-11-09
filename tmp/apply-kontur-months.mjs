import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {kontur} from '../src/data/kontur.js';
const source=JSON.parse(await readFile('research/kontur/categories/monthly-2025-2026.json','utf8'));
let code=(await readFile('src/data/kontur.js','utf8')).replaceAll('\r\n','\n');
for(const year of source.years){
  const existing=kontur.marketComparison.categories.years.find(y=>y.year===year.year);
  for(const quarter of existing.quarters){
    const months=year.months.filter(m=>Math.ceil(m.month/3)===quarter.quarter);
    assert.equal(months.length,3);
    for(const key of ['individuals','fns'])assert.equal(months.reduce((s,m)=>s+m[key],0),quarter[key],`${year.year} Q${quarter.quarter} ${key}`);
  }
  const anchor=`year: ${year.year},\n          quarters:`;
  const monthData=year.months.map(m=>`            { month: ${m.month}, individuals: ${m.individuals}, fns: ${m.fns} }`).join(',\n');
  assert.ok(code.includes(anchor));
  code=code.replace(anchor,`year: ${year.year},\n          monthlySource: ${JSON.stringify(year.source)},\n          months: [\n${monthData}\n          ],\n          quarters:`);
}
await writeFile('src/data/kontur.js',code);
let method=await readFile('docs/COMPETITOR_PAGE_METHOD.md','utf8');
method=method.replace('ровно листы `По кварталам` и `По годам`','листы `По месяцам`, `По кварталам` и `По годам`');
method=method.replace('третьего листа с дублирующими исходными данными нет.','лист с дублирующими исходными данными не создаётся.');
const rule='\n\nУточнение выгрузки (ноябрь 2026): первым располагается лист `По месяцам`: `Год | Квартал | Месяц | КЭП физлиц | КЭП ФНС | YoY КЭП физлиц | YoY КЭП ФНС`. Одна строка — один фактически доступный месяц, по возрастанию года и месяца; YoY сравнивает тот же месяц предыдущего года. Для 2025 доступны январь–декабрь, для 2026 — январь–сентябрь. Месячные числа взяты из предоставленных файлов «2025 Серты ФЛ и ФНС.xlsx» и «Копия 2026 Серты ФЛ и ФНС.xlsx» (строки 5–6); суммы согласованы с квартальными значениями. Отсутствующая база YoY остаётся пустой. Листы `По кварталам` и `По годам` сохраняются. Будущие месяцы и расчётное распределение квартальных итогов не добавляются.';
const at=method.indexOf('\n',method.indexOf('третьего листа'));
// Keep the monthly addition beside the existing XLSX contract.
const line=method.split('\n').find(l=>l.includes('Лист `По годам` содержит:'));
assert.ok(line);
method=method.replace(line,line+rule);
await writeFile('docs/COMPETITOR_PAGE_METHOD.md',method);
console.log('Imported 21 months; all seven quarters reconciled.');
