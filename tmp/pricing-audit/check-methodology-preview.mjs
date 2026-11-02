import { chromium } from 'file:///C:/Users/ligue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const browser = await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try {
  const page = await browser.newPage({viewport:{width:1200,height:800},deviceScaleFactor:1});
  await page.goto(pathToFileURL(resolve('Превью — источники и методика.html')).href);
  const summary = page.locator('.methodology-fold > summary');
  await summary.waitFor();
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  await page.evaluate(()=>{const s=document.querySelector('.methodology-fold > summary');window.scrollBy(0,s.getBoundingClientRect().top-550)});
  assert.equal(await page.locator('.methodology-fold').getAttribute('open'),null);
  assert.equal(await summary.locator('strong').count(),0);
  assert.equal(await summary.locator('.methodology-label').innerText(),'ИСТОЧНИКИ И МЕТОДИКА');
  await page.screenshot({path:resolve('outputs/Методика — превью свёрнуто.png')});
  await summary.click();
  await page.locator('.methodology-fold[open]').waitFor();
  await page.evaluate(()=>{const s=document.querySelector('.methodology-fold > summary');window.scrollBy(0,s.getBoundingClientRect().top-130)});
  assert.ok((await summary.innerText()).includes('Скрыть'));
  await page.screenshot({path:resolve('outputs/Методика — превью раскрыто.png')});
  await page.setViewportSize({width:390,height:844});
  await summary.click();
  await page.evaluate(()=>{const s=document.querySelector('.methodology-fold > summary');window.scrollBy(0,s.getBoundingClientRect().top-500)});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.screenshot({path:resolve('outputs/Методика — превью мобильное.png')});
  console.log('Preview: desktop collapse/expand and mobile width verified');
} finally { await browser.close(); }
