import {previewOutput,previewFiles} from './preview-output.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import {checkAnalysisLabels} from '../check-analysis-labels.mjs';

export const competitorReviewPages=[
  {slug:'osnovanie',name:'Основание',file:'УЦ Основание — обновление октябрь 2026.html',legacy:'УЦ Основание — просмотр.html'},
  {slug:'tenzor',name:'Тензор / Saby',file:'УЦ Тензор — Saby — обновление октябрь 2026.html',legacy:'УЦ Тензор — просмотр.html'},
  {slug:'taxcom',name:'Такском',file:'УЦ Такском — обновление октябрь 2026.html',legacy:'УЦ Такском — просмотр.html'},
  {slug:'astral',name:'Калуга Астрал',file:'УЦ Калуга Астрал — обновление октябрь 2026.html',legacy:'УЦ Калуга Астрал — просмотр.html'}
].map(p=>({...p,file:path.join('preview',previewFiles[p.slug]),legacy:path.join('preview',previewFiles[p.slug])}));

export async function exportCompetitorReviewPages(candidatePath){
  const {market}=await import('../../src/data/market.js');
  const releaseDate=new Date(market.kepOverview.periodEnd+'T00:00:00Z');
  const releaseMonth=new Intl.DateTimeFormat('ru-RU',{month:'long',timeZone:'UTC'}).format(releaseDate);
  const root=process.cwd();
  const profiles=candidatePath ? JSON.parse(await fs.readFile(candidatePath,'utf8')) : (await import('../../src/data/competitors.js')).competitors;
  const modules=['src/market-periods.js','src/data/market-periods.js','src/market-signals.js','src/data/market-signals.js','src/market-mchd.js','src/data/market-mchd.js','src/data/market.js'];
  const inline=s=>s.replace(/^import[^;]+;\s*/gm,'').replace(/\bexport\s+/g,'');
  const before=await Promise.all(modules.map(async f=>inline(await fs.readFile(path.join(root,f),'utf8'))));
  const after=await Promise.all(['src/data/kontur.js','src/data/comparison.js','src/xlsx.js','src/competitor-events.js','src/main.js'].map(async f=>inline(await fs.readFile(path.join(root,f),'utf8'))));
  const styles=await fs.readFile(path.join(root,'src/styles.css'),'utf8');
  const logoFiles=['osnovanie-normalized.png','tenzor-normalized.png','taxcom.png','astral.png','kontur.png'];
  const logos=await Promise.all(logoFiles.map(async file=>[file,(await fs.readFile(path.join(root,'src/assets/competitors',file))).toString('base64')]));
  let script=before.join('\n')+'\nconst competitors = '+JSON.stringify(profiles)+';\nconst competitorList = Object.values(competitors);\n'+after.join('\n');
  for(const [file,base64]of logos)script=script.replaceAll('./src/assets/competitors/'+file,'data:image/png;base64,'+base64);
  script=script.replace(/<\/script/gi,'<\\/script');
  const written=[];
  for(const page of competitorReviewPages){
    const html=`<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>УЦ ${page.name} — обновление ${releaseMonth} ${releaseDate.getUTCFullYear()}</title><style>${styles}</style></head>
<body><div id="app"></div><script>history.replaceState(null, '', '#competitor/${page.slug}');\n${script}</script></body></html>\n`;
    const filename=await previewOutput(page.slug);
    await fs.writeFile(filename,html,'utf8');
    written.push(filename);
  }
  await checkAnalysisLabels(written);
  return competitorReviewPages.map(p=>({...p,file:path.join('preview',previewFiles[p.slug]),legacy:path.join('preview',previewFiles[p.slug])}));
}
