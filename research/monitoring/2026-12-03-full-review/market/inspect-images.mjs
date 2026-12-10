import {chromium} from 'file:///C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs';
import fs from 'node:fs/promises';
const root=new URL('./',import.meta.url),browser=await chromium.launch({channel:'msedge',headless:true});
const context=await browser.newContext(),results=[];
try{for(const [channel,ids] of [['EDOB2B',['1368','1390']],['ep_uc',['5838']]]){
 const data=JSON.parse(await fs.readFile(new URL(channel+'-browser.json',root),'utf8'));
 for(const post of data.posts.filter(p=>ids.includes(p.post.split('/')[1]))){
 for(const [i,url] of post.images.entries()){const r=await context.request.get(url,{timeout:30000});const file=post.post.replace('/','-')+'-'+i+'.jpg';if(r.ok())await fs.writeFile(new URL(file,root),await r.body());results.push({post:post.post,url,status:r.status(),file});}
 }}await fs.writeFile(new URL('images-resume.json',root),JSON.stringify(results,null,2));console.log(JSON.stringify(results.map(({url,...x})=>x)));}finally{await browser.close();}
