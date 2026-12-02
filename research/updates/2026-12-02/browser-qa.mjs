import {chromium} from 'file:///C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs';
import {writeFile,readdir,readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const dir='research/updates/2026-12-02',browser=await chromium.launch({channel:'msedge',headless:true});
const errors=[],checks=[];
const page=await browser.newPage({viewport:{width:1440,height:1000}});
page.on('pageerror',e=>errors.push(String(e)));
const routes=['market','kontur','competitor/osnovanie','competitor/tenzor','competitor/taxcom','competitor/astral','comparison','market-signals','kontur/events'];
for(const route of routes){
 await page.goto('http://127.0.0.1:4399/#'+route);await page.waitForTimeout(100);
 checks.push({type:'public',route,heading:await page.locator('h1').allTextContents(),length:(await page.locator('body').innerText()).length});
 if(route==='market')assert.match(await page.locator('body').innerText(),/17,7/);
 if(route==='kontur'){assert.match(await page.locator('body').innerText(),/897/);assert.doesNotMatch(await page.locator('body').innerText(),/КЭП по категориям/);}
 if(route==='competitor/osnovanie'){assert.match(await page.locator('body').innerText(),/Нет данных/);assert.doesNotMatch(await page.locator('body').innerText(),/требуется отдельное значение/);}
 if(route==='competitor/tenzor')assert.match(await page.locator('body').innerText(),/470/);
 if(route==='competitor/taxcom')assert.match(await page.locator('body').innerText(),/завершилась 30 ноября/);
 if(route==='comparison')assert.match(await page.locator('body').innerText(),/По показанным ценам/);
 assert.doesNotMatch(await page.locator('body').innerText(),/undefined|NaN|ВЫВОД RADAR/);
}
const files=(await readdir('.')).filter(n=>n.endsWith('— просмотр.html'));assert.equal(files.length,7);
for(const file of files){await page.goto(pathToFileURL(process.cwd()+'/'+file).href);await page.waitForTimeout(70);checks.push({type:'standalone',file,heading:await page.locator('h1').allTextContents(),length:(await page.locator('body').innerText()).length});assert.ok((await page.locator('body').innerText()).length>1500);assert.doesNotMatch(await page.locator('body').innerText(),/undefined|NaN|ВЫВОД RADAR/);}
await page.setViewportSize({width:390,height:844});
for(const route of routes.slice(0,7)){await page.goto('http://127.0.0.1:4399/#'+route);await page.waitForTimeout(70);checks.push({type:'mobile',route,overflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)});}
await page.goto('http://127.0.0.1:4399/#kontur');await page.setViewportSize({width:1440,height:1000});await page.screenshot({path:dir+'/kontur-desktop.png',fullPage:true});
await page.goto('http://127.0.0.1:4399/#comparison');await page.screenshot({path:dir+'/comparison-desktop.png',fullPage:true});
await browser.close();
await writeFile(dir+'/browser-checks.json',JSON.stringify({checks,errors},null,2));
console.log(JSON.stringify({checks,errors},null,2));assert.equal(errors.length,0);
