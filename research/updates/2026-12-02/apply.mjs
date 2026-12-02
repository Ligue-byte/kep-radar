import {readFile,writeFile,copyFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {market as oldMarket} from '../../../src/data/market.js';
import {kontur} from '../../../src/data/kontur.js';
import {competitors} from '../../../src/data/competitors.js';
const get=async p=>JSON.parse(await readFile(p,'utf8'));
const put=async(p,d)=>writeFile(p,JSON.stringify(d,null,2)+'\n');
const approval=await get('research/updates/2026-12-02/approval.json');
const row=n=>approval.rows.find(r=>r.number===n);
for(const n of approval.approved)assert.match(row(n).decision,/^Согласовано/);
function range(text,key,from=0){
 const re=new RegExp('(?:"'+key+'"|\\b'+key+')\\s*:','g');re.lastIndex=from;const m=re.exec(text);assert.ok(m,'Missing property '+key);
 let start=m.index+m[0].length;while(/\s/.test(text[start]))start++;
 let quote=null,escaped=false,depth=0,comment=null,end=start;
 for(let i=start;i<text.length;i++){
  const c=text[i],next=text[i+1];
  if(comment==='line'){if(c==='\n')comment=null;continue;}
  if(comment==='block'){if(c==='*'&&next==='/'){comment=null;i++;}continue;}
  if(quote){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c===quote){quote=null;if(depth===0){end=i+1;break;}}continue;}
  if(c==='/'&&next==='/'){comment='line';i++;continue;}if(c==='/'&&next==='*'){comment='block';i++;continue;}
  if(c==='"'||c==="'"||c==='\x60'){quote=c;continue;}
  if(c==='{'||c==='[')depth++;
  else if(c==='}'||c===']'){depth--;if(depth===0){end=i+1;break;}}
  else if(depth===0&&(c===','||c==='\n')){end=i;break;}
 }
 assert.ok(end>start,'Unterminated '+key);return {start,end};
}
function prop(text,key,value,from=0){const r=range(text,key,from),indent=/^\s*/.exec(text.slice(text.lastIndexOf('\n',r.start)+1,r.start))[0];return text.slice(0,r.start)+JSON.stringify(value,null,2).replaceAll('\n','\n'+indent)+text.slice(r.end);}
const profileStart=(s,k)=>{const m=new RegExp('(?:"'+k+'"|\\b'+k+')\\s*:\\s*\\{').exec(s);assert(m);return m.index;};
let facts=await get('research/market/kep-observations-2026-11-02.json');
const pending=await get('research/monitoring/2026-12-01/candidate.json');
const sourceFacts=pending.facts, y=sourceFacts.years['2026'];
await mkdir('research/market/source-images',{recursive:true});
await copyFile('research/monitoring/2026-11-30/ep_uc-5838.jpg','research/market/source-images/ep_uc-5838.jpg');
if(!facts.sources.some(s=>s.id==='telegram-5838'))facts.sources.push({id:'telegram-5838',path:'research/market/source-images/ep_uc-5838.jpg',messageUrl:'https://t.me/ep_uc/5838',publishedAt:'2026-11-11T05:20:48Z',sha256:sourceFacts.sources[0].sha256,type:'Telegram channel; manually visually verified image'});
facts.entities.tbank='Т-Банк';
for(const [id,start,end,index,marketTotal,reported] of [['kep-2026-10-ytd','2026-01-01','2026-10-31',2,17700000,16200000],['kep-2026-10','2026-10-01','2026-10-31',3,1800000,1670000]]){
 if(!facts.series.some(s=>s.id===id))facts.series.push({id,periodStart:start,periodEnd:end,periodKind:index===2?'cumulative':'month',sourceImage:'telegram-5838',unit:'certificates',approximate:true,verification:'visually_transcribed',marketTotal,top10Reported:reported,players:y.players.map((p,i)=>({entityId:p[0],sourceRank:i+1,...(index===3?{rankBasis:'source cumulative ranking'}:{}),value:p[index]}))});
}
facts.extractedAt='2026-12-02';facts.status='approved_for_release';facts.approval='research/updates/2026-12-02/approval.json';
facts.notes.push('Approved December 2: October rows total 1,669,000; cumulative rows total 16,276,000. Printed cumulative 16.2m / 91.5% retained as source observations. No October value for Osnovanie was inferred. Kontur October 90,000 differs from 89,000 cumulative difference because rounded source series remain independent.');
const factPath='research/market/kep-observations-2026-12-02.json';await put(factPath,facts);
const selection=await get('research/market/kep-working-period-selection-2026-11-02.json');
selection.updatedAt='2026-12-02';selection.status='approved';selection.observationsFile=factPath;selection.observationsSha256=createHash('sha256').update(await readFile(factPath)).digest('hex');selection.approval=approval.authorization;
const selectionPath='research/market/kep-working-period-selection-2026-12-02.json';await put(selectionPath,selection);
for(const file of ['scripts/build-market-periods-data.mjs','scripts/update-market-kep-overview.mjs']){
 let s=await readFile(file,'utf8');s=s.replaceAll('research/market/kep-observations-2026-11-02.json',factPath).replaceAll('research/market/kep-working-period-selection-2026-11-02.json',selectionPath);
 if(file.includes('periods-data'))s=s.replace("dataVersion:'2026-11-02'","dataVersion:'2026-12-02'");
 await writeFile(file,s);
}
execFileSync(process.execPath,['scripts/update-market-kep-overview.mjs'],{stdio:'inherit'});
execFileSync(process.execPath,['scripts/build-market-periods-data.mjs'],{stdio:'inherit'});
let marketText=await readFile('src/data/market.js','utf8');
marketText=prop(marketText,'period',{...oldMarket.period,current:'Январь–октябрь 2026',previous:'Январь–октябрь 2025',updatedAt:'02.12.2026'});
const approvedHero=row(1).after.split('\n');let updatedMarket=(await import('../../../src/data/market.js?release')).market;
updatedMarket.hero.eyebrow=approvedHero[0];updatedMarket.hero.title=approvedHero[1];updatedMarket.hero.text=approvedHero[2];
marketText=prop(marketText,'hero',updatedMarket.hero);
const oldRanking=structuredClone(oldMarket.ranking);oldRanking.players.find(p=>p.type==='iit').stateInfo='ИИТ / Госключ — отдельный аналитический сегмент Radar. Компания является коммерческим УЦ и участвует в инфраструктуре Госключа; в монетизируемое ядро она не включается.';
marketText=prop(marketText,'ranking',oldRanking);await writeFile('src/data/market.js',marketText);
execFileSync(process.execPath,['scripts/build-market-periods-data.mjs'],{stdio:'inherit'});
const n=v=>v.toLocaleString('ru-RU',{minimumFractionDigits:1,maximumFractionDigits:1}),growth=(a,b)=>(a/b-1)*100;
const commonPeriod='Январь–октябрь 2025 → Январь–октябрь 2026';
const change=(base,number)=>{
 const d=structuredClone(base);d.period=commonPeriod;
 if(number===4){d.kpis[0]={...d.kpis[0],value:'744 → 897 тыс.',note:'+153 тыс. (+20,6%)'};d.kpis[1]={...d.kpis[1],value:'№ 6 → № 5',note:'+1 позиция'};d.kpis[2]={...d.kpis[2],value:'13,1% → 14,1%',note:'+1,1 п.п.'};d.growth.forEach(r=>{r.value=r.id==='total'?18.8:r.id==='commercial'?11.4:20.6;r.display='+'+n(r.value)+'%';});}
 if(number===10){d.kpis[0]={...d.kpis[0],value:'367 → 470 тыс.',note:'+103 тыс. (+28,1%)'};d.kpis[1]={...d.kpis[1],value:'№ 9 → № 8',note:'+1 позиция'};d.kpis[2]={...d.kpis[2],value:'6,4% → 7,4%',note:'+1,0 п.п.'};d.growth.forEach(r=>{r.value=r.id==='commercial'?11.4:r.id==='kontur'?20.6:28.1;r.display='+'+n(r.value)+'%';});}
 if(number===8){d.kpis[0]={...d.kpis[0],value:'372 тыс. → Нет данных',note:'Данные за октябрь по Основанию в источнике отсутствуют.'};d.kpis[1]={...d.kpis[1],label:'Позиция в опубликованном топ-10 УЦ',value:'№ 8 → Вне топ-10',note:'Рейтинг отдельных УЦ',info:'Позиция в исходном опубликованном рейтинге до объединения СКБ Контур и Сертум-Про. Точное место за пределами десятки не указано.'};d.kpis[2]={...d.kpis[2],value:'6,5% → Нет данных',note:'Январь–октябрь 2025 → 2026'};d.growth.forEach(r=>{r.value=r.id==='commercial'?11.4:r.id==='kontur'?20.6:null;r.display=r.value===null?'Нет данных':'+'+n(r.value)+'%';});}
 d.conclusion=number===8?'За январь–октябрь 2026 года Т-Банк занял десятую строку опубликованного рейтинга отдельных УЦ с выпуском 305 тыс. КЭП. Основание, входившее в топ-10 за январь–сентябрь, в новой десятке отсутствует. Данные за октябрь по Основанию в используемом источнике отсутствуют.':row(number).after.split('\n').at(-1);
 return d;
};
function newEvent(number,id,date){const parts=row(number).after.split('\n\n');return {id,eventDate:date,eventDateBasis:'publication',publishedAt:date,date:'НОЯ 2026',tags:[number===9?'РЫНОЧНАЯ ПОЗИЦИЯ':'НОВЫЙ СЦЕНАРИЙ'],title:parts[0],summary:parts[1],details:parts[1],whyItMatters:number===9?'Данные за октябрь по Основанию в используемом источнике отсутствуют.':parts[2],sources:(number===9?['https://t.me/ep_uc/5838','https://t.me/ep_uc/5686']:[number===6?'https://kontur.ru/press/news/89271-organizacii_so_skrytymi_rukovoditelyami':'https://kontur.ru/press/news/89330-kontur_uprostil_podklyuchenie_k_edo']).map(href=>({label:number===9?'Об ЭП и УЦ':'Контур',shortLabel:number===9?'Об ЭП и УЦ':'Контур',href}))};}
let kt=await readFile('src/data/kontur.js','utf8');const kp=change(kontur.marketComparison,4);
for(const key of ['period','kpis','growth','conclusion'])kt=prop(kt,key,kp[key],range(kt,'marketComparison').start);
kt=prop(kt,'asOf','2026-12-02');const kev=[newEvent(7,'kontur-goskey-onboarding-2026','2026-11-12'),newEvent(6,'kontur-hidden-leaders-mchd-2026','2026-11-09'),...kontur.events.filter(e=>!['kontur-goskey-onboarding-2026','kontur-hidden-leaders-mchd-2026'].includes(e.id))];kt=prop(kt,'events',kev,range(kt,'methodologyV2').start>0?range(kt,'presenceV2').end:0);
function sourcesFor(p){const a=structuredClone(p.methodologyV2);const old=a.sources.find(g=>g.name.startsWith('КЭП:'));const group={name:'КЭП: январь–октябрь 2025 и 2026',links:[{label:'Январь–октябрь 2025 ↗',href:'https://t.me/ep_uc/4241'},{label:'Январь–октябрь 2026 ↗',href:'https://t.me/ep_uc/5838'}]};if(old)Object.assign(old,group);else a.sources.push(group);return a;}
kt=prop(kt,'methodologyV2',sourcesFor(kontur));await writeFile('src/data/kontur.js',kt);
let cs=await readFile('src/data/competitors.js','utf8');
for(const [slug,number]of [['osnovanie',8],['tenzor',10]]){
 cs=prop(cs,'marketComparison',change(competitors[slug].marketComparison,number),profileStart(cs,slug));
 cs=prop(cs,'methodologyV2',sourcesFor(competitors[slug]),profileStart(cs,slug));
}
const oe=[newEvent(9,'osnovanie-top10-october-2026','2026-11-11'),...competitors.osnovanie.events.filter(e=>e.id!=='osnovanie-top10-october-2026')];cs=prop(cs,'events',oe,profileStart(cs,'osnovanie'));
const tax=structuredClone(competitors.taxcom.productsV2);
function updateTax(value){if(!value||typeof value!=='object')return;for(const k of Object.keys(value)){if(typeof value[k]==='string')value[k]=value[k].replaceAll('18.09.2026','02.11.2026');else updateTax(value[k]);}}
updateTax(tax);tax.baseNoteEmbedded.before='Цены для Москвы и Московской области по прейскуранту, утверждённому 13.10.2026 и действующему с 02.11.2026. Данные с ';
tax.promotionsEmptyNote='Акция на четыре КЭП сотрудников с КриптоПро CSP завершилась 30 ноября 2026 года. С 1 сентября по 30 ноября комплект предлагался за 12 750 ₽ вместо 17 000 ₽.';
tax.promotionsCheck={checkedAt:'2026-12-01',source:'https://taxcom.ru/baza-znaniy/elektronnaya-podpis/novosti/chetvyertaya-elektronnaya-podpis-v-podarok-spetsialnoe-predlozhenie-dlya-biznesa/',validThrough:'2026-11-30',status:'ended'};
for(const offer of tax.baseOffers)offer.priceCheckedAt='01.12.2026';cs=prop(cs,'productsV2',tax,profileStart(cs,'taxcom'));
const ap=structuredClone(competitors.astral.productsV2);const astInfo='2 900 ₽ — цена карточки тарифа «Базис». В общем подборщике на этой странице КЭП физлица указана от 3 600 ₽ в год. Итоговая стоимость зависит от выбранного предложения. Регион цены не указан.';
for(const o of ap.baseOffers.filter(o=>['kep-person','kep-employee'].includes(o.comparisonId))){o.priceInfo={...o.priceInfo,text:astInfo};o.priceCheckedAt='01.12.2026';}
cs=prop(cs,'productsV2',ap,profileStart(cs,'astral'));
for(const slug of ['osnovanie','tenzor','taxcom','astral'])cs=prop(cs,'checkedAt','02.12.2026',profileStart(cs,slug));
await writeFile('src/data/competitors.js',cs);
let co=await readFile('src/data/comparison.js','utf8');co=co.replace(oldMarket.__unused??'___no_replacement___','___no_replacement___');const oldConclusion='По стартовым ценам Контур находится в верхней части диапазона сравниваемых УЦ. Для сотрудников его цена — на верхней границе, на уровне Тензора. Для руководителей и ИП — ниже Основания, но выше Такскома и Астрала. По КЭП физлица Контур находится в средней части диапазона.';
assert(co.includes(oldConclusion));co=co.replace(oldConclusion,'По показанным ценам КЭП сотрудника у Контура находится на верхней границе, на уровне Тензора. Для руководителя и ИП Контур ниже Основания, но выше Такскома и Астрала. По КЭП физлица Контур находится в средней части диапазона. Состав комплекта, срок и регион учитываются отдельно.');
co=co.replace(/updatedAt:\s*'[^']*'/,"updatedAt: '02.12.2026'");await writeFile('src/data/comparison.js',co);
const reg=await get('research/market/signals/registry-2026-11-06-approved-five.json');
const mk=(number,id,effectiveAt)=>{let parts=row(number).after.split('\n\n');if(number===3)parts=parts.slice(1);return {id,type:number===3?'regulation':'competitor',publishedAt:number===3?'2026-11-19':'2026-11-11',...(effectiveAt?{effectiveAt}:{}),status:number===3?'С 04.12.2026':'ЯНВАРЬ–ОКТЯБРЬ 2026',title:parts[0],description:parts[1],details:[parts[1]],meaning:parts[2],sources:(number===3?[{label:'Росприроднадзор',href:'https://rpn.gov.ru/press/news/rosprirodnadzor_informiruet_19_11/',publishedAt:'2026-11-19'},{label:'Порядок применения МЧД',href:'https://rpn.gov.ru/about/informing/machine-readable-proxy/'}]:[{label:'Об ЭП и УЦ — январь–октябрь 2026',href:'https://t.me/ep_uc/5838',publishedAt:'2026-11-11'},{label:'Об ЭП и УЦ — январь–сентябрь 2026',href:'https://t.me/ep_uc/5686'}]),checkedAt:'2026-12-01',history:[{date:'2026-12-02',text:'Согласовано пользователем в строке '+number+' таблицы вычитки.'}],verification:'approved_primary_source_review'};};
const tb=mk(2,'tbank-top10-october-2026'),rp=mk(3,'rpn-mchd-representatives-2026','2026-12-04');
reg.events.push(tb,rp);reg.currentIds=[tb.id,...reg.currentIds];reg.edition='2026-12';reg.reviewedAt='2026-12-02';reg.editions.push({id:'2026-12-02',reviewedAt:'2026-12-02',currentIds:[...reg.currentIds]});
const regPath='research/market/signals/registry-2026-12-02-approved.json';await put(regPath,reg);
let bs=await readFile('scripts/build-market-signals-data.mjs','utf8');bs=bs.replace('research/market/signals/registry-2026-11-06-approved-five.json',regPath);await writeFile('scripts/build-market-signals-data.mjs',bs);
execFileSync(process.execPath,['scripts/build-market-signals-data.mjs'],{stdio:'inherit'});
let main=await readFile('src/main.js','utf8');main=main.replace('const values = items.map((item) => item.value);','const values = items.map((item) => item.value).filter(Number.isFinite);');
main=main.replace('return items.map((item) => {\n    const left =','return items.map((item) => {\n    if (!Number.isFinite(item.value)) return \x60<div class="growth-row \x24{esc(item.id)} is-missing"><p>\x24{esc(item.label)}</p><div class="growth-track" style="--growth-zero:\x24{zero}%"></div><b>\x24{esc(item.display ?? \'Нет данных\')}</b></div>\x60;\n    const left =');
await writeFile('src/main.js',main);
await put('research/updates/2026-12-02/applied-items.json',{date:'2026-12-02',approved:approval.approved,withUserCorrections:[8,9],pending:[5,11,12,14,16],notAddedToSite:[5,11,12,16],merged:{14:13},sourceFacts:factPath,mainSourceChanged:true,publicationVerified:false});
console.log('Applied 12 approved items. Pending drafts stayed out of src/data.');
