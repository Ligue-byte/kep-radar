import fs from 'node:fs/promises';
import {chromium} from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-1169-0_26.1130.1169.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs';
const browser=await chromium.launch({channel:'msedge',headless:true});const out=[];
for(const width of [1440,390]){
 const page=await browser.newPage({viewport:{width,height:950}});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('file:///C:/Users/ligue/Documents/GitHub/kep-radar/reviews/2026-12-01-all-pages.html');
 const check=await page.evaluate(()=>({items:document.querySelectorAll('[data-review-number]').length,pages:document.querySelectorAll('.page-group').length,sourceLinks:document.querySelectorAll('.sources a').length,overflow:document.documentElement.scrollWidth>innerWidth,status:document.querySelector('.status').textContent,commentsLink:document.querySelector('main>p a').href}));
 if(check.items!==17||check.pages!==7||check.sourceLinks!==28||check.overflow||errors.length)throw Error(JSON.stringify({width,check,errors}));
 if(width===1440){await page.locator('#change-15').scrollIntoViewIfNeeded();await page.screenshot({path:'C:/Users/ligue/AppData/Local/Temp/radar-review-report-qa.png'});}
 out.push({width,...check,errors});await page.close();
}
await browser.close();await fs.writeFile('research/monitoring/2026-12-01/comments-events/html-qa.json',JSON.stringify(out,null,2));console.log(JSON.stringify(out));
