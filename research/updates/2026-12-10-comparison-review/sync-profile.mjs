import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {competitors} from '../../../src/data/competitors.js';
const dir='research/updates/2026-12-10-comparison-review';
const profile=structuredClone(competitors.astral),mobile=profile.functionalityV2.user.mobileSignature;
assert.equal(mobile.status,'conditional');
const sourceLinks=mobile.sources.filter(s=>s.href.includes('dobavlenie-sertifikata-s-tokena')||s.href.includes('podpisanie-dokumenta-sertifikatom-s-tokena'));
assert.equal(sourceLinks.length,2);
profile.functionalityV2.user.nfc={status:'conditional',solutionName:mobile.solutionName,solutionInfo:mobile.solutionInfo,description:'Подписание КЭП с NFC-токеном в Доки; для сертификата физлица в организационном сценарии нужна МЧД.',comparisonNote:'КЭП с NFC-токена в Доки; для сертификата физлица нужна МЧД в профиле.',sources:sourceLinks.map((s,i)=>({...s,label:i===0?'Доки — добавление сертификата ↗':'Доки — подписание с токеном ↗'})),checkedAt:mobile.checkedAt};
assert.deepEqual(profile.presenceV2,competitors.astral.presenceV2);
let text=await fs.readFile('src/data/competitors.js','utf8');const start=text.indexOf('{',text.indexOf('  astral:'));let depth=0,quote=null,escaped=false,end=-1;
for(let i=start;i<text.length;i++){const c=text[i];if(quote){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c===quote)quote=null;continue;}if(c==='"'||c==="'"||c==='`')quote=c;else if(c==='{')depth++;else if(c==='}'&&--depth===0){end=i+1;break;}}
assert.ok(start>=0&&end>start);await fs.writeFile('src/data/competitors.js',text.slice(0,start)+JSON.stringify(profile,null,2)+text.slice(end));
await fs.copyFile('src/data/competitors.js',`${dir}/canonical-after.js`);
console.log('Astral NFC field synchronized with already approved Doki mobile evidence.');
