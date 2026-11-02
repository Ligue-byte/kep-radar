import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'file:///C:/Users/ligue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';

const output = resolve('tmp/pricing-audit');
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.message));
const results = [];
const previews = ['Рынок УЦ — просмотр.html', 'Сравнение УЦ — просмотр.html', 'УЦ Контур — просмотр.html', 'УЦ Основание — просмотр.html', 'УЦ Тензор — просмотр.html', 'УЦ Такском — просмотр.html', 'УЦ Калуга Астрал — просмотр.html'];
const expected = [
  [[4000,4200,4000,3950,2400],[4000,3200,4000,3000,2900],[2400,2550,2000,2000,2900]],
  [[1566,735,1100,1500,1690],[4698,null,3800,5000,4000],[49851,null,45000,85000,44000]],
  [[1850,1850,1850,1850,2500],[2750,2550,2250,2300,2450],[2950,3400,3000,3000,3200],[3900,null,3900,3900,4000]]
];
const block = index => page.locator('.comparison-mini-block').nth(index);
const cell = (group,row,player) => block(group).locator('tbody tr').nth(row).locator('td').nth(player);
const normalize = text => text.replace(/\s+/gu, ' ').trim();
async function checkMatrix() {
  await page.locator('.comparison-mini-block').nth(2).waitFor();
  for (let g=0;g<expected.length;g++) for(let r=0;r<expected[g].length;r++) for(let p=0;p<5;p++) {
    const value = normalize(await cell(g,r,p).locator('.comparison-price-link,.comparison-status').innerText());
    if(expected[g][r][p]===null) assert.equal(value,'—');
    else assert.equal(Number(value.replace(/\D/g,'')),expected[g][r][p],`${g}/${r}/${p}`);
  }
}
async function bounds(locator) {
  const box = await locator.boundingBox();
  const viewport = page.viewportSize();
  assert.ok(box && box.x>=-1 && box.y>=-1 && box.x+box.width<=viewport.width+1 && box.y+box.height<=viewport.height+1,JSON.stringify({box,viewport}));
  const header = await page.locator('.topbar').boundingBox();
  assert.ok(!header || box.y >= header.y + header.height, 'Tooltip must not be obscured by the fixed header');
}
try {
  for(const file of previews) {
    await page.goto(pathToFileURL(resolve(file)).href);
    await page.locator('.topbar').waitFor();
    await page.locator('.topbar nav a[href="#comparison"]').click();
    await checkMatrix();
    results.push(`${file}: all 50 matrix cells current`);
  }
  let priceTransitions = 0;
  for(let g=0;g<expected.length;g++) for(let r=0;r<expected[g].length;r++) for(let p=0;p<5;p++) {
    if(expected[g][r][p]===null) continue;
    const link = cell(g,r,p).locator('a.comparison-price-link');
    const target = await link.getAttribute('href');
    const params = new URLSearchParams(target.split('?')[1]);
    await link.click();
    if(params.has('role')) {
      const card = page.locator(`[data-base-role="${params.get('role')}"].selected`);
      await card.waitFor();
      const key = await card.getAttribute('data-product-card');
      const panel = page.locator(`[data-product-panel="${key}"]`);
      if(await panel.count()) assert.equal(await panel.getAttribute('hidden'),null);
    } else if(params.has('addon')) {
      await page.locator(`[data-product-addon="${params.get('addon')}"].selected`).waitFor();
    } else {
      await page.locator('[data-product-offer="mchd"].selected').waitFor();
      const row = page.locator(`[data-product-tariff="${params.get('tariff')}"].selected`);
      if(await row.count()) await row.waitFor();
    }
    priceTransitions++;
    await page.locator('.topbar nav a[href="#comparison"]').click();
  }
  results.push(`${priceTransitions} published price links open the correct selected role, tariff or addon`);
  const tenzorTip = cell(0,0,2).locator('[data-info-tip]');
  await tenzorTip.focus();
  const tenzorTooltip = tenzorTip.locator('[role="tooltip"]');
  await tenzorTooltip.waitFor({ state:'visible' });
  assert.equal(normalize(await tenzorTooltip.locator('a').innerText()),'Тарифы Тензора ↗');
  assert.equal(await tenzorTooltip.locator('a').getAttribute('href'),'https://tensor.ru/uc/tariffs');
  await bounds(tenzorTooltip);
  await page.keyboard.press('Escape');
  assert.equal(await tenzorTip.getAttribute('aria-expanded'),'false');
  await tenzorTip.press('Enter');
  await tenzorTooltip.waitFor({state:'visible'});
  assert.equal(await tenzorTip.getAttribute('data-info-tip-pinned'),'true');
  const keyboardLinkAllowed = await tenzorTooltip.locator('a').evaluate(link => link.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true})));
  assert.equal(keyboardLinkAllowed,true,'the info-tip keyboard handler must not swallow Enter on source links');
  await page.keyboard.press('Escape');
  await cell(0,0,2).locator('a.comparison-price-link').click();
  await page.locator('[data-base-role="leader"].selected').waitFor();
  assert.equal(await page.locator('[data-product-panel="base-tenzor-leader"]').getAttribute('hidden'),null);
  assert.ok((await page.locator('.nav-menu summary').innerText()).includes('Тензор / Saby'));
  results.push('Tenzor tooltip source label, keyboard focus/Escape and base-offer deep link passed');

  await page.locator('.topbar nav a[href="#comparison"]').click();
  await checkMatrix();
  const taxcomTip = cell(2,1,3).locator('[data-info-tip]');
  await taxcomTip.hover();
  const taxcomTooltip = taxcomTip.locator('[role="tooltip"]');
  await taxcomTooltip.waitFor({state:'visible'});
  assert.equal(await taxcomTooltip.locator('a').count(),2);
  assert.ok(!(await taxcomTooltip.innerText()).includes('Предварительная'));
  for(const link of await taxcomTooltip.locator('a').all()) assert.equal(await link.getAttribute('target'),'_blank');
  await taxcomTooltip.locator('a').first().hover();
  assert.equal(await taxcomTip.getAttribute('aria-expanded'),'true');
  await bounds(taxcomTooltip);
  await page.keyboard.press('Escape');
  await page.locator('h1').scrollIntoViewIfNeeded();
  await page.screenshot({path:resolve(output,'comparison-desktop.png'),fullPage:true});
  results.push('Taxcom hover tooltip retains both clickable source links within viewport');

  await page.setViewportSize({width:768,height:1024});
  await checkMatrix();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  results.push('768px tablet: all 50 cells, local scroll and page width passed');

  await page.setViewportSize({width:390,height:844});
  await page.goto(pathToFileURL(resolve(previews[0])).href);
  await page.locator('.topbar nav a[href="#comparison"]').click();
  await checkMatrix();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await cell(2,1,3).locator('[data-info-tip]').scrollIntoViewIfNeeded();
  await cell(2,1,3).locator('[data-info-tip]').click();
  await cell(2,1,3).locator('[role="tooltip"]').waitFor({state:'visible'});
  await bounds(cell(2,1,3).locator('[role="tooltip"]'));
  await page.keyboard.press('Escape');
  await cell(2,1,3).locator('a.comparison-price-link').click();
  const taxcomSelected = page.locator('[data-product-addon="rutoken-lite"].selected');
  await taxcomSelected.waitFor();
  assert.ok(normalize(await taxcomSelected.locator('td').nth(1).innerText()).includes('2 300 ₽'));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await taxcomSelected.locator('[data-info-tip]').click();
  await taxcomSelected.locator('[role="tooltip"]').waitFor({state:'visible'});
  await bounds(taxcomSelected.locator('[role="tooltip"]'));
  await page.screenshot({path:resolve(output,'taxcom-mobile-tooltip.png')});
  results.push('390px: Market navigation, local table scroll, price deep link, selected addon and tooltip bounds passed');

  for(const [file,expectedPrice] of [['УЦ Контур — просмотр.html',2750],['УЦ Основание — просмотр.html',2550]]) {
    await page.goto(pathToFileURL(resolve(file)).href);
    await page.locator('[data-product-addons-toggle]').click();
    const row = page.locator('[data-product-addon="rutoken-lite"]');
    assert.equal(Number((await row.locator('td').nth(1).innerText()).replace(/\D/g,'')),expectedPrice);
    if(file.includes('Контур')) {
      await row.locator('[data-info-tip]').click();
      await row.locator('[role="tooltip"]').waitFor({state:'visible'});
      assert.ok(normalize(await row.locator('[role="tooltip"]').innerText()).includes('2 250 ₽'), await row.locator('[role="tooltip"]').textContent());
      await bounds(row.locator('[role="tooltip"]'));
      await page.screenshot({path:resolve(output,'kontur-mobile-tooltip.png')});
    }
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  assert.deepEqual(errors,[]);
  results.push('Kontur and Osnovanie mobile catalogs have approved prices; no JavaScript page errors');

  const touchContext = await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const touchPage = await touchContext.newPage();
  await touchPage.goto(pathToFileURL(resolve('УЦ Контур — просмотр.html')).href);
  await touchPage.locator('[data-product-addons-toggle]').tap();
  const touchTrigger = touchPage.locator('[data-product-addon="rutoken-lite"] [data-info-tip]');
  await touchTrigger.tap();
  await touchTrigger.locator('[role="tooltip"]').waitFor({state:'visible'});
  assert.equal(await touchTrigger.getAttribute('aria-expanded'),'true');
  await touchTrigger.tap();
  assert.equal(await touchTrigger.getAttribute('aria-expanded'),'false');
  await touchContext.close();
  results.push('Touch device: first tap opens tooltip, second tap closes it');
  await writeFile(resolve(output,'browser-check-results.json'),JSON.stringify({date:'2026-11-02',results,errors},null,2));
  console.log(results.join('\n'));
} finally {
  await browser.close();
}
