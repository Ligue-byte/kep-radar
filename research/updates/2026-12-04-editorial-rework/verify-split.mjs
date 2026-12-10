import fs from 'node:fs/promises';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
const dir='research/updates/2026-12-04-editorial-rework';const load=async f=>JSON.parse(await fs.readFile(`${dir}/${f}`,'utf8'));
const before=(await load('split-before.json')).structuredContent,after=(await load('split-final-verified.json')).structuredContent;
const b=before.sheets[0].data[0].rowData,a=after.sheets[0].data[0].rowData,m=await load('split-manifest.json');
const val=(r,c)=>r?.values[c]?.userEnteredValue?.stringValue??r?.values[c]?.userEnteredValue?.numberValue??'';
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);const failures=[];
for(let old=6;old<=93;old++){
 const next=m.parentRowMap[old];
 for(const c of [4,5,9,10,11,15,16])if(!same(b[old-1].values[c],a[next-1].values[c]))failures.push(`Protected ${old}->${next}:${c+1}`);
 if(!m.changes.some(x=>x.oldRow===old))for(const c of [1,2,3,6,7,8,12,13,14])if(!same(b[old-1].values[c],a[next-1].values[c]))failures.push(`Unrelated ${old}->${next}:${c+1}`);
 for(let c=0;c<17;c++)if(b[old-1].values[c]?.note&&!a[next-1].values[c]?.note?.includes(b[old-1].values[c].note))failures.push(`Lost note ${old}->${next}:${c+1}`);
}
for(const x of m.changes){const row=a[x.row-1];if(val(row,1)!==x.b)failures.push(`Parent place ${x.row}`);if(!x.archived){if(val(row,2)!==x.c||val(row,3)!==x.d)failures.push(`Parent before/after ${x.row}`);}if(val(row,6)!==x.g)failures.push(`Parent reason ${x.row}`);}
for(const group of m.groups)for(const x of group.children){const row=a[x.row-1];for(const [col,expected]of [[1,x.b],[2,x.c],[3,x.d],[6,x.g],[15,x.id]])if(val(row,col)!==expected)failures.push(`Child ${x.row}:${col+1}`);for(const col of [4,5,9,10,11])if(val(row,col)!=='')failures.push(`Inherited decision/publication ${x.row}:${col+1}`);if(!same(row.values[5].dataValidation,b[group.parentOldRow-1].values[5].dataValidation))failures.push(`Dropdown ${x.row}`);if(row.values[1].userEnteredFormat?.textFormat?.link?.uri!=='https://ligue-byte.github.io/kep-radar-site/'+x.route)failures.push(`Route ${x.row}`);}
const current=a.slice(5).filter(r=>val(r,13)==='04.12.2026');
if(current.length!==45||!current.every((r,i)=>val(r,0)===i+1))failures.push('Current numbering');
if(new Set(a.slice(5).map(r=>val(r,15))).size!==108)failures.push('Duplicate ID');
if(!same(before.sheets[1].data,after.sheets[1].data))failures.push('Coverage changed');
const changed=[];for(const x of await load('protected-files-before.json'))if(createHash('sha256').update(await fs.readFile(x.path)).digest('hex')!==x.sha256)changed.push(x.path);
const report={checkedAt:new Date().toISOString(),originalRecordsAudited:88,newRows:20,currentRows:45,originalUserAndPublicationCellsPreserved:88*7,failures,changedProtectedSiteFiles:changed,tableRange:'A5:P113',notes:'Comments and decisions follow original IDs. New child decisions blank. Historical combined records retained, not reopened.'};
await fs.writeFile(`${dir}/split-verification.json`,JSON.stringify(report,null,2));console.log(JSON.stringify(report));assert.equal(failures.length,0);assert.equal(changed.length,0);
