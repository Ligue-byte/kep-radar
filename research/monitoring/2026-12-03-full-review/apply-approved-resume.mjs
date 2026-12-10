import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {market} from '../../../src/data/market.js';
const dir=new URL('./',import.meta.url),read=async p=>JSON.parse(await fs.readFile(p,'utf8'));
const live=(await read(new URL('approval-live-resume.json',dir))).structuredContent;
const rows=live.sheets[0].data.find(x=>x.startRow===48).rowData.map((r,i)=>({row:i+49,cells:r.values.map(c=>c.formattedValue||'')}));
const approved=n=>{const r=rows.find(r=>r.row===n);assert.equal(r.cells[5],'Согласовано');return r;};
const before={market:await fs.readFile('src/data/market.js','utf8'),signals:await fs.readFile('src/data/market-signals.js','utf8'),history:await fs.readFile('research/demographics/history.json','utf8')};
await fs.writeFile(new URL('data-before-resume.json',dir),JSON.stringify(before,null,2));
// Approval applies to the exact v1 texts; rewritten v2 conclusions stay pending.
const conclusion=approved(54).cells[3].split('\n\n');assert.equal(conclusion.length,3);
const old=market.conclusions[3];
let text=before.market.replace(`title: '${old.title}',\n      fact: '${old.fact}',\n      implication: '${old.implication}'`.replaceAll('\n','\r\n'),`title: '${conclusion[0]}',\n      fact: '${conclusion[1]}',\n      implication: '${conclusion[2]}'`);
if(text===before.market)text=before.market.replace(`title: '${old.title}',\n      fact: '${old.fact}',\n      implication: '${old.implication}'`,`title: '${conclusion[0]}',\n      fact: '${conclusion[1]}',\n      implication: '${conclusion[2]}'`);
assert.notEqual(text,before.market,'Conclusion replacement failed');await fs.writeFile('src/data/market.js',text);
const history=JSON.parse(before.history);approved(55);approved(56);approved(57);
history.updatedAt='2026-12-03';history.reviewStatus='approved';history.reportingPeriod.end='2026-10-31';history.reportingPeriod.label='ЮЛ и ИП — октябрь · НПД — сентябрь 2026';
history.reportingPeriod.stockCutoffs={legalEntities:'2026-11-01',entrepreneursAndFarms:'2026-11-01',npd:'2026-09-30'};
history.reportingPeriod.caveat=approved(57).cells[3].split('\n\n')[1];
history.displayPoints.legalEntities.push('2026-11-01');history.displayPoints.entrepreneursAndFarms.push('2026-11-01');
history.approvalBasis='Google Sheet rows55–57 / MA-20261202-DEMOGRAPHY-*, v1/v1.1; live snapshot approval-live-resume.json; user request to apply approved versions 03.12.2026.';
await fs.writeFile('research/demographics/history.json',JSON.stringify(history,null,2)+'\n');
const oldRegistry=await read('research/market/signals/registry-2026-12-02-approved.json');
const registry=structuredClone(oldRegistry);registry.reviewedAt='2026-12-03';
for(const [row,id] of [[60,'arb-hr-edi-draft'],[61,'fns-trusted-notaries']]){approved(row);registry.currentIds=registry.currentIds.filter(x=>x!==id);const event=registry.events.find(e=>e.id===id);event.history.push({date:'2026-12-03',action:'removed-from-current',reason:rows.find(r=>r.row===row).cells[3],approvalId:rows.find(r=>r.row===row).cells[15]});}
const tbank=registry.events.find(e=>e.id==='tbank-top10-october-2026');tbank.status=approved(50).cells[3];tbank.displayDate=tbank.status;
const goskey=approved(62).cells[3].split('\n\n');
const event={id:'diadoc-goskey-2026-11',type:'competitor',publishedAt:'2026-11-12',status:goskey[0],title:goskey[1],description:goskey[2],meaning:goskey[3],details:[goskey[2],goskey[3]],sources:[{label:'Контур · 12.11.2026 ↗',href:'https://kontur.ru/articles/news/89330-kontur_uprostil_podklyuchenie_k_ed'}],history:[{date:'2026-12-03',action:'added',approvalId:'MA-20261202-GOSKEY',version:'v1'}]};
// Reuse the precise approved Kontur news URL from the current source model below.
const {kontur}=await import('../../../src/data/kontur.js');
const raw=JSON.stringify(kontur);const urls=raw.match(/https:[^"\s]*89330[^"\s]*/g)||[];assert(urls.length,'Approved Diadoc source URL not found');event.sources[0].href=urls[0];
event.displayDate=event.status;
registry.events.push(event);registry.currentIds.push(event.id);assert.equal(registry.currentIds.length,5);
const path='research/market/signals/registry-2026-12-03-approved.json';await fs.writeFile(path,JSON.stringify(registry,null,2)+'\n');
await fs.writeFile('src/data/market-signals.js',`// Generated from ${path}; do not edit factual content here.\nexport const marketSignalsData = ${JSON.stringify(registry,null,2)};\n`);
await fs.writeFile(new URL('applied-resume.json',dir),JSON.stringify({asOf:'2026-12-03',rows:[50,54,55,56,57,60,61,62],methodologyApproval:'research/updates/2026-12-03-methodology/approval.json',pendingRows:[51,52,53,58,59,63,64,65,66,67,68],publicationStatus:'not-published',registry:path},null,2));
console.log('Applied exact approved Market versions; publication pending.');
