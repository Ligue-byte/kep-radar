import { chromium } from 'file:///C:/Users/ligue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const files=['Рынок УЦ — просмотр.html','Сравнение УЦ — просмотр.html','УЦ Контур — просмотр.html','УЦ Основание — просмотр.html','УЦ Тензор — просмотр.html','УЦ Такском — просмотр.html','УЦ Калуга Астрал — просмотр.html'];
const results=[];
const errors=[];
try {
  const page=await browser.newPage({viewport:{width:1440,height:1000}});
  page.on('pageerror',e=>errors.push(e.message));
  async function checkClosed() {
    const fold=page.locator('.methodology-fold');
    const summary=fold.locator('summary');
    await summary.waitFor();
    assert.equal(await fold.count(),1);
    assert.equal(await fold.getAttribute('open'),null);
    assert.equal(await summary.locator('strong,.eyebrow').count(),0);
    assert.equal(await summary.getByRole('heading',{level:2}).innerText(),'ИСТОЧНИКИ И МЕТОДИКА');
    const style=await summary.locator('.methodology-label').evaluate(el=>({size:getComputedStyle(el).fontSize,weight:getComputedStyle(el).fontWeight}));
    assert.deepEqual(style,{size:'14px',weight:'700'});
    assert.ok((await summary.boundingBox()).height<90,'Summary must remain compact');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    return {fold,summary};
  }
  for(const width of [1440,390]) {
    await page.setViewportSize({width,height:width===390?844:1000});
    for(const file of files) {
      await page.goto(pathToFileURL(resolve(file)).href);
      await page.evaluate(()=>document.documentElement.style.scrollBehavior='auto');
      const {fold,summary}=await checkClosed();
      await summary.click();
      await fold.locator('.method-source-row').first().waitFor();
      await page.waitForFunction(()=>document.querySelector('.methodology-fold summary i')?.textContent.includes('Скрыть'));
      assert.ok((await fold.locator('.method-reading').innerText()).length>0);
      assert.ok(await fold.locator('a[href]').count()>0);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      await summary.press('Enter');
      await page.waitForFunction(()=>!document.querySelector('.methodology-fold').open);
      await page.waitForFunction(()=>document.querySelector('.methodology-fold summary i')?.textContent.includes('Открыть'));
      results.push(`${width}px — ${file}: compact header, sources, click, Enter and page width PASS`);
    }
  }
  await page.setViewportSize({width:1200,height:800});
  for(const target of ['#comparison','#kontur','#competitor/osnovanie','#competitor/tenzor','#competitor/taxcom','#competitor/astral']) {
    await page.goto(pathToFileURL(resolve(files[0])).href);
    if(target.startsWith('#competitor/')) await page.locator('.nav-menu summary').click();
    await page.locator(`.topbar nav a[href="${target}"]`).click();
    await checkClosed();
    results.push(`Market → ${target}: shared compact block PASS`);
  }
  await page.goto(pathToFileURL(resolve('УЦ Контур — просмотр.html')).href);
  await page.evaluate(()=>document.documentElement.style.scrollBehavior='auto');
  await page.locator('.methodology-fold summary').waitFor();
  await page.evaluate(()=>{const el=document.querySelector('.methodology-fold summary');window.scrollBy(0,el.getBoundingClientRect().top-550)});
  await page.screenshot({path:resolve('outputs/Методика — итог свёрнуто.png')});
  await page.locator('.methodology-fold summary').click();
  await page.evaluate(()=>{const el=document.querySelector('.methodology-fold summary');window.scrollBy(0,el.getBoundingClientRect().top-130)});
  await page.screenshot({path:resolve('outputs/Методика — итог раскрыто.png')});
  assert.deepEqual(errors,[]);
  await writeFile(resolve('tmp/pricing-audit/compact-methodology-results.json'),JSON.stringify({date:'2026-11-02',results,errors},null,2));
  console.log(results.join('\n'));
} finally {await browser.close()}
