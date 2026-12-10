import assert from 'node:assert/strict';
import {comparison} from '../src/data/comparison.js';
assert.equal(comparison.capabilityRows.length,8);
for(const p of comparison.players)for(const row of comparison.capabilityRows){
 const d=p.profile.functionalityV2[row.group][row.key];
 assert.ok(['available','conditional','unconfirmed'].includes(d.status),p.key+row.key);
 assert.ok(d.description&&d.comparisonNote);
 assert.ok(d.sources?.some(s=>s.href),p.key+row.key+' source');
}
const profiles=Object.fromEntries(comparison.players.map(p=>[p.key,p.profile.functionalityV2]));
assert.equal(profiles.osnovanie.user.nfc.status,'conditional');
assert.equal(profiles.osnovanie.user.mobileWithoutToken.status,'unconfirmed');
assert.equal(profiles.taxcom.organization.apiIntegrations.status,'available');
assert.equal(profiles.taxcom.organization.certificateManagement.status,'available');
assert.match(profiles.taxcom.organization.apiIntegrations.description,/рекомендован/);
assert.equal(profiles.astral.user.personalAccount.status,'available');
assert.equal(profiles.astral.user.nfc.status,'conditional','NFC evidence in the approved mobile scenario must reach comparison');
assert.equal(profiles.astral.user.nfc.solutionName,profiles.astral.user.mobileSignature.solutionName);
assert.ok(profiles.astral.user.nfc.sources.some(s=>s.href.includes('dobavlenie-sertifikata-s-tokena')));
assert.match(profiles.kontur.user.nfc.description,/Диадоке и Логистике/);
assert.match(profiles.kontur.user.remoteScenarios.description,/Госключ/);
assert.ok(profiles.astral.organization.mchd.sources.some(s=>s.href==='https://astral.ru/products/astral-doverennost/'));
assert.match(profiles.osnovanie.organization.mchd.description,/2024/);
for(const p of comparison.players){
 assert.equal(p.profile.functionalityV2.user.personalAccount.scope,'standard-client-without-corporate-solution');
 assert.ok(p.profile.functionalityV2.user.remoteIssuance);
 assert.ok(p.profile.functionalityV2.user.remoteRenewal);
}
assert.ok(!profiles.astral.user.personalAccount.comparisonNote.includes('КЦР'));
assert.ok(!profiles.astral.user.personalAccount.sources.some(s=>s.href.endsWith('/kcr/')));
assert.equal(profiles.taxcom.user.remoteIssuance.status,'unconfirmed');
assert.equal(profiles.taxcom.user.remoteRenewal.status,'conditional');
assert.ok(!comparison.capabilityRows.some(r=>r.key==='remoteScenarios'));
assert.match(comparison.capabilityAnalysis,/Основание и Тензор/);
assert.ok(!comparison.capabilityAnalysis.includes('Преимущество Контура относительно Такскома'));
console.log('40 capability cells: ordinary accounts, separate issuance/renewal, sources and scenario boundaries passed');
