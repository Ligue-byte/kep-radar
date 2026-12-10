import { chromium } from 'file:///C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=path.dirname(fileURLToPath(import.meta.url));
const output=path.join(root,'verification/live-pages');
await fs.mkdir(output,{recursive:true});
const browser=await chromium.launch({channel:'msedge',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:1000}});
const resources=[],pending=[],errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('response',response=>{
 const url=new URL(response.url());
 if(url.origin!=='https://ligue-byte.github.io'||!url.pathname.startsWith('/kep-radar-site/')||response.status()!==200)return;
 pending.push((async()=>{const relative=decodeURIComponent(url.pathname.slice('/kep-radar-site/'.length))||'index.html';if(relative.includes('..'))throw new Error('Unexpected resource path');const bytes=await response.body();const target=path.join(output,'files',relative);await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,bytes);resources.push({path:relative,url:response.url(),bytes:bytes.length,gitBlobSha:createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')});})().catch(error=>errors.push(error.message)));
});
try{
 const response=await page.goto('https://ligue-byte.github.io/kep-radar-site/#market',{waitUntil:'networkidle',timeout:45000});
 await page.locator('h1').waitFor({timeout:15000});
 const text=await page.locator('body').innerText();
 await fs.writeFile(path.join(output,'market-visible.txt'),text);
 await page.screenshot({path:path.join(output,'market-desktop.png'),animations:'disabled'});
 await Promise.all(pending);
 const result={url:page.url(),status:response.status(),h1:await page.locator('h1').innerText(),resources,errors};
 await fs.writeFile(path.join(output,'inspection.json'),JSON.stringify(result,null,2));
 console.log(JSON.stringify({url:result.url,status:result.status,h1:result.h1,resources:resources.map(r=>({path:r.path,sha:r.gitBlobSha})),errors,textExcerpt:text.slice(0,800)}));
}finally{await browser.close();}
