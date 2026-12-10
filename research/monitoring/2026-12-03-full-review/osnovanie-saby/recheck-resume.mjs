import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import { chromium } from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs';
const root = new URL('./evidence/',import.meta.url);
const browser = await chromium.launch({channel:'msedge',headless:true});
const context = await browser.newContext({locale:'ru-RU'});
const out=[];
for(const [id,url] of [
 ['osnovanie-registry-correct-resume','https://e-trust.gosuslugi.ru/registry/accreditation/1105260001175'],
 ['osnovanie-documents-resume','https://uc-osnovanie.ru/dokumenty/'],
 ['tensor-tariffs-moscow-resume','https://tensor.ru/uc/tariffs'],
 ['saby-tariffs-info-resume','https://saby.ru/tariffs/info'],
 ['saby-goskey-journal-resume','https://online.saby.ru/article/93cb5de7-a9fa-4a06-ba42-5ce2b44eea5e'],
 ['osnovanie-longread-resume','https://uc-osnovanie.ru/longread/'],
 ['osnovanie-bank-resume','https://partner.bank-tochka.ru/osnovanie/?referer1=fp'],
 ['osnovanie-mchd-resume','https://uc-osnovanie.ru/mchd/']
]) {
 const page=await context.newPage(); const row={id,url,checkedAt:new Date().toISOString(),method:'Edge headless Playwright'};
 try { const r=await page.goto(url,{waitUntil:'domcontentloaded',timeout:25000}); await page.waitForTimeout(3000);
 if(id.includes('tariffs-moscow')) { await page.locator('.sbis_ru-RegionChooser__name').first().click(); await page.locator('.js-chooserPanelItem[data-id="77"]').click(); await page.waitForTimeout(1500);const closed=page.locator('.sbis_ru-UC-Tariffs-head:not(.opened)'); for(let n=await closed.count();n>0;n--){await closed.first().click();} }
 const text=await page.locator('body').innerText(); const html=await page.content();
 row.status=r?.status();row.finalUrl=page.url();row.sha256=crypto.createHash('sha256').update(html).digest('hex');row.textLength=text.length;
 await fs.writeFile(new URL(id+'.txt',root),text);await fs.writeFile(new URL(id+'.html',root),html);
 const links=await page.locator('a[href]').evaluateAll(nodes=>nodes.map(a=>({text:a.innerText,href:a.href})));
 await fs.writeFile(new URL(id+'-links.json',root),JSON.stringify(links,null,2));
 console.log(id+' '+text.slice(0,4000));
 }catch(e){row.error=String(e);console.log(id+' '+String(e));} out.push(row);await page.close();
}
await fs.writeFile(new URL('recheck-resume-manifest.json',root),JSON.stringify(out,null,2));
await browser.close();
