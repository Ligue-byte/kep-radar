import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { buildDemographics } from '../scripts/lib/demographics.mjs';
const approvedHistory = JSON.parse(await readFile(new URL('../research/demographics/history.json', import.meta.url), 'utf8'));
const history = JSON.parse(JSON.parse(await readFile(new URL('../research/monitoring/2026-12-03-full-review/data-before-resume.json', import.meta.url), 'utf8')).history);

test('approved October stocks use their annual baselines while NPD stays at its approved September date',()=>{
 const data=buildDemographics(approvedHistory,{});
 assert.deepEqual(data.indicators.map(x=>x.current.replace(/\s/g,'')),['3045174','5113265','17678467']);
 assert.deepEqual(data.indicators.map(x=>x.change),['−3,8%','+5,9%','+20,8%']);
 assert.deepEqual(data.indicators.map(x=>x.currentAsOf),['01.11.2026','01.11.2026','30.09.2026']);
 assert.equal(data.caveat,approvedHistory.reportingPeriod.caveat);
});
test('demographics keeps indicator-specific dates, correct annual baselines and official sources', () => {
 const data = buildDemographics(history, {});
 assert.deepEqual(data.indicators.map(x => x.current.replace(/\s/g, '')), ['3058737', '5071884', '17678467']);
 assert.deepEqual(data.indicators.map(x => x.change), ['−3,4%', '+5,8%', '+20,8%']);
 assert.deepEqual(data.indicators.map(x => x.currentAsOf), ['01.10.2026', '01.10.2026', '30.09.2026']);
 assert.match(data.indicators[2].changeLabel, /30.09.2025/);
 for (const item of data.indicators) for (const point of item.points) assert.match(point.source.href, /^https:\/\/(www\.nalog|geochecki-vpd\.nalog)\.gov\.ru\//);
});
test('future and unverified observations cannot become latest and input history is preserved', () => {
 const before = JSON.stringify(history); const copy = structuredClone(history);
 copy.observations.push({...copy.observations[0],asOf:'2027-01-01',value:99}, {...copy.observations[0],asOf:'2026-11-08',status:'pending',value:99});
 assert.equal(buildDemographics(copy, {}).indicators[0].current.replace(/\s/g, ''), '3058737');
 assert.equal(JSON.stringify(history), before);
});
test('missing comparable baseline is not fabricated or replaced with zero', () => {
 const copy=structuredClone(history);copy.observations=copy.observations.filter(x=>x.asOf!=='2025-10-01');
 copy.displayPoints.legalEntities=['2026-08-01','2026-10-01']; copy.displayPoints.entrepreneursAndFarms=['2026-08-01','2026-10-01'];
 const data=buildDemographics(copy, {});assert.equal(data.indicators[0].change, '');assert.match(data.indicators[0].changeLabel,/Нет сопоставимого/);
});

test('period cutoffs exclude verified November observations without deleting history',()=>{
 const data=buildDemographics(history,{});
 assert(history.observations.some(row=>row.asOf==='2026-11-01'));
 assert.equal(data.period,'Январь–сентябрь 2026');
 assert(data.indicators.every(x=>!JSON.stringify(x).includes('01.11.2026')));
});
