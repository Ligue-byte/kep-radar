import {chromium} from 'file:///C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
const root=path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/,'$1'));
const browser=await chromium.launch({channel:'msedge',headless:true});
const results=[];
async function telegram(channel,cutoff){
 const page=await browser.newPage(),posts=new Map(),pages=[];let before;
 try{for(let n=0;n<12;n++){
  const url='https://t.me/s/'+channel+(before?'?before='+before:'');
  try{
   const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});await page.locator('[data-post]').first().waitFor({timeout:8000});
   const html=await page.content();await fs.writeFile(path.join(root,channel+'-browser-'+n+'.html'),html);
   const items=await page.locator('[data-post]').evaluateAll(nodes=>nodes.map(node=>({post:node.dataset.post,date:node.querySelector('time[datetime]')?.getAttribute('datetime'),text:node.querySelector('.tgme_widget_message_text')?.innerText||'',images:[...node.querySelectorAll('.tgme_widget_message_photo_wrap')].map(e=>getComputedStyle(e).backgroundImage.match(/url\(["']?(.*?)["']?\)$/)?.[1]).filter(Boolean),links:[...node.querySelectorAll('.tgme_widget_message_text a')].map(e=>e.href)})));
   const valid=items.filter(p=>p.date&&new Date(p.date).toLocaleDateString('sv-SE',{timeZone:'Asia/Yekaterinburg'})<='2026-12-03');
   for(const p of valid)posts.set(p.post,p);
   const minDate=items.filter(p=>p.date).map(p=>p.date).sort()[0];pages.push({url,status:response.status(),posts:items.length,minDate,sha256:createHash('sha256').update(html).digest('hex')});
   if(minDate?.slice(0,10)<=cutoff||!items.length)break;
   const next=Math.min(...items.map(p=>Number(p.post.split('/')[1])));if(next===before)break;before=next;
  }catch(error){pages.push({url,error:error.message});break;}
 }}finally{await page.close();}
 const result={channel,checkedThrough:'2026-12-03',pages,posts:[...posts.values()]};await fs.writeFile(path.join(root,channel+'-browser.json'),JSON.stringify(result,null,2));
 return {channel,pages:pages.length,posts:posts.size,from:result.posts.map(p=>p.date).sort()[0],to:result.posts.map(p=>p.date).sort().at(-1),errors:pages.filter(p=>p.error)};
}
async function official(key,url){
 const page=await browser.newPage();const network=[];
 page.on('response',response=>{if(/api|attach|document|pdf/i.test(response.url()))network.push({url:response.url(),status:response.status(),type:response.headers()['content-type']});});
 try{
  const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});await page.locator('body').waitFor();
  await page.screenshot({path:path.join(root,key+'.png'),fullPage:true,animations:'disabled'});
  await fs.writeFile(path.join(root,key+'.html'),await page.content());const text=await page.locator('body').innerText();await fs.writeFile(path.join(root,key+'.txt'),text);
  return {key,url:page.url(),status:response.status(),text:text.slice(0,1800),network};
 }catch(error){return {key,url,error:error.message,network};}finally{await page.close();}
}
try{
 const coverage=await Promise.all([telegram('ep_uc','2026-10-25'),telegram('EDOB2B','2026-06-22')]);console.log(JSON.stringify({telegram:coverage}));results.push(...coverage);
 const legal=await Promise.all([official('passport-act','https://publication.pravo.gov.ru/document/0001202611300153?index=3'),official('mchd-project','https://regulation.gov.ru/projects/172859/'),official('treasury-bill','https://sozd.duma.gov.ru/bill/619-9')]);results.push(...legal);console.log(JSON.stringify({legal}));
 await fs.writeFile(path.join(root,'browser-source-summary.json'),JSON.stringify(results,null,2));
}finally{await browser.close();}
