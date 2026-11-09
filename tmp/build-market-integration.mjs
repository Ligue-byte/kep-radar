import {mkdtemp,cp,copyFile,readdir,writeFile,readFile,rename} from 'node:fs/promises';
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
  const signals={innerHTML:'',addEventListener:()=>{}};
  const mchd={innerHTML:'',classList:{add(){}},addEventListener:()=>{}};
  const location={hash:''};
  const context=vm.createContext({location,history:{replaceState:(_a,_b,url)=>{location.hash=url;}},document:{querySelector:()=>app,querySelectorAll:()=>[],getElementById:id=>id==='market-mchd-app'?mchd:id==='market-signals-app'?signals:rank,addEventListener:()=>{}},window:{scrollTo:()=>{},addEventListener:()=>{}},URLSearchParams,TextEncoder});
  vm.runInContext(inline,context);
  assert.ok(app.innerHTML.includes('<main>'),file+' initial route');
  location.hash='#market';vm.runInContext('render(true)',context);
  assert.match(rank.innerHTML,/I–III кварталы 2026/);
  assert.match(rank.innerHTML,/Как рассчитаны Другие УЦ/);
  assert.match(mchd.innerHTML,/Динамика май–июнь 2026/);
  assert.equal((mchd.innerHTML.match(/<tr class=/g)||[]).length,9,file+' MCHD ranking');
  assert.doesNotMatch(app.innerHTML,/Как меняется выручка игроков/);
  assert.equal((app.innerHTML.match(/class="team-card"/g)||[]).length,4,file+' four concise conclusions');
  assert.match(app.innerHTML,/АйТи Мониторинг и Тензор растут быстрее Контура/);
  assert.match(app.innerHTML,/Доля УЦ вне топ-10 в коммерческом сегменте — 22,6%/);
  assert.doesNotMatch(signals.innerHTML,/Перечень обновлён|Изменения опубликованы|Практика внедрения|Найдено событий|Все события · 6/);
  assert.equal((signals.innerHTML.match(/data-event=/g)||[]).length,3,file+' current signals');
  location.hash='#market-signals';vm.runInContext('render(true)',context);
  assert.equal((signals.innerHTML.match(/data-event=/g)||[]).length,9,file+' signals archive');
  assert.match(signals.innerHTML,/Месяц события/);
  for(const route of ['#kontur','#comparison','#competitor/tenzor','#competitor/taxcom','#competitor/astral','#competitor/osnovanie','#market-signals']){
    location.hash=route;vm.runInContext('render(true)',context);
    vm.runInContext('marketPeriodsController.setSelection(2025,[1,2,3])',context);
    location.hash='#market';vm.runInContext('render(true)',context);
    assert.match(rank.innerHTML,/I–III кварталы 2026/,file+' latest KEP after '+route);
    assert.match(mchd.innerHTML,/Последние опубликованные данные — июнь 2026/,file+' latest MCHD after '+route);
    assert.equal((signals.innerHTML.match(/data-event=/g)||[]).length,3,file+' latest signals after '+route);
  }
}
for(const file of ['main.js','styles.css','xlsx.js','data/market.js','data/kontur.js','market-periods.js','data/market-periods.js','market-signals.js','data/market-signals.js','market-mchd.js','data/market-mchd.js']){
  const content=await readFile(join(stage,'dist','src',file));
  const target=join(root,'dist','src',file);
  const existing=await readFile(target).catch(()=>null);
  if(!existing?.equals(content)){
    const temporary=target+'.market-transfer.tmp';
    await writeFile(temporary,content);
    await rename(temporary,target);
  }
}
for(const file of artifacts){
  const target=join(root,file),temporary=target+'.market-transfer.tmp';
  await writeFile(temporary,await readFile(join(stage,file)));
  await rename(temporary,target);
}
await writeFile(join(root,'tmp','market-periods-integration-build.json'),JSON.stringify({stage,artifacts,exporters,standaloneSmokeChecks:artifacts.length},null,2));
console.log(`Verified ${artifacts.length} standalone entry points and Market navigation. Updated only changed runtime files and standalone artifacts; dist/reviews preserved.`);
