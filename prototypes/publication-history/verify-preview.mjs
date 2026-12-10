import { chromium } from 'file:///C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL,fileURLToPath } from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url)),out=path.join(root,'verification');
const browser=await chromium.launch({channel:'msedge',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:1000},acceptDownloads:true});
const base=pathToFileURL(path.join(root,'index.html')).href,errors=[],checks=[];
page.on('pageerror',e=>errors.push(e.message));
const frame=()=>page.frameLocator('#publication-frame');
const ready=id=>page.waitForFunction(id=>{const el=document.getElementById('publication-frame');return el.dataset.ready==='true'&&el.dataset.period===id&&!!el.contentDocument.querySelector('[data-radar-period-picker]');},id);
const picker=()=>frame().getByRole('button',{name:'Выбрать период Radar'});
const select=async id=>{await picker().click();await frame().locator('[role=option][data-period="'+id+'"]').click();await ready(id);};
const heading=()=>frame().getByRole('heading',{level:1});
const route=async(id,text)=>{await page.locator('nav > a[data-route="'+id+'"]').click();await heading().filter({hasText:text}).waitFor();await picker().waitFor();};
const noOverflow=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
try{
 await page.goto(base);await ready('2026-10');assert.match(await heading().innerText(),/январь–октябрь/);
 assert.equal(await page.locator('.publication-bar,.prototype-caption').count(),0);
 assert.equal((await picker().innerText()).toLowerCase(),'янв–окт 2026');
 assert.equal(await frame().locator('.eyebrow [data-radar-period-picker]').count(),1);
 checks.push('Period selector in eyebrow; no publication panel or banner');
 const liveText=await fs.readFile(path.join(out,'live-pages/market-visible.txt'),'utf8');
 const normalizeContent=text=>text.slice(text.indexOf('Рынок КЭП:')).replace(/\s+/gu,' ').trim();
 const liveContent=normalizeContent(liveText),previewContent=normalizeContent(await frame().locator('body').innerText());
 if(liveContent!==previewContent){let offset=0;while(liveContent[offset]===previewContent[offset]&&offset<liveContent.length)offset++;throw new Error('Live content differs at '+offset+': '+JSON.stringify({live:liveContent.slice(offset,offset+160),preview:previewContent.slice(offset,offset+160)}));}
 checks.push('Default period has the same visible content as the live GitHub Pages, except the period selector');
 await page.screenshot({path:path.join(out,'period-current-desktop.png'),animations:'disabled'});
 await picker().click();assert.deepEqual(await frame().locator('[role=option]').allTextContents(),['Янв–окт 2026','Янв–сен 2026']);
 assert.ok((await frame().locator('[role=listbox]').boundingBox()).height<=76);
 await page.screenshot({path:path.join(out,'period-menu-desktop.png'),animations:'disabled'});
 await picker().press('Escape');assert.equal(await picker().getAttribute('aria-expanded'),'false');
 await picker().press('ArrowDown');assert.equal(await picker().getAttribute('aria-expanded'),'true');
 await frame().locator('[role=option]').first().press('Escape');checks.push('Two compact periods newest first, with keyboard navigation');
 await picker().press('ArrowUp');assert.equal(await frame().locator('[role=option]').last().evaluate(el=>el===el.ownerDocument.activeElement),true);
 await frame().locator('[role=option]').last().press('Escape');
 await select('2026-09');assert.match(await heading().innerText(),/январь–сентябрь/);assert.match(page.url(),/period=2026-09/);
 await route('kontur',/Контур/);assert.equal(await frame().locator('[data-kontur-categories]').count(),0);
 await select('2026-10');await heading().filter({hasText:/Контур/}).waitFor();assert.equal(await frame().locator('[data-kontur-categories]').count(),1);checks.push('Route and historical category visibility');
 await page.evaluate(()=>history.back());await ready('2026-09');await page.evaluate(()=>history.forward());await ready('2026-10');
 await page.reload();await ready('2026-10');assert.match(await heading().innerText(),/Контур/);checks.push('Back, forward and reload');
 await page.locator('.competitor-menu summary').click();await page.locator('#competitor-links a[href="#competitor/tenzor"]').click();
 await heading().filter({hasText:/Тензор/}).waitFor();await select('2026-09');assert.match(await heading().innerText(),/Тензор/);checks.push('Picker after competitor navigation');
 await route('market',/Рынок КЭП/);await picker().click();await heading().click({position:{x:10,y:10}});assert.equal(await picker().getAttribute('aria-expanded'),'false');
 for(const id of ['2026-09','2026-10']){
   await select(id);const downloading=page.waitForEvent('download');await frame().locator('.ranking-download').first().click();
   const download=await downloading;await download.saveAs(path.join(out,id+'-period.xlsx'));assert.ok((await fs.stat(path.join(out,id+'-period.xlsx'))).size>1000);
 }checks.push('Historical XLSX exports');
 await select('2026-09');await frame().locator('main a[href="#kontur"]').first().click();await heading().filter({hasText:/Контур/}).waitFor();assert.match(page.url(),/period=2026-09#kontur/);checks.push('Internal links preserve period');
 await page.goto(base+'?period=2026-06#comparison');await page.getByRole('heading',{name:'Для этого периода раздел недоступен'}).waitFor();
 await page.getByRole('button',{name:'Выбрать период Radar'}).click();await page.locator('[role=option][data-period="2026-09"]').click();await ready('2026-09');checks.push('Unavailable section period selector');
 await page.goto(base+'?period=2026-08#market');await page.getByRole('heading',{name:'Для этого периода нет сохранённого обзора'}).waitFor();checks.push('Missing period state');
 await page.goto(base+'?period=2026-10#market');await ready('2026-10');await page.setViewportSize({width:390,height:844});await noOverflow();await picker().click();
 const box=await frame().locator('[role=listbox]').boundingBox();assert.ok(box.x>=0&&box.x+box.width<=390);
 await page.screenshot({path:path.join(out,'period-menu-mobile.png'),animations:'disabled'});
 await frame().locator('[role=listbox]').evaluate(list=>{
   for(let i=0;i<12;i++){const row=list.firstElementChild.cloneNode(true);row.textContent='Проверка прокрутки '+(i+1);list.append(row);}
 });
 const longList=await frame().locator('[role=listbox]').evaluate(list=>({height:list.getBoundingClientRect().height,scrollHeight:list.scrollHeight,clientHeight:list.clientHeight,overflow:getComputedStyle(list).overflowY,rowHeight:list.firstElementChild.getBoundingClientRect().height}));
 assert.ok(longList.height<=170&&longList.scrollHeight>longList.clientHeight);assert.equal(longList.overflow,'auto');assert.ok(longList.rowHeight<=32);
 await frame().locator('[role=option]').last().focus();
 assert.ok(await frame().locator('[role=listbox]').evaluate(list=>list.scrollTop>0));
 await frame().locator('[role=option]').last().press('Escape');
 await page.reload();await ready('2026-10');await picker().click();
 assert.equal(await frame().locator('[role=option]').count(),2);checks.push('Long menu stays at five compact rows and scrolls to keyboard focus');
 await frame().locator('[role=option][data-period="2026-09"]').click();await ready('2026-09');await noOverflow();checks.push('390px mobile menu');
 await page.setViewportSize({width:1440,height:1000});
 for(const period of ['2026-06','2026-09','2026-10'])for(const route of ['market','kontur','comparison','competitor/osnovanie','competitor/tenzor','competitor/taxcom','competitor/astral']){
   if(period==='2026-06'&&route==='comparison')continue;
   await page.goto(base+'?period='+period+'#'+route);await ready(period);await heading().waitFor();assert.equal(await frame().locator('[data-radar-period-picker]').count(),1);
 }checks.push('All seven available pages in every saved period');assert.deepEqual(errors,[]);
 const result={pass:true,checks,browserErrors:errors};await fs.writeFile(path.join(out,'period-browser-checks.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}catch(error){
 console.log(JSON.stringify({url:page.url(),errors,state:await page.locator('#publication-frame').evaluate(el=>({data:{...el.dataset},hidden:el.hidden,h1:el.contentDocument?.querySelector('h1')?.textContent,picker:!!el.contentDocument?.querySelector('[data-radar-period-picker]')}))}));
 throw error;
}finally{await browser.close();}

