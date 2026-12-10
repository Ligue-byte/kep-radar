import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import { chromium } from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs';
const root = new URL('./evidence/',import.meta.url);
const browser = await chromium.launch({channel:'msedge',headless:true});
const context=await browser.newContext({viewport:{width:1440,height:1000},locale:'ru-RU'});
const page=await context.newPage();
const out=[];
await page.goto('https://tensor.ru/uc/tariffs',{waitUntil:'domcontentloaded',timeout:30000});
for(const id of ['77','50']){
 try{
  await page.locator('.sbis_ru-RegionChooser__name').first().click();
  await page.locator(`.js-chooserPanelItem[data-id="${id}"]`).click();
  await page.waitForTimeout(3000);
  const closed=page.locator('.sbis_ru-UC-Tariffs-head:not(.opened)');
  for(let n=await closed.count();n>0;n--){await closed.first().click();}
  await page.waitForTimeout(500);
  const text=await page.locator('body').innerText();const html=await page.content();
  await fs.writeFile(new URL(`tensor-tariffs-region-${id}.txt`,root),text);
  await fs.writeFile(new URL(`tensor-tariffs-region-${id}.html`,root),html);
  const row={url:page.url(),selectedRegion:id,checkedAt:new Date().toISOString(),sha256:crypto.createHash('sha256').update(html).digest('hex')};out.push(row);console.log(JSON.stringify(row));console.log(text.slice(0,6000));
 }catch(error){out.push({region:id,error:String(error)});console.log(String(error));}
}
await fs.writeFile(new URL('tensor-region-manifest.json',root),JSON.stringify(out,null,2));
await browser.close();
