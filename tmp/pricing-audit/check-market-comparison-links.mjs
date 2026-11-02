import {chromium} from 'file:///C:/Users/ligue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import {createServer} from 'node:http';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {comparison} from '../../src/data/comparison.js';
const server=createServer(async(req,res)=>{try{const path=resolve('dist','.'+new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html'));res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png'})[extname(path)]??'application/octet-stream');res.end(await readFile(path));}catch{res.writeHead(404).end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}/`;
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const report={checkedAt:'2026-11-02',navigation:[],errors:[]};
try{
 const page=await browser.newPage();page.on('pageerror',e=>report.errors.push(e.message));
 const entries=[['Market HTML',pathToFileURL(resolve('Рынок УЦ — просмотр.html')).href],['Comparison HTML',pathToFileURL(resolve('Сравнение УЦ — просмотр.html')).href],['Built site',origin]];
 for(const [name,url]of entries){
  for(const from of ['market','comparison'])for(const p of comparison.players){
   await page.goto(url);
   const nav=page.locator(`.topbar nav a[href="#${from}"]`);await nav.click();
   if(from==='market'){
    if(p.key==='kontur')await page.locator('.topbar nav a[href="#kontur"]').click();
    else{await page.locator('.nav-menu summary').click();await page.locator(`.nav-menu a[href="${p.route}"]`).click();}
   }else{
    await page.locator(`[data-capability-row="certificateManagement"] a.capabilities-feature-name[href="${p.route}"]`).click();
   }
   await page.locator('.function-module').waitFor();
   assert.equal(await page.evaluate(()=>location.hash),p.route);
   const text=await page.locator('.function-module').innerText();
   for(const group of ['user','organization'])for(const axis of (group==='user'?['personalAccount','remoteScenarios','mobileSignature']:['certificateManagement','apiIntegrations','mchd'])){
    assert.ok(text.includes(p.profile.functionalityV2[group][axis].description),`${name}/${from}/${p.key}/${axis}`);
   }
   report.navigation.push({entry:name,from,player:p.key,result:'six profile axes match current source data'});
  }
 }
 // Inspect an already running preview too, if one is listening on the standard port.
 try{
  const response=await page.request.get('http://127.0.0.1:4399/src/data/competitors.js',{timeout:2000});
  assert.equal(await response.text(),await readFile('src/data/competitors.js','utf8'),'Existing preview on 4399 is stale');
  const konturResponse=await page.request.get('http://127.0.0.1:4399/src/data/kontur.js',{timeout:2000});
  assert.equal(await konturResponse.text(),await readFile('src/data/kontur.js','utf8'));
  report.existingPreview='4399 serves current profile data';
 }catch(e){if(e.message.includes('ECONNREFUSED')||e.message.includes('Timeout'))report.existingPreview='No reachable preview on 4399; built site tested on isolated local port';else throw e;}
 assert.deepEqual(report.errors,[]);
 await writeFile('outputs/MARKET_COMPARISON_NAVIGATION_2026-11-02.json',JSON.stringify(report,null,2));
 console.log(`${report.navigation.length} real click paths passed; all six profile axes match; no JavaScript errors. ${report.existingPreview}`);
}finally{await browser.close();await new Promise(r=>server.close(r));}

