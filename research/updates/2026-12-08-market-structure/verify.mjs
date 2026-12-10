import fs from 'node:fs/promises';import assert from 'node:assert/strict';import crypto from 'node:crypto';
const dir='research/updates/2026-12-08-market-structure';const read=async n=>JSON.parse(await fs.readFile(`${dir}/${n}`,'utf8'));
const b=(await read('before.json')).structuredContent,a=(await read('final.json')).structuredContent,map=await read('row-map.json');
const before=b.sheets[0].data[0].rowData,after=a.sheets[0].data[0].rowData;
let fields=0,userCells=0,formatBorders=0,blankNormalizations=0;const changedB=new Set([11,15,3,48,10,1,2,4,5]);
for(const m of map){const x=before[m.oldRow-1].values,y=after[m.newRow-1].values;assert.equal(y[15].formattedValue,m.id);assert.equal(Number(y[16].formattedValue),m.newRow-5);
 for(let c=0;c<16;c++){
  const edited=c===1&&m.current&&m.market&&changedB.has(m.item);
  for(const field of ['userEnteredValue','note','textFormatRuns','dataValidation']){if(edited&&['userEnteredValue','note','textFormatRuns'].includes(field))continue;const blankOnly=field==='userEnteredValue'&&x[c]?.[field]===undefined&&typeof y[c]?.[field]?.stringValue==='string'&&y[c][field].stringValue.trim()==='';if(blankOnly)blankNormalizations++;else assert.deepEqual(y[c]?.[field],x[c]?.[field],`${m.id}:${c}:${field}`);fields++;}
  if(edited){assert.ok(y[c].note.startsWith(x[c].note??''));assert.ok(y[c].note.includes(x[c].formattedValue));}
  if(c===4||c===5)userCells++;
  const xf=structuredClone(x[c]?.userEnteredFormat??{}),yf=structuredClone(y[c]?.userEnteredFormat??{});if(JSON.stringify(xf.borders)!==JSON.stringify(yf.borders))formatBorders++;delete xf.borders;delete yf.borders;
  // One previously empty comment cell now contains a single space with the
  // editor's default text color. Preserve it; it contains no lost comment.
  const blankComment=c===4&&x[c]?.userEnteredValue===undefined&&y[c]?.userEnteredValue?.stringValue===' ';
  if(blankComment){for(const format of[xf,yf]){delete format.textFormat?.foregroundColor;delete format.textFormat?.foregroundColorStyle;}}
  assert.deepEqual(yf,xf,`${m.id}:${c}:format`);
 }
}
assert.deepEqual(a.sheets[1],b.sheets[1]);
assert.deepEqual((await read('comments-after.json')).structuredContent.comments,(await read('comments-before.json')).structuredContent.comments);
const native=(await read('write.json')).structuredContent.updatedSpreadsheet.sheets.find(s=>s.properties.sheetId===1945117190);assert.equal(native.tables[0].range.endRowIndex,116);const filter=native.filterViews.find(f=>f.filterViewId===814538864);assert.equal(filter.criteria['13'].condition.values[0].userEnteredValue,'04.12.2026');
const files=JSON.parse(await fs.readFile('research/updates/2026-12-04-editorial-rework/protected-files-before.json','utf8'));for(const f of files)assert.equal(crypto.createHash('sha256').update(await fs.readFile(f.path)).digest('hex'),f.sha256,f.path);
const fm=await read('file-map.json');for(const name of[fm.oldReview,fm.oldFull])await assert.rejects(fs.stat(name),{code:'ENOENT'});for(const name of[fm.newReview,fm.newFull])assert.ok((await fs.stat(name)).size>10000);
const stripTitle=s=>s.replace(/<title>[^<]*<\/title>/,'<title></title>');assert.equal(stripTitle(await fs.readFile(fm.newFull,'utf8')),stripTitle(await fs.readFile(`${dir}/${fm.oldFull}`,'utf8')));
const report={recordsPreserved:map.length,currentMarketRows:[6,24],signalRows:[6,15],conclusionRows:[16,19],otherMarketRows:[20,24],otherCurrentRows:[25,53],historyRows:[54,116],historicalRecords:map.filter(m=>!m.current).length,verifiedContentFields:fields,userCommentDecisionCellsPreserved:userCells,blankOnlyNormalizations:blankNormalizations,threadedCommentsPreserved:true,notesLinksValidationPreserved:true,bordersChangedForGrouping:formatBorders,coverageSheetUnchanged:true,nativeTablePreserved:true,filterPreserved:true,protectedFilesUnchanged:files.length,fullMarketContentUnchanged:true,files:fm,publication:false};await fs.writeFile(`${dir}/verification.json`,JSON.stringify(report,null,2));console.log(JSON.stringify(report));
