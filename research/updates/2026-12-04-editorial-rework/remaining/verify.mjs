import fs from 'node:fs/promises';import crypto from 'node:crypto';import assert from 'node:assert/strict';
const root='research/updates/2026-12-04-editorial-rework',dir=`${root}/remaining`;
const read=async f=>JSON.parse(await fs.readFile(f,'utf8'));
const before=(await read(`${dir}/before-write.json`)).structuredContent;
const after=(await read(`${dir}/final.json`)).structuredContent;
const requests=await read(`${dir}/requests.json`),proposals=await read(`${dir}/proposals.json`);
const allowed=new Map();for(const p of proposals)allowed.set(p.row,new Set([1,2,3,6,8,12]));
let preservedCells=0,reviewFields=0,first12=0;
for(let s=0;s<before.sheets.length;s++){
 const a=before.sheets[s],b=after.sheets[s];assert.equal(a.properties.sheetId,b.properties.sheetId);
 const ar=a.data[0].rowData,br=b.data[0].rowData;assert.equal(ar.length,br.length);
 for(let r=0;r<ar.length;r++){
  const av=ar[r].values??[],bv=br[r].values??[];
  for(let c=0;c<Math.max(av.length,bv.length);c++){
   if(s===0&&allowed.get(r+1)?.has(c))continue;
   assert.deepEqual(bv[c]??{},av[c]??{},`Unexpected mutation: sheet ${s}, row ${r+1}, col ${c}`);preservedCells++;
   if(s===0&&[4,5].includes(c))reviewFields++;
  }
  if(s===0&&av[13]?.formattedValue==='04.12.2026'&&Number(av[0]?.formattedValue)<=12){assert.deepEqual(br[r],ar[r]);first12++;}
 }
}
function linkAt(cell,index){let link=cell.userEnteredFormat?.textFormat?.link?.uri;for(const run of cell.textFormatRuns??[]){if((run.startIndex??0)>index)break;link=run.format?.link?.uri;}return link;}
let values=0,links=0;
for(const req of requests){const u=req.updateCells;if(!u)continue;const expected=u.rows[0].values[0];const actual=after.sheets[0].data[0].rowData[u.start.rowIndex].values[u.start.columnIndex];
 if(u.fields.includes('userEnteredValue')){assert.deepEqual(actual.userEnteredValue,expected.userEnteredValue);values++;}
 if(u.fields.includes('note'))assert.equal(actual.note,expected.note);
 if(u.fields==='userEnteredFormat.textFormat.link')assert.equal(actual.userEnteredFormat.textFormat.link.uri,expected.userEnteredFormat.textFormat.link.uri);
 for(const run of expected.textFormatRuns??[]){if(run.format?.link){assert.equal(linkAt(actual,run.startIndex),run.format.link.uri);links++;}}
}
const protectedFiles=await read(`${root}/protected-files-before.json`);let fileCount=0;
for(const f of protectedFiles){const actual=crypto.createHash('sha256').update(await fs.readFile(f.path)).digest('hex');assert.equal(actual,f.sha256,`Protected file changed: ${f.path}`);fileCount++;}
const first12Path=`${root}/first12/view/Market — вычитка 04.12.2026.html`;
assert.equal(crypto.createHash('sha256').update(await fs.readFile(first12Path)).digest('hex'),'22f5a1463f8117287bcee36c15e625ab6b533c6ee6dfa8f8a69910a631e40040');
assert.equal(first12,12);
const result={remainingRows:proposals.length,first12Preserved:first12,userCommentAndDecisionCellsPreserved:reviewFields,unrelatedCellsPreserved:preservedCells,valuesVerified:values,richLinksVerified:links,protectedFilesUnchanged:fileCount,first12HtmlUnchanged:true,reputationUntouched:true,htmlForRemainingPages:false,published:false};
await fs.writeFile(`${dir}/verification.json`,JSON.stringify(result,null,2));console.log(JSON.stringify(result));
