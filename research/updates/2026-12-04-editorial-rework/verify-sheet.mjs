import fs from 'node:fs/promises';import {createHash} from 'node:crypto';import assert from 'node:assert/strict';
const dir='research/updates/2026-12-04-editorial-rework';
const before=JSON.parse(await fs.readFile(`${dir}/sheet-before.json`,'utf8')).structuredContent;
const after=JSON.parse(await fs.readFile(`${dir}/sheet-final.json`,'utf8')).structuredContent;
const get=(d,s,r,c)=>d.sheets.find(x=>x.properties.sheetId===s).data[0].rowData[r]?.values[c]||{};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);const failures=[];
for(let r=5;r<48;r++)for(let c=0;c<17;c++)if(!same(get(before,1945117190,r,c),get(after,1945117190,r,c)))failures.push(`Historical cell ${r+1}:${c+1}`);
for(let r=48;r<93;r++)for(const c of [4,5,9,10,11,15,16])if(!same(get(before,1945117190,r,c),get(after,1945117190,r,c)))failures.push(`Protected cell ${r+1}:${c+1}`);
const requests=[...JSON.parse(await fs.readFile(`${dir}/sheet-requests.json`,'utf8')),...JSON.parse(await fs.readFile(`${dir}/coverage-requests.json`,'utf8'))];let checked=0;
for(const request of requests){const u=request.updateCells;if(!u)continue;for(let i=0;i<u.rows.length;i++)for(let j=0;j<u.rows[i].values.length;j++){
 const expected=u.rows[i].values[j],actual=get(after,u.start.sheetId,u.start.rowIndex+i,u.start.columnIndex+j);
 for(const field of u.fields.split(',')){
  const normalize=x=>x===undefined||x===''||(Array.isArray(x)&&!x.length)?null:x;
  const links=cell=>{let runs=cell.textFormatRuns;if(!runs?.length&&cell.userEnteredFormat?.textFormat?.link)runs=[{startIndex:0,format:{link:cell.userEnteredFormat.textFormat.link}}];return normalize(runs?.map(x=>({start:x.startIndex||0,link:x.format?.link?.uri||null})));};
  if(field==='textFormatRuns'?!same(links(expected),links(actual)):!same(normalize(expected[field]),normalize(actual[field])))failures.push(`Readback ${u.start.sheetId}:${u.start.rowIndex+i+1}:${u.start.columnIndex+j+1}:${field}`);
 }checked++;
}}
for(let r=48;r<93;r++)for(let c=0;c<17;c++){
 const old=get(before,1945117190,r,c),now=get(after,1945117190,r,c);
 if(old.note&&!now.note?.includes(old.note))failures.push(`Lost note ${r+1}:${c+1}`);
 if(!same(old.dataValidation,now.dataValidation))failures.push(`Validation changed ${r+1}:${c+1}`);
 const style=cell=>{const s=structuredClone(cell.userEnteredFormat);if([1,7].includes(c)&&s?.textFormat)for(const k of ['link','foregroundColor','foregroundColorStyle','underline'])delete s.textFormat[k];return s;};
 if(!same(style(old),style(now)))failures.push(`Unrelated format changed ${r+1}:${c+1}`);
}
const hashes=JSON.parse(await fs.readFile(`${dir}/protected-files-before.json`,'utf8'));const changed=[];
for(const x of hashes){const hash=createHash('sha256').update(await fs.readFile(x.path)).digest('hex');if(hash!==x.sha256)changed.push(x.path);}
const validation=JSON.parse(await fs.readFile(`${dir}/field-validation.json`,'utf8'));
const report={checkedAt:new Date().toISOString(),readBackCells:checked,protectedUserCells:45*7,historicalCells:43*17,protectedFileCount:hashes.length,changedProtectedFiles:changed,failures,activeFieldFailures:validation.filter(x=>['active','blocked'].includes(x.disposition)&&!x.ok),historicalUnchangedFieldFlags:validation.filter(x=>x.disposition==='closed_published'&&!x.ok),scope:{reputation:'deferred by user',site:'unchanged',publishing:'not requested and not performed'}};
await fs.writeFile(`${dir}/verification.json`,JSON.stringify(report,null,2));
console.log(JSON.stringify(report));assert.equal(failures.length,0);assert.equal(changed.length,0);assert.equal(report.activeFieldFailures.length,0);
