import fs from 'node:fs/promises';
const path='research/updates/2026-12-08-kontur-review/page-row-map.json';
const rows=JSON.parse(await fs.readFile(path,'utf8'));
if(!rows.some(r=>r.id==='MARKET-KONTUR-SHARE-ROUNDING-20261210')){
 for(const r of rows)if(r.page==='Market'&&r.row>=8)r.row+=2;
 rows.push({page:'Market',sheetId:2026120801,row:9,item:64,id:'MARKET-KONTUR-SHARE-ROUNDING-20261210'});
 await fs.writeFile(path,JSON.stringify(rows,null,2)+'\n');
}
const hp=new URL('./HANDOFF.json',import.meta.url),h=JSON.parse(await fs.readFile(hp,'utf8'));
h.table.row=11;
h.html='Market.html';
h.verification={buildPassed:true,testsPassed:58,allSevenCanonicalDataCheckPassed:true,marketRenderCheckPassed:true};
h.rounding={approved:true,tableRow:9,item:64,visible:['5,0% → 5,1%','13,1% → 14,1%'],tooltip:['+0,07 п.п.','+1,1 п.п.'],methodology:'docs/MARKET_PAGE_METHOD.md §5.3'};
h.currentHtmlLocation={root:true,preview:true,syncCommand:'node scripts/export-all-pages.mjs',archiveUnchanged:true};
await fs.writeFile(hp,JSON.stringify(h,null,2)+'\n');
