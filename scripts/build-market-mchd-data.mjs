import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

const source=JSON.parse(await readFile('research/market/mchd/verified-snapshots-2026-11-05.json','utf8'));
// Only the two reviewed, comparable observations are approved for publication.
const approvedDates=['2026-05-04','2026-06-21'];
const snapshots=source.snapshots.filter(item=>approvedDates.includes(item.asOf));
assert.equal(snapshots.length,approvedDates.length);
for(const snapshot of snapshots){
  for(const metric of ['transferred','requested']){
    assert.equal(new Set(snapshot[metric].map(([name])=>name)).size,snapshot[metric].length);
    for(const name of ['СКБ Контур','Сертум-Про'])assert.ok(snapshot[metric].some(([node])=>node===name));
    assert.ok(snapshot[metric].every(([,value])=>Number.isFinite(value)&&value>=0));
  }
  assert.ok(Number.isFinite(snapshot.portalFnsTransferred)&&snapshot.portalFnsTransferred>=0);
}
const data={checkedAt:source.checkedAt,source:source.source,snapshots};
await writeFile('src/data/market-mchd.js','// Generated from verified MCHD source observations.\nexport const marketMchdData = '+JSON.stringify(data,null,2)+';\n');
console.log('Published MCHD data generated: '+snapshots.length+' reviewed periods.');
