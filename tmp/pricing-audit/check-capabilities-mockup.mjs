import {chromium} from 'file:///C:/Users/ligue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {comparison} from '../../src/data/comparison.js';
const url=pathToFileURL(resolve('Макет — возможности и решения УЦ.html')).href;
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const errors=[];const results=[];
try {
  const page=await browser.newPage({viewport:{width:1440,height:1100},deviceScaleFactor:1});
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);
  const section=page.locator('#capabilities');
  await section.waitFor();
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  assert.equal(await section.locator('tbody tr').count(),8);
  assert.equal(await section.locator('td[data-capability-status]').count(),40);
  assert.equal(await section.locator('thead th').count(),6);
  const available=section.locator('[data-capability-row="personalAccount"] [data-capability-player="kontur"]');
  await available.locator('[data-info-tip]').hover();
  await available.locator('[role="tooltip"]').waitFor({state:'visible'});
  assert.ok((await available.locator('[role="tooltip"]').innerText()).includes('Заполнение'));
  await page.keyboard.press('Escape');
  await page.evaluate(()=>{const s=document.getElementById('capabilities');window.scrollBy(0,s.getBoundingClientRect().top-100)});
  await section.screenshot({path:resolve('outputs/Макет — возможности УЦ.png')});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  results.push('Desktop: 8 rows, 40 cells, current profiles, status details and no page overflow');
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>{const s=document.getElementById('capabilities');window.scrollBy(0,s.getBoundingClientRect().top-110)});
  const wrap=section.locator('.capabilities-feature-wrap');
  assert.ok(await wrap.evaluate(el=>el.scrollWidth>el.clientWidth));
  await wrap.evaluate(el=>el.scrollLeft=el.scrollWidth);
  const astral=section.locator('[data-capability-row="nfc"] [data-capability-player="astral"]');
  await astral.locator('[data-info-tip]').click();
  const tip=astral.locator('[role="tooltip"]');await tip.waitFor({state:'visible'});
  const rect=await tip.boundingBox();const header=await page.locator('.topbar').boundingBox();
  assert.ok(rect.x>=0&&rect.x+rect.width<=390&&rect.y>=header.y+header.height&&rect.y+rect.height<=844);
  assert.equal(await astral.getAttribute('data-capability-status'),'unconfirmed');
  assert.ok((await tip.innerText()).includes('Носитель продаётся'));
  await page.keyboard.press('Escape');
  await page.evaluate(()=>{const s=document.getElementById('capabilities');window.scrollBy(0,s.getBoundingClientRect().top-100)});
  await wrap.evaluate(el=>el.scrollLeft=0);
  await page.screenshot({path:resolve('outputs/Макет — возможности УЦ мобильное.png')});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  results.push('390px: local horizontal scroll, readable competitor column and tooltip below fixed header');
  await page.setViewportSize({width:1200,height:900});
  await page.locator('.topbar nav a[href="#kontur"]').click();
  await page.locator('.topbar nav a[href="#comparison"]').click();
  await section.waitFor();
  assert.equal(await section.locator('tbody tr').count(),8);
  for(const file of ['Сравнение УЦ — просмотр.html','Рынок УЦ — просмотр.html','УЦ Контур — просмотр.html','УЦ Основание — просмотр.html','УЦ Тензор — просмотр.html','УЦ Такском — просмотр.html','УЦ Калуга Астрал — просмотр.html']) {
    await page.goto(pathToFileURL(resolve(file)).href);
    for(const player of comparison.players) {
      await page.evaluate(route=>{location.hash=route},player.route);
      await page.waitForFunction(()=>!!document.querySelector('.function-module'));
      assert.ok((await page.locator('.function-module').innerText()).includes(player.profile.functionalityV2.user.mobileSignature.description),file+' '+player.key);
    }
    await page.evaluate(()=>{location.hash='#comparison'});
    await page.locator('#capabilities').waitFor();
    for(const row of comparison.capabilityRows) for(const player of comparison.players) {
      const cell=page.locator(`[data-capability-row="${row.key}"] [data-capability-player="${player.key}"]`);
      const d=player.profile.functionalityV2[row.group][row.key];
      assert.equal(await cell.getAttribute('data-capability-status'),d.status);
      assert.equal(await cell.locator('.capabilities-feature-note').innerText(),d.comparisonNote);
    }
    for(const width of [1440,768,390]) {
      await page.setViewportSize({width,height:900});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),file+' '+width+' overflow');
    }
  }
  results.push('All seven HTML files: five profile routes, 40 comparison cells, 1440/768/390px checked');
  assert.deepEqual(errors,[]);
  results.push('Navigation between profile and comparison retains mockup; no JavaScript errors');
  await writeFile(resolve('tmp/pricing-audit/capabilities-mockup-check.json'),JSON.stringify({results,errors},null,2));
  console.log(results.join('\n'));
} finally {await browser.close()}
