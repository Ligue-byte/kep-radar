import fs from 'node:fs/promises';
const root=new URL('./',import.meta.url);
for(const name of ['ep_uc','EDOB2B']){
 const a=JSON.parse(await fs.readFile(new URL(name+'-browser.json',root),'utf8'));
 const posts=a.posts.filter(p=>p.date.slice(0,10)>='2026-11-01'&&p.date.slice(0,10)<='2026-12-03');
 console.log(name,JSON.stringify(posts.map(p=>({post:p.post,date:p.date,text:p.text.slice(0,230),images:p.images.length,links:p.links.filter(l=>!l.startsWith('https://t.me/ep_uc')&&!l.startsWith('https://t.me/s/ep_uc'))})),null,2));
}
