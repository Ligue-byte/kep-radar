import fs from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';
const root=process.cwd(),dir=path.join(root,'research/updates/2026-12-08-market-structure');
const map=JSON.parse(await fs.readFile(path.join(dir,'row-map.json'),'utf8'));
const current=new Map(map.filter(m=>m.market&&m.current).map(m=>[m.item,m]));
const generator=path.join(root,'research/updates/2026-12-08-market-cards/build.mjs');
let code=await fs.readFile(generator,'utf8');await fs.writeFile(path.join(dir,'cards-builder-before.mjs'),code);
const oldReview='Market — карточки для проверки.html',oldFull='Market — актуальная страница.html';
const newReview='Market — карточки для проверки — обновление ноябрь 2026.html',newFull='Market — обновление ноябрь 2026.html';
const refs=items=>items.map(item=>({item,row:current.get(item).newRow}));
code=code.replace(/const signalRefs=\[[^\n]*;/,'const signalRefs='+JSON.stringify(refs([11,15,3,48,10]))+';');
code=code.replace(/const conclusionRefs=\[[^\n]*;/,'const conclusionRefs='+JSON.stringify(refs([1,2,4,5]))+';');
code=code.replaceAll(oldReview,newReview).replaceAll(oldFull,newFull);
code=code.replace('<title>Market — карточки для проверки</title>','<title>Market — карточки для проверки — обновление ноябрь 2026</title>');
code=code.replace("const full=await fs.readFile(oldFull);",`const full=Buffer.from((await fs.readFile(oldFull,'utf8')).replace(/<title>[^<]*<\\/title>/,'<title>Radar Market — обновление ноябрь 2026</title>'));`);
const guard="for(const name of [reviewName,fullName]){try{await fs.stat(path.join(root,name));throw new Error(`Target exists; preserve before overwrite: ${name}`);}catch(e){if(e.code!=='ENOENT')throw e;}}";
assert.ok(code.includes(guard));
code=code.replace(guard,`for(const name of [reviewName,fullName]){try{const bytes=await fs.readFile(path.join(root,name));const history=path.join(dir,'history');await fs.mkdir(history,{recursive:true});const hash=crypto.createHash('sha256').update(bytes).digest('hex').slice(0,12);await fs.writeFile(path.join(history,name.replace(/\\.html$/,'')+' — '+hash+'.html'),bytes);}catch(e){if(e.code!=='ENOENT')throw e;}}`);
code=code.replaceAll("{flag:'wx'}","{flag:'w'}");
for(const[oldName,newName]of[[oldReview,newReview],[oldFull,newFull]]){
 const oldPath=path.resolve(root,oldName),newPath=path.resolve(root,newName);assert.equal(path.dirname(oldPath),root);assert.equal(path.dirname(newPath),root);
 try{await fs.stat(newPath);throw new Error('Destination exists: '+newPath);}catch(e){if(e.code!=='ENOENT')throw e;}
 await fs.copyFile(oldPath,path.join(dir,oldName));await fs.rename(oldPath,newPath);
}
await fs.writeFile(generator,code);
await fs.writeFile(path.join(dir,'file-map.json'),JSON.stringify({oldReview,newReview,oldFull,newFull,signalRefs:refs([11,15,3,48,10]),conclusionRefs:refs([1,2,4,5])},null,2));
console.log('Renamed existing root pages; updated builder, links and new table row references.');
