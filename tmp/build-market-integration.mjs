import {mkdtemp,cp,copyFile,readdir,writeFile,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const root=process.cwd();
const stage=await mkdtemp(join(root,'tmp','market-periods-build-'));
await cp(join(root,'src'),join(stage,'src'),{recursive:true});
await copyFile(join(root,'index.html'),join(stage,'index.html'));
process.chdir(stage);
await import(pathToFileURL(join(root,'scripts','build.mjs')));
const exporters=(await readdir(join(root,'scripts'))).filter(f=>/^export.*standalone\.mjs$/.test(f));
for(const script of exporters)await import(pathToFileURL(join(root,'scripts',script)));
const artifacts=(await readdir(stage)).filter(f=>f.endsWith('просмотр.html'));
for(const file of artifacts){
  const html=await readFile(file,'utf8');
  const inline=html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const app={innerHTML:''};const rank={innerHTML:'',isConnected:true,querySelectorAll:()=>[],addEventListener:()=>{}};
  const location={hash:''};
  const context=vm.createContext({location,history:{replaceState:(_a,_b,url)=>{location.hash=url;}},document:{querySelector:()=>app,querySelectorAll:()=>[],getElementById:()=>rank,addEventListener:()=>{}},window:{scrollTo:()=>{},addEventListener:()=>{}},URLSearchParams,TextEncoder});
  vm.runInContext(inline,context);
  assert.ok(app.innerHTML.includes('<main>'),file+' initial route');
  location.hash='#market';vm.runInContext('render(true)',context);
  assert.match(rank.innerHTML,/Январь–сентябрь 2026/);
  assert.match(rank.innerHTML,/Как рассчитаны Другие УЦ/);
}
for(const file of ['main.js','styles.css','market-periods.js','data/market-periods.js']){
  const content=await readFile(join(stage,'dist','src',file));
  const target=join(root,'dist','src',file);
  const existing=await readFile(target).catch(()=>null);
  if(!existing?.equals(content))await writeFile(target,content);
}
for(const file of artifacts)await writeFile(join(root,file),await readFile(join(stage,file)));
await writeFile(join(root,'tmp','market-periods-integration-build.json'),JSON.stringify({stage,artifacts,exporters,standaloneSmokeChecks:artifacts.length},null,2));
console.log(`Verified ${artifacts.length} standalone entry points and Market navigation. Updated only changed runtime files and standalone artifacts; dist/reviews preserved.`);
