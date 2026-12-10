import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import { chromium } from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs';
const root = new URL('./',import.meta.url);
const targets = JSON.parse(await fs.readFile(new URL(process.argv[2] || 'targets.json',root),'utf8'));
const browser = await chromium.launch({channel:'msedge',headless:true});
const context = await browser.newContext({viewport:{width:1440,height:1000},locale:'ru-RU'});
const manifest=JSON.parse(await fs.readFile(new URL('capture-manifest.json',root),'utf8').catch(()=> '[]'));
for(const target of targets){
 const page=await context.newPage();
 const entry={id:target.id,url:target.url,checkedAt:new Date().toISOString(),method:'Edge headless Playwright'};
 try{
  const response=await page.goto(target.url,{waitUntil:'domcontentloaded',timeout:30000});
  await page.waitForTimeout(1500);
  entry.status=response?.status();entry.finalUrl=page.url();entry.title=await page.title();
  const body=await page.locator('body').innerText();
  await fs.writeFile(new URL(`evidence/${target.id}.txt`,root),body);
  const domText=await page.locator('body').evaluate(el=>{const copy=el.cloneNode(true);copy.querySelectorAll('script,style,noscript').forEach(x=>x.remove());return copy.textContent});
  await fs.writeFile(new URL(`evidence/${target.id}-domtext.txt`,root),domText);
  const html=await page.content();await fs.writeFile(new URL(`evidence/${target.id}.html`,root),html);
  entry.sha256=crypto.createHash('sha256').update(html).digest('hex');entry.textLength=body.length;
  const links=await page.locator('a[href]').evaluateAll(nodes=>nodes.map(a=>({text:a.innerText,href:a.href})));
  await fs.writeFile(new URL(`evidence/${target.id}-links.json`,root),JSON.stringify(links,null,2));
  if(target.screenshot)await page.screenshot({path:new URL(`evidence/${target.id}.png`,root).pathname.replace(/^\//,''),fullPage:true});
 }catch(error){entry.error=String(error)}
 manifest.push(entry);await fs.writeFile(new URL('capture-manifest.json',root),JSON.stringify(manifest,null,2));
 console.log(JSON.stringify(entry));await page.close();
}
await browser.close();
