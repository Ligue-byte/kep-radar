import {chromium} from 'file:///C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs';
import fs from 'node:fs/promises';import assert from 'node:assert/strict';
const root=new URL('verification/',import.meta.url);await fs.mkdir(root,{recursive:true});
const base=process.env.RADAR_TEST_URL||'http://127.0.0.1:4399/',browser=await chromium.launch({channel:'msedge',headless:true}),checks=[];
try{const page=await browser.newPage({viewport:{width:1440,height:1000},acceptDownloads:true}),errors=[];page.on('pageerror',e=>errors.push(e.message));
for(const width of[1440,390]){await page.setViewportSize({width,height:1000});for(const route of['market','kontur','competitor/osnovanie','competitor/tenzor','competitor/taxcom','competitor/astral','comparison']){
 await page.goto(base+'#'+route,{waitUntil:'networkidle'});await page.locator('h1').first().waitFor();
 assert.equal(await page.locator('[data-radar-period-picker]').count(),1);
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);assert.equal(overflow,false,'Page overflow '+route+' '+width);
 const title=await page.locator('h1').first().innerText();checks.push({route,width,title});await page.screenshot({path:new URL(route.replace('/','-')+'-'+width+'.png',root).pathname.replace(/^\/([A-Z]:)/,'$1'),fullPage:true,animations:'disabled'});
}}
await page.setViewportSize({width:1440,height:1000});await page.goto(base+'#market');
assert.match(await page.locator('#period-picker-value').innerText(),/Янв–окт 2026/);
const more=page.locator('[data-expand-events]');if(await more.count())await more.click();
assert.equal(await page.locator('[data-event="arb-hr-edi-draft"]').count(),0);assert.equal(await page.locator('[data-event="fns-trusted-notaries"]').count(),0);assert.equal(await page.locator('[data-event="diadoc-goskey-2026-11"]').count(),1);
await page.locator('#market-demographics summary').click();
assert.match(await page.locator('#market-demographics').innerText(),/3\s*045\s*174/);assert.match(await page.locator('#market-demographics').innerText(),/5\s*113\s*265/);
const downloadPromise=page.waitForEvent('download');await page.locator('.ranking-download').first().click();const dl=await downloadPromise;await dl.saveAs(new URL('market-october.xlsx',root).pathname.replace(/^\/([A-Z]:)/,'$1'));
assert.deepEqual(errors,[]);await page.goto(base+'reviews/2026-12-03.html');assert.equal(await page.locator('article').count(),9);
await fs.writeFile(new URL('release-checks.json',root),JSON.stringify({base,checks,consoleErrors:errors,approvedReportRows:9,xlsx:'market-october.xlsx'},null,2));console.log(JSON.stringify({routes:checks.length,errors,approvedReportRows:9}));
}finally{await browser.close();}
