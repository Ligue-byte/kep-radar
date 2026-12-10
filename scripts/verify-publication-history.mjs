import { chromium } from 'file:///C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createServer} from 'node:http';

const browser=await chromium.launch({channel:'msedge',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:1000},acceptDownloads:true});
const base=process.env.RADAR_TEST_URL||'http://127.0.0.1:4417/';
const output=path.resolve('research/updates/2026-12-03-period-selector/verification');
await fs.mkdir(output,{recursive:true});
const errors=[],checks=[];page.on('pageerror',e=>errors.push(e.message));
const prefixServer=createServer(async(request,response)=>{
 const pathname=decodeURIComponent(new URL(request.url,'http://localhost').pathname);
 const prefix=['/github-project/','/group/gitlab-project/'].find(prefix=>pathname.startsWith(prefix));
 if(!prefix){response.writeHead(404).end();return;}
 const relative=pathname.slice(prefix.length)||'index.html',filename=path.resolve('dist',relative),root=path.resolve('dist');
 if(!filename.startsWith(root+path.sep)){response.writeHead(403).end();return;}
 const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg'};
 try{const bytes=await fs.readFile(filename);response.writeHead(200,{'Content-Type':mime[path.extname(filename)]||'application/octet-stream'}).end(bytes);}
 catch{response.writeHead(404).end();}
});
await new Promise(resolve=>prefixServer.listen(0,'127.0.0.1',resolve));
const trigger=()=>page.getByRole('button',{name:'Выбрать период Radar'});
const choose=async(id)=>{await trigger().click();await page.locator('[role=option][data-period="'+id+'"]').click();await page.waitForLoadState('networkidle');await trigger().waitFor();};
try{
 await page.goto(base+'#market');
 await trigger().waitFor({timeout:5000});
 assert.equal((await trigger().innerText()).toLowerCase(),'янв–окт 2026');
 await trigger().click();assert.deepEqual(await page.locator('[role=option]').allTextContents(),['Янв–окт 2026','Янв–сен 2026']);
 await page.screenshot({path:path.join(output,'working-market-periods.png'),animations:'disabled'});
 await trigger().press('Escape');checks.push('Current working Market has two short periods in descending order');
 await choose('2026-09');assert.match(await page.locator('h1').innerText(),/январь–сентябрь/);assert.match(page.url(),/period=2026-09/);
 await page.locator('nav a[href="#kontur"]').click();await page.locator('h1').filter({hasText:/Контур/}).waitFor();await trigger().waitFor();
 assert.equal(await page.locator('[data-kontur-categories]').count(),0);
 await choose('2026-10');assert.match(await page.locator('h1').innerText(),/Контур/);assert.equal(await page.locator('[data-kontur-categories]').count(),1);
 checks.push('Archive uses its own data and preserves route when switching back');
 await page.goBack();await trigger().waitFor();assert.match(page.url(),/period=2026-09/);
 await page.goForward();await trigger().waitFor();assert.match(page.url(),/period=2026-10/);
 await page.reload();await trigger().waitFor();assert.match(await page.locator('h1').innerText(),/Контур/);checks.push('History and reload preserve period');
 await page.goto(base+'?period=2026-09#market');await trigger().waitFor();assert.match(await page.locator('h1').innerText(),/январь–сентябрь/);
 const downloading=page.waitForEvent('download');await page.locator('.ranking-download').first().click();const download=await downloading;await download.saveAs(path.join(output,'september.xlsx'));checks.push('Historical XLSX downloads');
 for(const route of ['market','kontur','comparison','competitor/osnovanie','competitor/tenzor','competitor/taxcom','competitor/astral']){
   await page.goto(base+'?period=2026-09#'+route);await trigger().waitFor();assert.equal(await page.locator('[data-radar-period-picker]').count(),1);
 }checks.push('Selector persists on all seven routes');
 await page.goto(base+'#market');await trigger().waitFor();await page.setViewportSize({width:390,height:844});await trigger().click();
 const list=page.locator('[role=listbox]');const box=await list.boundingBox();assert.ok(box.x>=0&&box.x+box.width<=390);
 await page.screenshot({path:path.join(output,'working-market-mobile.png'),animations:'disabled'});
 await list.evaluate(list=>{for(let n=0;n<12;n++){const row=list.firstElementChild.cloneNode(true);row.textContent='Проверка прокрутки '+n;list.append(row);}});
 assert.ok(await list.evaluate(el=>el.clientHeight<el.scrollHeight&&el.getBoundingClientRect().height<=170));
 await page.locator('[role=option]').last().focus();assert.ok(await list.evaluate(el=>el.scrollTop>0));checks.push('Mobile menu and long-list scrolling');
 await page.setViewportSize({width:1440,height:1000});
 for(const prefix of ['/github-project/','/group/gitlab-project/']){
   const url='http://127.0.0.1:'+prefixServer.address().port+prefix;
   await page.goto(url+'#market');await trigger().waitFor();await choose('2026-09');assert.ok(page.url().startsWith(url+'publications/2026-09/index.html'));
   await choose('2026-10');assert.ok(page.url().startsWith(url+'index.html'));assert.match(await page.locator('h1').innerText(),/январь–октябрь/);
 }checks.push('GitHub and nested GitLab Pages path prefixes retain working period URLs');
 await page.goto(base+'?period=2026-08#market');await page.getByRole('heading',{name:'Для этого периода нет сохранённого обзора'}).waitFor();
 await choose('2026-10');assert.match(await page.locator('h1').innerText(),/январь–октябрь/);checks.push('Unavailable period can be recovered with the selector');
 await page.goto(pathToFileURL(path.resolve('Рынок УЦ — просмотр.html')).href+'#market');await trigger().waitFor();await choose('2026-09');assert.match(await page.locator('h1').innerText(),/январь–сентябрь/);
 await choose('2026-10');assert.match(await page.locator('h1').innerText(),/январь–октябрь/);checks.push('Standalone HTML switches periods without a server');
 assert.deepEqual(errors,[]);const result={pass:true,checks,browserErrors:errors};await fs.writeFile(path.join(output,'browser-checks.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}finally{await browser.close();await new Promise(resolve=>prefixServer.close(resolve));}
