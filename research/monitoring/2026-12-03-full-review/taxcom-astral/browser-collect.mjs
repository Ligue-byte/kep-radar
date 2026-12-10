import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import { chromium } from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs';
const root=new URL('./',import.meta.url);
const sourceFile=process.argv[2]||'urls.json';
const urls=JSON.parse(await fs.readFile(new URL(sourceFile,root),'utf8'));
const browser=await chromium.launch({channel:'msedge',headless:true});
const context=await browser.newContext();
const output=[];
for(const [id,url] of Object.entries(urls)){
 const row={id,url,checkedAt:'2026-12-03',retrievedAt:new Date().toISOString()};
 const page=await context.newPage();
 try{
  if(url.endsWith('.pdf')){
   const response=await context.request.get(url,{timeout:35000});const body=await response.body();
   row.status=response.status();row.sha256=crypto.createHash('sha256').update(body).digest('hex');
   await fs.writeFile(new URL(id+'.pdf',root),body);
  }else{
   const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:40000});
   await page.waitForTimeout(1000);row.status=response?.status();row.finalUrl=page.url();
   const content=await page.content();row.sha256=crypto.createHash('sha256').update(content).digest('hex');
   await fs.writeFile(new URL(id+'.html',root),content);
   await fs.writeFile(new URL(id+'.txt',root),await page.locator('body').innerText());
   await fs.writeFile(new URL(id+'.links.json',root),JSON.stringify(await page.locator('a[href]').evaluateAll(els=>els.map(e=>({text:e.innerText,href:e.href}))),null,2));
  }
 }catch(e){row.error=String(e)}
 await page.close();output.push(row);console.log(JSON.stringify(row));
 await fs.writeFile(new URL(sourceFile.replace('.json','-retrieval.json'),root),JSON.stringify(output,null,2));
}
await browser.close();
