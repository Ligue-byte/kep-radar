import fs from 'node:fs';
import crypto from 'node:crypto';
import { chromium } from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs';
const dir=new URL('./',import.meta.url);
const urls=JSON.parse(fs.readFileSync(new URL(process.argv[2]??'urls.json',dir),'utf8'));
const logName=process.argv[3]??'browser-log.json';
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
const results=[];
try {
 const ctx=await browser.newContext({acceptDownloads:true});
 for(let offset=0;offset<urls.length;offset+=5){
  const batch=await Promise.all(urls.slice(offset,offset+5).map(async url=>{
   const key=crypto.createHash('sha256').update(url).digest('hex').slice(0,14),row={url,key,checkedAt:new Date().toISOString(),method:'Edge headless'};
   const page=await ctx.newPage();
   try {
    if(url.endsWith('.pdf')){
     const response=await ctx.request.get(url,{timeout:25000});const b=await response.body();row.status=response.status();row.sha256=crypto.createHash('sha256').update(b).digest('hex');row.file=key+'.pdf';fs.writeFileSync(new URL(row.file,dir),b);
    }else{
     const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});row.status=response?.status();row.finalUrl=page.url();
     await page.waitForLoadState('networkidle',{timeout:5000}).catch(()=>{});
     const html=await page.content();row.sha256=crypto.createHash('sha256').update(html).digest('hex');row.file=key+'.html';fs.writeFileSync(new URL(row.file,dir),html);fs.writeFileSync(new URL(key+'.txt',dir),await page.locator('body').innerText());row.title=await page.title();row.links=await page.locator('a').evaluateAll(as=>as.map(a=>({text:a.innerText,href:a.href}))).catch(()=>[]);
     if(url.includes('/certificate/158'))await page.screenshot({path:new URL(key+'.png',dir).pathname.slice(1),fullPage:true});
    }
   }catch(e){row.error=e.message;}finally{await page.close();}
   return row;
  }));
  results.push(...batch);fs.writeFileSync(new URL(logName,dir),JSON.stringify(results,null,2));console.log(JSON.stringify(batch.map(({url,status,error})=>({url,status,error}))));
 }
}finally{await browser.close();}
